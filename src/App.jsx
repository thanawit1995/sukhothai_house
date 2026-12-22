import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import InstallPwaModal from './components/InstallPwaModal';
import SyncModal from './components/SyncModal';

import NotesPage from './pages/NotesPage';
import StatusPage from './pages/StatusPage';
import FinancePage from './pages/FinancePage';
import HouseBlueprintPage from './pages/HouseBlueprintPage';

import { StorageService } from './lib/storage';

const TABS = ['notes', 'status', 'finance', 'house'];

export default function App() {
  // Current user: 'JOB' or 'Pealpeal'
  const [currentUser, setCurrentUser] = useState(() => {
    return localStorage.getItem('home_current_user') || 'JOB';
  });

  // Day vs Night Mode
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('home_theme') || 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('home_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Desktop vs Mobile View Mode
  const [viewMode, setViewMode] = useState(() => {
    const saved = localStorage.getItem('home_view_mode');
    if (saved) return saved;
    return typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'desktop' : 'mobile';
  });

  // Active navigation tab for mobile mode ('notes' | 'status' | 'finance' | 'house')
  const [activeTab, setActiveTab] = useState('notes');
  const activeIndex = TABS.indexOf(activeTab);

  // Shared House Sub-Tab ('floorplan' | 'model3d' | 'blueprints')
  const [houseSubTab, setHouseSubTab] = useState('floorplan');

  // Desktop Top Workspace Mode ('dashboard' | 'house_full')
  const [desktopWorkspace, setDesktopWorkspace] = useState('dashboard');

  // Desktop 3rd Column tab switcher ('finance' | 'house')
  const [desktopCol3Tab, setDesktopCol3Tab] = useState('finance');

  // Highlighted target note if clicked from notification
  const [targetNoteId, setTargetNoteId] = useState(null);

  // Sync Modal State
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState(() => StorageService.getSyncStatus());
  const [isSyncing, setIsSyncing] = useState(false);

  // App persistent data (hydrated from IndexedDB on mount)
  const [isStorageReady, setIsStorageReady] = useState(false);
  const [notes, setNotes] = useState(StorageService.getNotes());
  const [stages, setStages] = useState(StorageService.getStages());
  const [expenses, setExpenses] = useState(StorageService.getExpenses());
  const [notifications, setNotifications] = useState(StorageService.getNotifications());

  // Touch Swipe Gesture State
  const [touchState, setTouchState] = useState({
    activeGesture: false,
    startX: 0,
    startY: 0,
    dragOffset: 0,
    isDragging: false,
    directionLocked: null
  });

  useEffect(() => {
    try {
      window.screen?.orientation?.unlock?.();
    } catch {
      // Ignore if browser/OS does not support unlocking screen orientation
    }
  }, []);

  // Hydrate IndexedDB, migrate/compact legacy oversized photos, and start cloud sync
  useEffect(() => {
    let cancelled = false;
    let unsubscribe = null;
    let unsubscribeLocal = null;
    let interval = null;

    const updateSyncStatusIfChanged = () => {
      if (cancelled) return;
      const next = StorageService.getSyncStatus();
      setSyncStatus((prev) => {
        if (
          prev.isConfigured === next.isConfigured &&
          prev.isConnected === next.isConnected &&
          prev.hasError === next.hasError &&
          prev.lastSyncTime === next.lastSyncTime &&
          prev.lastError === next.lastError
        ) {
          return prev;
        }
        return next;
      });
    };

    const applyLatestFromStorage = (data) => {
      if (cancelled) return;
      if (data?.notes) setNotes(data.notes);
      if (data?.stages) setStages(data.stages);
      if (data?.expenses) setExpenses(data.expenses);
      if (data?.notifications) setNotifications(data.notifications);
      updateSyncStatusIfChanged();
    };

    const runCompaction = async () => {
      const compactRes = await StorageService.compactOversizedImages();
      if (!cancelled && compactRes?.changed && compactRes.data) {
        applyLatestFromStorage(compactRes.data);
      }
    };

    const runStorageMigrationOrCompaction = async () => {
      try {
        const migrateRes = await StorageService.migrateBase64ImagesToStorage();
        if (!cancelled && migrateRes?.changed && migrateRes.data) {
          applyLatestFromStorage(migrateRes.data);
        }
        if (!cancelled && (migrateRes?.remainingBase64 ?? 0) > 0) {
          await runCompaction();
        }
      } catch {
        if (!cancelled) await runCompaction();
      }
    };

    unsubscribeLocal = StorageService.onLocalDataChange((data) => {
      applyLatestFromStorage(data);
    });

    const handleSyncData = (serverData) => {
      if (!serverData || cancelled) return;
      applyLatestFromStorage(serverData);
      runCompaction();
    };

    const pullNow = () => {
      if (cancelled || document.hidden) return;
      StorageService.pullServerSync().then((data) => {
        if (cancelled) return;
        if (data) handleSyncData(data);
        updateSyncStatusIfChanged();
      });
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) pullNow();
    };

    const handleOnline = () => {
      pullNow();
    };

    (async () => {
      const hydrated = await StorageService.init();
      if (cancelled) return;
      applyLatestFromStorage(hydrated);
      setIsStorageReady(true);

      setIsSyncing(true);
      const serverData = await StorageService.pullServerSync();
      if (cancelled) return;
      if (serverData) {
        applyLatestFromStorage(serverData);
      }

      // Only run migrations & compaction AFTER initial cloud pull succeeded (or offline-only mode)
      // so a stale device can never push old data over newer cloud records on startup.
      if (StorageService.canRunStartupMigrations()) {
        const migrationRes = await StorageService.applyContractStagesMigration();
        if (!cancelled && migrationRes?.changed && migrationRes.stages) {
          setStages(migrationRes.stages);
        }

        // Migrate inline Base64 images to Supabase Storage (or compact locally if unavailable)
        runStorageMigrationOrCompaction();
      }

      setIsSyncing(false);
      updateSyncStatusIfChanged();

      unsubscribe = StorageService.subscribeRealtimeSync(handleSyncData);

      interval = setInterval(pullNow, 60000);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('online', handleOnline);
    })();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
      if (unsubscribeLocal) unsubscribeLocal();
      if (interval) clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const handleSwitchUser = () => {
    const nextUser = currentUser === 'JOB' ? 'Pealpeal' : 'JOB';
    setCurrentUser(nextUser);
    localStorage.setItem('home_current_user', nextUser);
  };

  const handleToggleViewMode = () => {
    const next = viewMode === 'mobile' ? 'desktop' : 'mobile';
    setViewMode(next);
    localStorage.setItem('home_view_mode', next);
  };

  const handleAddNote = async (newNoteData) => {
    const updated = await StorageService.addNote(newNoteData);
    setNotes(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleDeleteNote = async (id) => {
    const updated = await StorageService.deleteNote(id, currentUser);
    setNotes(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleUpdateNote = async (id, updates) => {
    const updated = await StorageService.updateNote(id, updates, currentUser);
    setNotes(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleUpdateStages = async (newStages) => {
    await StorageService.saveStages(newStages);
    setStages(newStages);
    setNotifications(StorageService.getNotifications());
  };

  const handleAddExpense = async (exp) => {
    const updated = await StorageService.addExpense(exp);
    setExpenses(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleUpdateExpense = async (id, updates) => {
    const updated = await StorageService.updateExpense(id, updates, currentUser);
    setExpenses(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleDeleteExpense = async (id) => {
    const updated = await StorageService.deleteExpense(id, currentUser);
    setExpenses(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleNotificationClick = (targetTab, targetId) => {
    if (targetTab) {
      setActiveTab(targetTab);
      if (viewMode === 'desktop') setDesktopWorkspace('dashboard');
    }
    if (targetId) {
      setTargetNoteId(targetId);
      setTimeout(() => {
        const el = document.getElementById(`note-${targetId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 200);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    const updated = StorageService.markAllNotificationsRead();
    setNotifications(updated);
  };

  // Touch Swipe Handlers (guarded against interactive maps, sliders & scrollable tables)
  const handleTouchStart = (e) => {
    if (viewMode === 'desktop') return;
    if (e.target?.closest?.('[data-no-tab-swipe]')) {
      setTouchState((prev) => ({ ...prev, activeGesture: false }));
      return;
    }
    const touch = e.touches[0];
    setTouchState({
      activeGesture: true,
      startX: touch.clientX,
      startY: touch.clientY,
      dragOffset: 0,
      isDragging: false,
      directionLocked: null
    });
  };

  const handleTouchMove = (e) => {
    if (viewMode === 'desktop' || !touchState.activeGesture) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchState.startX;
    const deltaY = touch.clientY - touchState.startY;

    let locked = touchState.directionLocked;
    if (!locked) {
      if (Math.abs(deltaY) > 8 && Math.abs(deltaY) > Math.abs(deltaX)) {
        locked = 'vertical';
      } else if (Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY)) {
        locked = 'horizontal';
      }
    }

    if (locked === 'horizontal') {
      let effectiveDelta = deltaX;
      if ((activeIndex === 0 && deltaX > 0) || (activeIndex === TABS.length - 1 && deltaX < 0)) {
        effectiveDelta = deltaX * 0.25;
      }

      setTouchState({
        activeGesture: true,
        startX: touchState.startX,
        startY: touchState.startY,
        dragOffset: effectiveDelta,
        isDragging: true,
        directionLocked: 'horizontal'
      });
    } else if (locked === 'vertical') {
      setTouchState((prev) => ({
        ...prev,
        directionLocked: 'vertical'
      }));
    }
  };

  const handleTouchEnd = () => {
    if (viewMode === 'desktop') return;
    if (touchState.activeGesture && touchState.isDragging && touchState.directionLocked === 'horizontal') {
      const threshold = 50;
      if (touchState.dragOffset < -threshold && activeIndex < TABS.length - 1) {
        setActiveTab(TABS[activeIndex + 1]);
      } else if (touchState.dragOffset > threshold && activeIndex > 0) {
        setActiveTab(TABS[activeIndex - 1]);
      }
    }

    setTouchState({
      activeGesture: false,
      startX: 0,
      startY: 0,
      dragOffset: 0,
      isDragging: false,
      directionLocked: null
    });
  };

  const isHouseTabActive =
    viewMode === 'desktop'
      ? desktopWorkspace === 'house_full' || desktopCol3Tab === 'house'
      : activeTab === 'house';

  if (!isStorageReady) {
    return (
      <div className="min-h-[100dvh] bg-slate-50/70 dark:bg-stone-950 text-stone-600 dark:text-stone-300 flex items-center justify-center font-sans text-xs font-semibold">
        กำลังโหลดข้อมูลบ้าน...
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50/70 dark:bg-stone-950 text-stone-800 dark:text-stone-100 flex flex-col font-sans antialiased selection:bg-amber-200 overflow-x-clip transition-colors duration-200">
      <Header
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        notifications={notifications}
        onNotificationClick={handleNotificationClick}
        onMarkAllRead={handleMarkAllNotificationsRead}
        syncStatus={syncStatus}
        isSyncing={isSyncing}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
      />

      {/* ================= DESKTOP MODE ================= */}
      {viewMode === 'desktop' ? (
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-4 space-y-4 animate-fade-in">
          {/* Desktop Primary Mode Navigation Bar */}
          <div
            role="tablist"
            aria-label="โหมดการทำงานหลักบนจอคอมพิวเตอร์"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/90 dark:bg-stone-900/90 backdrop-blur-xs rounded-2xl border border-stone-200/90 dark:border-stone-800 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={desktopWorkspace === 'dashboard'}
              onClick={() => setDesktopWorkspace('dashboard')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border-b-2 ${
                desktopWorkspace === 'dashboard'
                  ? 'bg-amber-50 dark:bg-stone-800 text-stone-950 dark:text-amber-300 border-amber-500 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              📊 แดชบอร์ด (โน้ต • งาน • การเงิน)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={desktopWorkspace === 'house_full'}
              onClick={() => setDesktopWorkspace('house_full')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border-b-2 ${
                desktopWorkspace === 'house_full'
                  ? 'bg-amber-50 dark:bg-stone-800 text-stone-950 dark:text-amber-300 border-[#8B6F4E] dark:border-amber-400 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              🏡 ผังบ้าน
            </button>
          </div>

          {desktopWorkspace === 'house_full' ? (
            <HouseBlueprintPage
              notes={notes}
              onAddNote={handleAddNote}
              currentUser={currentUser}
              isWide={true}
              isActiveTab={isHouseTabActive}
              externalSubTab={houseSubTab}
              onExternalSubTabChange={setHouseSubTab}
            />
          ) : (
            <div className="grid grid-cols-12 gap-5 items-start">
              {/* Column 1: Notes */}
              <section className="col-span-12 lg:col-span-4 bg-white/70 dark:bg-stone-900/80 backdrop-blur-sm rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xs p-3">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100 dark:border-stone-800 px-2">
                  <span className="text-xs font-black text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                    <span>📝</span> บันทึก & ไอเดีย ({notes.length})
                  </span>
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold px-2 py-0.5 rounded-full">
                    คอลัมน์ที่ 1
                  </span>
                </div>
                <NotesPage
                  notes={notes}
                  onAddNote={handleAddNote}
                  onUpdateNote={handleUpdateNote}
                  onDeleteNote={handleDeleteNote}
                  currentUser={currentUser}
                  targetNoteId={targetNoteId}
                />
              </section>

              {/* Column 2: Status */}
              <section className="col-span-12 lg:col-span-4 bg-white/70 dark:bg-stone-900/80 backdrop-blur-sm rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xs p-3">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100 dark:border-stone-800 px-2">
                  <span className="text-xs font-black text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                    <span>🏗️</span> ความคืบหน้างาน ({stages.filter((s) => s.status === 'done').length}/{stages.length})
                  </span>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                    คอลัมน์ที่ 2
                  </span>
                </div>
                <StatusPage
                  stages={stages}
                  onUpdateStages={handleUpdateStages}
                  currentUser={currentUser}
                />
              </section>

              {/* Column 3: Finance & Quick House Mode Switcher */}
              <section className="col-span-12 lg:col-span-4 bg-white/70 dark:bg-stone-900/80 backdrop-blur-sm rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xs p-3 space-y-3">
                <div className="flex p-1 bg-stone-100 dark:bg-stone-800 rounded-2xl text-xs font-bold text-stone-600 dark:text-stone-400">
                  <button
                    type="button"
                    onClick={() => setDesktopCol3Tab('finance')}
                    className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                      desktopCol3Tab === 'finance'
                        ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs font-black'
                        : 'hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    <span>💰</span> การเงิน & คุมงบ
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesktopCol3Tab('house')}
                    className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                      desktopCol3Tab === 'house'
                        ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs font-black'
                        : 'hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    <span>🏡</span> ผังบ้าน
                  </button>
                </div>

                {desktopCol3Tab === 'finance' ? (
                  <FinancePage
                    expenses={expenses}
                    onAddExpense={handleAddExpense}
                    onUpdateExpense={handleUpdateExpense}
                    onDeleteExpense={handleDeleteExpense}
                    currentUser={currentUser}
                  />
                ) : (
                  <div className="space-y-2">
                    <div className="px-2 pt-1 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-stone-500 dark:text-stone-400">ต้องการดูผังและตารางเต็มจอ?</span>
                      <button
                        type="button"
                        onClick={() => setDesktopWorkspace('house_full')}
                        className="px-2.5 py-1 rounded-xl bg-amber-500 text-stone-950 font-bold text-[10px] shadow-xs"
                      >
                        ⤢ ขยายเต็มความกว้างจอ
                      </button>
                    </div>
                    <HouseBlueprintPage
                      notes={notes}
                      onAddNote={handleAddNote}
                      currentUser={currentUser}
                      isWide={false}
                      isActiveTab={isHouseTabActive}
                      externalSubTab={houseSubTab}
                      onExternalSubTabChange={setHouseSubTab}
                    />
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      ) : (
        /* ================= MOBILE SWIPEABLE CAROUSEL ================= */
        <>
          <main
            className="flex-1 w-full max-w-md sm:max-w-2xl md:max-w-3xl mx-auto overflow-x-clip relative select-none pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            <div
              className="flex w-full will-change-transform"
              style={{
                transform: `translateX(calc(-${activeIndex * 100}% + ${touchState.dragOffset}px))`,
                transition: touchState.isDragging
                  ? 'none'
                  : 'transform 0.35s cubic-bezier(0.2, 0.95, 0.35, 1)'
              }}
            >
              {/* Tab 0: Notes */}
              <div className="w-full shrink-0 min-w-full">
                <NotesPage
                  notes={notes}
                  onAddNote={handleAddNote}
                  onUpdateNote={handleUpdateNote}
                  onDeleteNote={handleDeleteNote}
                  currentUser={currentUser}
                  targetNoteId={targetNoteId}
                />
              </div>

              {/* Tab 1: Status */}
              <div className="w-full shrink-0 min-w-full">
                <StatusPage
                  stages={stages}
                  onUpdateStages={handleUpdateStages}
                  currentUser={currentUser}
                />
              </div>

              {/* Tab 2: Finance */}
              <div className="w-full shrink-0 min-w-full">
                <FinancePage
                  expenses={expenses}
                  onAddExpense={handleAddExpense}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                  currentUser={currentUser}
                />
              </div>

              {/* Tab 3: House Blueprint, CCTV + Internet & Electrical */}
              <div className="w-full shrink-0 min-w-full">
                <HouseBlueprintPage
                  notes={notes}
                  onAddNote={handleAddNote}
                  currentUser={currentUser}
                  isWide={false}
                  isActiveTab={isHouseTabActive}
                  externalSubTab={houseSubTab}
                  onExternalSubTabChange={setHouseSubTab}
                />
              </div>
            </div>
          </main>

          <BottomNav
            activeTab={activeTab}
            onChangeTab={(tab) => {
              setActiveTab(tab);
              setTargetNoteId(null);
            }}
            currentUser={currentUser}
          />
        </>
      )}

      <InstallPwaModal />

      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        onSyncComplete={(updatedData) => {
          setSyncStatus(StorageService.getSyncStatus());
          if (updatedData) {
            if (updatedData.notes) setNotes(updatedData.notes);
            if (updatedData.stages) setStages(updatedData.stages);
            if (updatedData.expenses) setExpenses(updatedData.expenses);
            if (updatedData.notifications) setNotifications(updatedData.notifications);
          }
        }}
      />
    </div>
  );
}
