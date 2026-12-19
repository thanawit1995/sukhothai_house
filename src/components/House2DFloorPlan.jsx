import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  Maximize2,
  Minimize2,
  RotateCcw,
  Download
} from 'lucide-react';
import {
  FLOOR_PLAN_2D_DOORS,
  FLOOR_PLAN_2D_WINDOWS,
  FLOOR_PLAN_2D_ROOMS
} from '../data/floorPlan2DData';
import { exportSvgToJpeg } from '../utils/exportSvgToJpeg';

const SCHEDULE_TABS = [
  { id: 'doors', label: 'ประตู (8+1)' },
  { id: 'windows', label: 'หน้าต่าง (14)' },
  { id: 'rooms', label: 'ห้อง (11)' }
];

const ROOM_2D_TO_CANONICAL = {
  room_living: 'room_living_dining',
  room_carport: 'room_garage',
  room_alcove: 'room_bath2',
  room_laundry: 'room_kitchen'
};

const CANONICAL_TO_2D_ROOM = {
  room_living_dining: 'room_living',
  room_garage: 'room_carport'
};

function getEntityDetails(selectedEntity) {
  if (!selectedEntity) return null;
  const { kind, id } = selectedEntity;

  if (kind === 'door') {
    const item = FLOOR_PLAN_2D_DOORS.find((d) => d.id === id);
    if (!item) return null;
    return {
      kind,
      item,
      badge: 'ประตู / ช่องเปิด',
      title: `${item.code} — ${item.location}`,
      desc: item.note,
      pairs: [
        ['ขนาด (กว้าง×สูง)', item.size],
        ['รูปแบบบาน', item.type],
        ['วัสดุและสเปก', item.material]
      ]
    };
  }

  if (kind === 'window') {
    const item = FLOOR_PLAN_2D_WINDOWS.find((w) => w.id === id);
    if (!item) return null;
    return {
      kind,
      item,
      badge: 'หน้าต่าง',
      title: `${item.code} — ${item.location}`,
      desc: item.note,
      pairs: [
        ['ขนาด (กว้าง×สูง)', item.size],
        ['จำนวน', item.qty],
        ['รูปแบบ / วัสดุ', item.material]
      ]
    };
  }

  if (kind === 'room') {
    const item = FLOOR_PLAN_2D_ROOMS.find((r) => r.id === id);
    if (!item) return null;
    return {
      kind,
      item,
      badge: item.zone,
      title: item.name,
      desc: item.note,
      metaLine: `${item.dim} • ${item.area} • ${item.floor}`
    };
  }

  return null;
}

export default function House2DFloorPlan({
  isWide = false,
  selectedRoomId = 'room_living_dining',
  rooms = [],
  notes = [],
  getRoomNotes = null,
  onSelectRoom = null,
  onOpenRoomNotes = null,
  onViewImage = null
}) {
  const uid = useId().replace(/:/g, '');
  const patWoodId = `patWood-${uid}`;
  const patTile60Id = `patTile60-${uid}`;
  const patWetTileId = `patWetTile-${uid}`;
  const patConcreteId = `patConcrete-${uid}`;
  const patGrassId = `patGrass-${uid}`;
  const patGravelId = `patGravel-${uid}`;
  const dimSlashId = `dimSlash-${uid}`;
  const dimSlashRedId = `dimSlashRed-${uid}`;
  const dimSlashSubId = `dimSlashSub-${uid}`;

  const [viewMode, setViewMode] = useState('house'); // 'house' | 'plot'
  const [showDims, setShowDims] = useState(true);
  const [showTags, setShowTags] = useState(true);
  const [showFurn, setShowFurn] = useState(true);
  const [showEaves, setShowEaves] = useState(true);
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [fsScale, setFsScale] = useState(1);
  const [fsPan, setFsPan] = useState({ x: 0, y: 0 });
  const [selectedEntity, setSelectedEntity] = useState({ kind: 'room', id: 'room_living' });
  const [scheduleTab, setScheduleTab] = useState('doors');

  const schedTabRefs = useRef({});
  const svgRef = useRef(null);
  const fsDialogRef = useRef(null);
  const fsCanvasRef = useRef(null);
  const usedNativeFsRef = useRef(false);
  const pointersRef = useRef(new Map());
  const pinchStartRef = useRef(null);
  const panStartRef = useRef(null);
  const wasDraggedRef = useRef(false);
  const prevLandscapeRef = useRef(
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : true
  );

  const clampFsPan = useCallback((x, y, scale) => {
    if (scale <= 1) return { x: 0, y: 0 };
    const rect = fsCanvasRef.current?.getBoundingClientRect();
    const maxX = ((rect?.width || 360) * (scale - 1)) / 2 + 80;
    const maxY = ((rect?.height || 360) * (scale - 1)) / 2 + 80;
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y))
    };
  }, []);

  const resetFsView = useCallback(() => {
    setFsScale(1);
    setFsPan({ x: 0, y: 0 });
  }, []);

  const handleExportJpeg = async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      await exportSvgToJpeg(svgRef.current, {
        filename: `floorplan-2d-${viewMode}-${today}.jpg`,
        backgroundColor: '#FCFBF7',
        title: `ผังพื้นบ้าน 2D (${viewMode === 'house' ? 'เฉพาะตัวบ้าน' : 'ทั้งแปลงที่ดิน 26.22 × 14.45 ม.'})`
      });
    } finally {
      setIsExporting(false);
    }
  };

  const enterFullscreen = () => {
    const dlg = fsDialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }
    resetFsView();
    setIsFullscreen(true);
    prevLandscapeRef.current = window.innerWidth > window.innerHeight;
    const req = dlg.requestFullscreen?.();
    if (req && typeof req.then === 'function') {
      req
        .then(() => {
          usedNativeFsRef.current = true;
        })
        .catch(() => {});
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement === fsDialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
    if (fsDialogRef.current?.open) {
      fsDialogRef.current.close();
    }
  };

  const handleFsClose = () => {
    setIsFullscreen(false);
    resetFsView();
    pointersRef.current.clear();
    pinchStartRef.current = null;
    panStartRef.current = null;
    if (document.fullscreenElement === fsDialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
  };

  useEffect(() => {
    const onFsChange = () => {
      if (usedNativeFsRef.current && !document.fullscreenElement) {
        usedNativeFsRef.current = false;
        if (fsDialogRef.current?.open) {
          fsDialogRef.current.close();
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onResize = () => {
      const isLandscapeNow = window.innerWidth > window.innerHeight;
      if (isLandscapeNow !== prevLandscapeRef.current) {
        prevLandscapeRef.current = isLandscapeNow;
        resetFsView();
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isFullscreen, resetFsView]);

  useEffect(() => {
    if (!isFullscreen) return;
    const el = fsCanvasRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setFsScale((prev) => {
        const next = Math.min(4, Math.max(1, Number((prev * factor).toFixed(3))));
        if (next <= 1) {
          setFsPan({ x: 0, y: 0 });
        } else {
          setFsPan((p) => clampFsPan(p.x, p.y, next));
        }
        return next;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isFullscreen, clampFsPan]);

  const selectEntity = (kind, id, { toggle = true } = {}) => {
    setSelectedEntity((prev) => {
      if (toggle && prev && prev.kind === kind && prev.id === id) {
        return null;
      }
      return { kind, id };
    });
    if (kind === 'room' && onSelectRoom) {
      onSelectRoom(id);
    }
  };

  const handleSvgClick = (e) => {
    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    const hit = e.target?.closest?.('.fp2d-svg-hit');
    if (!hit) return;
    const { kind, id } = hit.dataset;
    if (kind && id) {
      selectEntity(kind, id);
    }
  };

  const handleFsPointerDown = (e) => {
    if (!isFullscreen) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    wasDraggedRef.current = false;

    if (pointersRef.current.size === 1) {
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: fsPan.x,
        panY: fsPan.y
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist: Math.max(1, dist), scale: fsScale };
      panStartRef.current = null;
    }
  };

  const handleFsPointerMove = (e) => {
    if (!isFullscreen || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const next = Math.min(
        4,
        Math.max(1, Number((pinchStartRef.current.scale * (dist / pinchStartRef.current.dist)).toFixed(3)))
      );
      wasDraggedRef.current = true;
      setFsScale(next);
      if (next <= 1) {
        setFsPan({ x: 0, y: 0 });
      } else {
        setFsPan((p) => clampFsPan(p.x, p.y, next));
      }
    } else if (pointersRef.current.size === 1 && panStartRef.current) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      if (Math.hypot(dx, dy) > 6) {
        wasDraggedRef.current = true;
      }
      if (fsScale > 1) {
        setFsPan(clampFsPan(panStartRef.current.panX + dx, panStartRef.current.panY + dy, fsScale));
      }
    }
  };

  const handleFsPointerEnd = (e) => {
    if (!isFullscreen) return;
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      panStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        panX: fsPan.x,
        panY: fsPan.y
      };
    } else if (pointersRef.current.size === 0) {
      panStartRef.current = null;
    }
  };

  const stepFsZoom = (delta) => {
    setFsScale((prev) => {
      const next = Math.min(4, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next <= 1) {
        setFsPan({ x: 0, y: 0 });
      } else {
        setFsPan((p) => clampFsPan(p.x, p.y, next));
      }
      return next;
    });
  };

  const handleSchedTabSelect = (tabId) => {
    setScheduleTab(tabId);
    const btn = schedTabRefs.current[tabId];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  const handleSchedTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SCHEDULE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SCHEDULE_TABS.length) % SCHEDULE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SCHEDULE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = SCHEDULE_TABS[nextIdx];
      handleSchedTabSelect(nextTab.id);
      schedTabRefs.current[nextTab.id]?.focus();
    }
  };

  const resolveRoomNotes = (canonicalId) => {
    if (!canonicalId) return [];
    if (getRoomNotes) return getRoomNotes(canonicalId, notes);
    return notes.filter((n) => n.zoneId === canonicalId);
  };

  const entityDetails = getEntityDetails(selectedEntity);
  const highlightRect = entityDetails?.item?.rect || null;
  const svgViewBox = viewMode === 'house' ? '-320 -250 1990 1620' : '-350 -360 3000 1860';

  const matchedRoom =
    entityDetails?.kind === 'room'
      ? rooms.find((r) => r.id === (ROOM_2D_TO_CANONICAL[entityDetails.item.id] || entityDetails.item.id)) || null
      : null;
  const matchedRoomNotes = matchedRoom ? resolveRoomNotes(matchedRoom.id) : [];
  const latestRoomNote = matchedRoomNotes[0] || null;

  return (
    <div className="floorplan-2d-root space-y-3 text-[var(--fp-fg)]">
      {/* Sleek 1-Row Compact Toolbar */}
      <section className="fp2d-no-print bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-2 space-y-2 shadow-xs">
        <div className="flex items-center justify-between gap-2 text-xs">
          {/* Left: View Mode Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)]">
            <button
              type="button"
              onClick={() => setViewMode('house')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                viewMode === 'house'
                  ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] shadow-2xs'
                  : 'text-[var(--fp-muted)] hover:text-[var(--fp-fg)]'
              }`}
            >
              ตัวบ้าน
            </button>
            <button
              type="button"
              onClick={() => setViewMode('plot')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                viewMode === 'plot'
                  ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] shadow-2xs'
                  : 'text-[var(--fp-muted)] hover:text-[var(--fp-fg)]'
              }`}
            >
              ทั้งที่ดิน
            </button>
          </div>

          {/* Right: Zoom + Collapsible Layers Toggle */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setZoomPct((prev) => Math.max(80, prev - 20))}
                className="w-7 h-7 rounded-lg border border-[var(--fp-border)] font-bold cursor-pointer flex items-center justify-center"
                title="ย่อ"
                aria-label="ย่อขนาดผัง"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoomPct(100)}
                className="px-1.5 h-7 rounded-lg border border-[var(--fp-border)] font-mono text-[11px] tabular-nums cursor-pointer"
                title="รีเซ็ตขนาด"
              >
                {zoomPct}%
              </button>
              <button
                type="button"
                onClick={() => setZoomPct((prev) => Math.min(200, prev + 20))}
                className="w-7 h-7 rounded-lg border border-[var(--fp-border)] font-bold cursor-pointer flex items-center justify-center"
                title="ขยาย"
                aria-label="ขยายขนาดผัง"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsLayersOpen((prev) => !prev)}
              aria-expanded={isLayersOpen}
              className={`h-7 px-2 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                isLayersOpen
                  ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] border-transparent'
                  : 'border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">เลเยอร์</span>
            </button>

            <button
              type="button"
              onClick={handleExportJpeg}
              disabled={isExporting}
              className="h-7 px-2 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              aria-label="บันทึกผัง 2D เป็น JPEG"
              title="บันทึกรูปผัง 2D ความละเอียดสูง (JPEG)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? '...' : 'JPEG'}</span>
            </button>

            <button
              type="button"
              onClick={enterFullscreen}
              className="h-7 px-2.5 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shadow-xs"
              aria-label="เปิดผัง 2D เต็มจอ"
              title="ดูผัง 2D เต็มจอ"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>เต็มจอ</span>
            </button>
          </div>
        </div>

        {/* Collapsible 1-Row Layer Pills */}
        {isLayersOpen && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[var(--fp-card-border)] text-[11px]">
            {[
              { label: 'ระยะ', checked: showDims, toggle: () => setShowDims((v) => !v) },
              { label: 'ป้าย', checked: showTags, toggle: () => setShowTags((v) => !v) },
              { label: 'เฟอร์ฯ', checked: showFurn, toggle: () => setShowFurn((v) => !v) },
              { label: 'ชายคา', checked: showEaves, toggle: () => setShowEaves((v) => !v) }
            ].map((layer) => (
              <button
                key={layer.label}
                type="button"
                onClick={layer.toggle}
                aria-pressed={layer.checked}
                className={`px-2.5 py-1 rounded-full font-bold border cursor-pointer transition-colors ${
                  layer.checked
                    ? 'bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)] border-amber-300 dark:border-amber-700'
                    : 'bg-transparent text-[var(--fp-muted)] border-[var(--fp-border)]'
                }`}
              >
                {layer.checked ? '✓ ' : ''}
                {layer.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Main 2D Blueprint + Unified Selected Item Card */}
      <div className={`grid grid-cols-1 ${isWide ? 'xl:grid-cols-12' : ''} gap-3 items-start`}>
        {/* SVG 2D Architectural Canvas (Promoted to Top Layer when Fullscreen) */}
        <section
          className={`${
            isWide ? 'xl:col-span-8' : ''
          } bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-2 space-y-2 min-w-0`}
        >
          <dialog
            ref={fsDialogRef}
            className="fs-dialog"
            onClose={handleFsClose}
            aria-label="ผังบ้าน 2D เต็มจอ"
          >
            <div
              className={
                isFullscreen
                  ? 'w-full h-full flex flex-col blueprint-paper overflow-hidden'
                  : 'w-full'
              }
            >
              {/* Fullscreen Safe-Area Top Bar */}
              {isFullscreen && (
                <div className="shrink-0 z-10 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)]">
                      <button
                        type="button"
                        onClick={() => setViewMode('house')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          viewMode === 'house'
                            ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)]'
                            : 'text-[var(--fp-muted)]'
                        }`}
                      >
                        ตัวบ้าน
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('plot')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          viewMode === 'plot'
                            ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)]'
                            : 'text-[var(--fp-muted)]'
                        }`}
                      >
                        ทั้งที่ดิน
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsLayersOpen((prev) => !prev)}
                        aria-expanded={isLayersOpen}
                        className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          isLayersOpen
                            ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] border-transparent'
                            : 'border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)]'
                        }`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>เลเยอร์</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportJpeg}
                        disabled={isExporting}
                        className="h-7 px-2 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        aria-label="บันทึกผัง 2D เป็น JPEG"
                        title="บันทึกรูปผัง 2D ความละเอียดสูง (JPEG)"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isExporting ? '...' : 'JPEG'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={exitFullscreen}
                        className="h-7 px-2.5 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        aria-label="ปิดเต็มจอ"
                      >
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span>ปิด</span>
                      </button>
                    </div>
                  </div>

                  {isLayersOpen && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      {[
                        { label: 'ระยะ', checked: showDims, toggle: () => setShowDims((v) => !v) },
                        { label: 'ป้าย', checked: showTags, toggle: () => setShowTags((v) => !v) },
                        { label: 'เฟอร์ฯ', checked: showFurn, toggle: () => setShowFurn((v) => !v) },
                        { label: 'ชายคา', checked: showEaves, toggle: () => setShowEaves((v) => !v) }
                      ].map((layer) => (
                        <button
                          key={layer.label}
                          type="button"
                          onClick={layer.toggle}
                          aria-pressed={layer.checked}
                          className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer ${
                            layer.checked
                              ? 'bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)] border-amber-300 dark:border-amber-700'
                              : 'bg-transparent text-[var(--fp-muted)] border-[var(--fp-border)]'
                          }`}
                        >
                          {layer.checked ? '✓ ' : ''}
                          {layer.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div
                ref={fsCanvasRef}
                onPointerDown={handleFsPointerDown}
                onPointerMove={handleFsPointerMove}
                onPointerUp={handleFsPointerEnd}
                onPointerCancel={handleFsPointerEnd}
                className={
                  isFullscreen
                    ? `flex-1 min-h-0 w-full overflow-hidden relative flex items-center justify-center touch-none blueprint-paper ${
                        fsScale > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                      }`
                    : 'overflow-auto rounded-xl border border-[var(--fp-border)] blueprint-paper'
                }
                data-no-tab-swipe="true"
              >
                <div
                  style={
                    isFullscreen
                      ? {
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `translate3d(${fsPan.x}px, ${fsPan.y}px, 0) scale(${fsScale})`,
                          transformOrigin: 'center center'
                        }
                      : { width: `${zoomPct}%`, transformOrigin: 'top left' }
                  }
                >
                  {/* Scale: 100 SVG units = 1.00 meter. Origin (0,0) = North-West corner of 14.00 x 10.20 m house */}
                  <svg
                    ref={svgRef}
                    viewBox={svgViewBox}
                    preserveAspectRatio="xMidYMid meet"
                    className={
                      isFullscreen
                        ? 'w-full h-full max-w-full max-h-full block select-none'
                        : 'w-full h-auto block select-none'
                    }
                    xmlns="http://www.w3.org/2000/svg"
                    onClick={handleSvgClick}
                  >
                <defs>
                  {/* Architectural Patterns */}
                  <pattern id={patWoodId} width="120" height="24" patternUnits="userSpaceOnUse">
                    <rect width="120" height="24" fill="#F5ECD9" />
                    <path d="M 0 0 L 120 0 M 60 0 L 60 24" stroke="#E2D2B5" strokeWidth="1.2" fill="none" />
                  </pattern>
                  <pattern id={patTile60Id} width="60" height="60" patternUnits="userSpaceOnUse">
                    <rect width="60" height="60" fill="#FAF8F3" />
                    <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#E7E1D4" strokeWidth="1.2" />
                  </pattern>
                  <pattern id={patWetTileId} width="30" height="30" patternUnits="userSpaceOnUse">
                    <rect width="30" height="30" fill="#E6F3F5" />
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#C5E0E5" strokeWidth="1" />
                  </pattern>
                  <pattern id={patConcreteId} width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="#EBE8E1" />
                    <circle cx="10" cy="12" r="1.3" fill="#C7C1B5" />
                    <circle cx="28" cy="30" r="1.1" fill="#C7C1B5" />
                  </pattern>
                  <pattern id={patGrassId} width="80" height="80" patternUnits="userSpaceOnUse">
                    <rect width="80" height="80" fill="#E3EEDB" />
                    <circle cx="22" cy="24" r="2.2" fill="#B6CEAA" />
                    <circle cx="62" cy="58" r="2.4" fill="#B6CEAA" />
                  </pattern>
                  <pattern id={patGravelId} width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="#F2EFE8" />
                    <circle cx="12" cy="14" r="1.6" fill="#D2CCC0" />
                    <circle cx="30" cy="28" r="1.4" fill="#C4BEB2" />
                  </pattern>

                  {/* Dimension Slash Ticks */}
                  <marker id={dimSlashId} viewBox="0 0 14 14" refX="7" refY="7" markerWidth="10" markerHeight="10" orient="auto">
                    <line x1="2" y1="12" x2="12" y2="2" stroke="#1D4ED8" strokeWidth="2.2" />
                  </marker>
                  <marker id={dimSlashRedId} viewBox="0 0 14 14" refX="7" refY="7" markerWidth="10" markerHeight="10" orient="auto">
                    <line x1="2" y1="12" x2="12" y2="2" stroke="#DC2626" strokeWidth="2.2" />
                  </marker>
                  <marker id={dimSlashSubId} viewBox="0 0 12 12" refX="6" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                    <line x1="2" y1="10" x2="10" y2="2" stroke="#475569" strokeWidth="1.8" />
                  </marker>
                </defs>

                {/* ==================== LAYER 0: LAND PLOT CONTEXT (Visible in Plot View) ==================== */}
                <g visibility={viewMode === 'plot' ? 'visible' : 'hidden'}>
                  {/* North Project Road (8.00 m wide) */}
                  <rect x="-320" y="-350" width="2950" height="150" fill="#E2E0DA" />
                  <line x1="-320" y1="-275" x2="2630" y2="-275" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="36 28" />
                  <text x="1011" y="-295" fontSize="28" fontWeight="700" fill="#44403C" textAnchor="middle">
                    ทิศเหนือ (NORTH) — ถนนโครงการกว้าง 8.00 ม.
                  </text>

                  {/* Land Plot Boundary: 26.22 m wide, 14.52 m West, 14.45 m East */}
                  <polygon points="-200,-200 2422,-200 2422,1245 -200,1252" fill={`url(#${patGravelId})`} stroke="#57534E" strokeWidth="6" />

                  {/* East Garden 10.03 m */}
                  <polygon points="1400,-198 2420,-198 2420,1243 1400,1247" fill={`url(#${patGrassId})`} />
                  <circle cx="2180" cy="40" r="95" fill="#9DBE8E" opacity="0.55" />
                  <circle cx="2240" cy="520" r="115" fill="#8FB380" opacity="0.55" />
                  <circle cx="2140" cy="1000" r="105" fill="#9DBE8E" opacity="0.55" />
                  <circle cx="1620" cy="1080" r="72" fill="#AAC89C" opacity="0.55" />
                  <text x="1910" y="490" fontSize="36" fontWeight="700" fill="#2F5229" textAnchor="middle">
                    พื้นที่สวนฝั่งตะวันออก
                  </text>
                  <text x="1910" y="540" fontSize="28" fill="#3F6638" textAnchor="middle">
                    กว้าง 10.03 ม. × ลึก 14.45 ม. (~140 ตร.ม.)
                  </text>

                  {/* West Neighbor Note */}
                  <text x="-110" y="560" fontSize="24" fontWeight="600" fill="#57534E" textAnchor="middle" transform="rotate(-90 -110 560)">
                    ระยะร่นตะวันตก 2.00 ม. (ติดบ้านเฟส 8 บังแดดบ่าย)
                  </text>

                  {/* Front Single Sliding Gate (6.00 m) */}
                  <line x1="800" y1="-215" x2="2020" y2="-215" stroke="#78716C" strokeWidth="4" strokeDasharray="14 10" />
                  <rect x="805" y="-212" width="590" height="22" rx="4" fill="#78350F" />
                  <text x="1100" y="-225" fontSize="25" fontWeight="700" fill="#78350F" textAnchor="middle">
                    ประตูรั้วเลื่อนบานเดี่ยว 6.00 ม. (สไลด์ไปทิศตะวันออก)
                  </text>

                  {/* Plot Dimension Lines */}
                  <line x1="-200" y1="1325" x2="2422" y2="1325" stroke="#1D4ED8" strokeWidth="3" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="890" y="1302" width="440" height="44" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
                  <text x="1110" y="1332" fontSize="26" fontWeight="700" fill="#1E3A8A" textAnchor="middle">
                    หน้ากว้างที่ดินรวม 26.22 ม.
                  </text>

                  <line x1="2500" y1="-200" x2="2500" y2="1245" stroke="#1D4ED8" strokeWidth="3" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="2390" y="485" width="220" height="48" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
                  <text x="2500" y="517" fontSize="26" fontWeight="700" fill="#1E3A8A" textAnchor="middle">
                    ลึก 14.45 ม.
                  </text>

                  {/* Setback callouts */}
                  <line x1="1400" y1="-60" x2="2422" y2="-60" stroke="#15803D" strokeWidth="2.5" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="1775" y="-82" width="270" height="40" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.5" />
                  <text x="1910" y="-54" fontSize="23" fontWeight="700" fill="#166534" textAnchor="middle">
                    กว้าง 10.03 ม.
                  </text>

                  <line x1="200" y1="-200" x2="200" y2="130" stroke="#DC2626" strokeWidth="2.5" markerStart={`url(#${dimSlashRedId})`} markerEnd={`url(#${dimSlashRedId})`} />
                  <rect x="45" y="-55" width="310" height="38" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
                  <text x="200" y="-28" fontSize="22" fontWeight="700" fill="#991B1B" textAnchor="middle">
                    ร่นหน้าห้องทำงาน 3.30 ม.
                  </text>

                  <line x1="1100" y1="-200" x2="1100" y2="0" stroke="#DC2626" strokeWidth="2.5" markerStart={`url(#${dimSlashRedId})`} markerEnd={`url(#${dimSlashRedId})`} />
                  <rect x="975" y="-120" width="250" height="38" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
                  <text x="1100" y="-93" fontSize="22" fontWeight="700" fill="#991B1B" textAnchor="middle">
                    ร่นหน้าโรงรถ 2.00 ม.
                  </text>

                  <line x1="1100" y1="1020" x2="1100" y2="1245" stroke="#DC2626" strokeWidth="2.5" markerStart={`url(#${dimSlashRedId})`} markerEnd={`url(#${dimSlashRedId})`} />
                  <rect x="985" y="1115" width="230" height="38" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
                  <text x="1100" y="1142" fontSize="22" fontWeight="700" fill="#991B1B" textAnchor="middle">
                    ร่นหลังบ้าน 2.00 ม.
                  </text>
                </g>

                {/* ==================== LAYER 1: GRID LINES & EAVES ==================== */}
                {/* Structural Grid Lines */}
                <g stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="14 10" pointerEvents="none">
                  <line x1="0" y1="-90" x2="0" y2="1150" />
                  <line x1="400" y1="-90" x2="400" y2="1150" />
                  <line x1="800" y1="-90" x2="800" y2="1150" />
                  <line x1="1230" y1="-90" x2="1230" y2="1150" />
                  <line x1="1400" y1="-90" x2="1400" y2="1150" />

                  <line x1="-90" y1="0" x2="1480" y2="0" />
                  <line x1="-90" y1="130" x2="1480" y2="130" />
                  <line x1="-90" y1="570" x2="1480" y2="570" />
                  <line x1="-90" y1="670" x2="1480" y2="670" />
                  <line x1="-90" y1="1020" x2="1480" y2="1020" />
                </g>

                {/* Roof Eaves Overhang 0.85 m */}
                <g pointerEvents="none" visibility={showEaves ? 'visible' : 'hidden'}>
                  <rect x="-85" y="-85" width="1570" height="1190" rx="8" fill="none" stroke="#94A3B8" strokeWidth="3" strokeDasharray="18 10" />
                  <text x="1480" y="-96" fontSize="20" fontWeight="600" fill="#64748B" textAnchor="end">
                    แนวชายคาหลังคายื่น 0.85 ม. รอบตัวบ้าน
                  </text>
                </g>

                {/* ==================== LAYER 2: ROOM FLOORS & CLICKABLE ZONES ==================== */}
                <g>
                  {/* 1. Home Office: 4.00 x 3.90 m */}
                  <rect data-kind="room" data-id="room_office" className="fp2d-svg-hit" x="0" y="130" width="400" height="390" fill={`url(#${patWoodId})`} />
                  {/* 2. Common Bath 2: 2.80 x 1.50 m */}
                  <rect data-kind="room" data-id="room_bath2" className="fp2d-svg-hit" x="0" y="520" width="280" height="150" fill={`url(#${patWetTileId})`} />
                  {/* 3. Curved Alcove Hallway: 1.20 x 1.50 m */}
                  <rect data-kind="room" data-id="room_alcove" className="fp2d-svg-hit" x="280" y="520" width="120" height="150" fill={`url(#${patWoodId})`} />
                  {/* 4. Storage Room: 4.00 x 3.50 m */}
                  <rect data-kind="room" data-id="room_storage" className="fp2d-svg-hit" x="0" y="670" width="400" height="350" fill={`url(#${patWoodId})`} />
                  {/* 5. Front Porch: 4.00 x 1.30 m */}
                  <rect data-kind="room" data-id="room_porch" className="fp2d-svg-hit" x="400" y="0" width="400" height="130" fill="#EFE6D5" />
                  {/* Front Porch Steps (2 steps down) */}
                  <rect x="490" y="-48" width="220" height="48" fill="#E6DCCA" stroke="#9A8F7D" strokeWidth="2" />
                  <line x1="490" y1="-24" x2="710" y2="-24" stroke="#9A8F7D" strokeWidth="2" />
                  {/* 6. Living & Dining: 4.00 x 5.90 m (kitchen wall moved 1.00m North) */}
                  <rect data-kind="room" data-id="room_living" className="fp2d-svg-hit" x="400" y="130" width="400" height="590" fill={`url(#${patWoodId})`} />
                  {/* 7. Closed Kitchen: 4.00 x 3.00 m */}
                  <rect data-kind="room" data-id="room_kitchen" className="fp2d-svg-hit" x="400" y="720" width="400" height="300" fill={`url(#${patTile60Id})`} />
                  {/* 8. Rear Laundry Apron: 4.00 x 1.30 m */}
                  <rect data-kind="room" data-id="room_laundry" className="fp2d-svg-hit" x="400" y="1020" width="400" height="130" fill={`url(#${patConcreteId})`} stroke="#A8A29E" strokeWidth="2.5" />
                  {/* Rear Step at Back Door D5 */}
                  <rect x="690" y="1020" width="110" height="40" fill="#DDD7CB" stroke="#8C857A" strokeWidth="1.8" />
                  {/* 9. Carport: 6.00 x 5.70 m */}
                  <rect data-kind="room" data-id="room_carport" className="fp2d-svg-hit" x="800" y="0" width="600" height="570" fill={`url(#${patConcreteId})`} />
                  {/* 10. Master Bedroom + Alcove: 4.30 x 4.50 m + 1.70 x 1.50 m */}
                  <rect data-kind="room" data-id="room_master" className="fp2d-svg-hit" x="800" y="570" width="430" height="450" fill={`url(#${patWoodId})`} />
                  <rect data-kind="room" data-id="room_master" className="fp2d-svg-hit" x="1230" y="570" width="170" height="150" fill={`url(#${patWoodId})`} />
                  {/* 11. Master Bath 1: 1.70 x 3.00 m */}
                  <rect data-kind="room" data-id="room_bath1" className="fp2d-svg-hit" x="1230" y="720" width="170" height="300" fill={`url(#${patWetTileId})`} />
                </g>

                {/* Porch & Carport Dashed Overhead Beam Lines */}
                <g stroke="#78716C" strokeWidth="2.5" strokeDasharray="14 8" fill="none" pointerEvents="none">
                  <line x1="400" y1="0" x2="1400" y2="0" />
                  <line x1="800" y1="0" x2="800" y2="130" />
                  <line x1="1400" y1="0" x2="1400" y2="570" />
                </g>

                {/* ==================== LAYER 3: REFERENCE FURNITURE (NO ELECTRICAL) ==================== */}
                <g pointerEvents="none" visibility={showFurn ? 'visible' : 'hidden'}>
                  {/* Home Office: Full West Bookshelf + 2 Parallel Back-to-Back Desks (Facing North-South) */}
                  <rect x="12" y="142" width="46" height="366" fill="#D6BA94" stroke="#8C6D46" strokeWidth="2" />
                  <text x="35" y="325" fontSize="18" fontWeight="600" fill="#5C4426" textAnchor="middle" transform="rotate(-90 35 325)">
                    ชั้นหนังสือเต็มผนัง (3.70 ม.)
                  </text>
                  <rect x="145" y="255" width="160" height="70" rx="5" fill="#C9A87C" stroke="#7C5E3A" strokeWidth="2" />
                  <rect x="145" y="325" width="160" height="70" rx="5" fill="#C9A87C" stroke="#7C5E3A" strokeWidth="2" />
                  <line x1="145" y1="325" x2="305" y2="325" stroke="#5C4426" strokeWidth="2.5" />
                  <circle cx="225" cy="218" r="22" fill="#B5AA96" stroke="#78716C" strokeWidth="1.5" />
                  <circle cx="225" cy="432" r="22" fill="#B5AA96" stroke="#78716C" strokeWidth="1.5" />

                  {/* Bath 2 Fixtures + Tempered Glass Shower Partition */}
                  <rect x="14" y="534" width="100" height="122" fill="none" stroke="#0284C7" strokeWidth="2" strokeDasharray="8 4" />
                  <line x1="114" y1="520" x2="114" y2="670" stroke="#0284C7" strokeWidth="3.5" />
                  <circle cx="48" cy="565" r="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                  <rect x="145" y="530" width="44" height="58" rx="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                  <rect x="208" y="528" width="58" height="40" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                  <ellipse cx="237" cy="548" rx="16" ry="11" fill="#E0F2FE" />

                  {/* Storage Room Racks (washer & plumbing moved to kitchen) */}
                  <rect x="14" y="765" width="48" height="215" fill="#D6CFC2" stroke="#78716C" strokeWidth="2" />
                  <text x="38" y="872" fontSize="16" fontWeight="600" fill="#44403C" textAnchor="middle" transform="rotate(-90 38 872)">
                    ชั้นวางของ 2.15 ม.
                  </text>

                  {/* Living Area: Sofa, Coffee Table, TV Console & Wood-Slat Wall */}
                  <rect x="468" y="238" width="88" height="225" rx="12" fill="#EAE3D5" stroke="#8C8273" strokeWidth="2" />
                  <circle cx="615" cy="350" r="46" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
                  <rect x="752" y="250" width="38" height="200" rx="4" fill="#C9A87C" stroke="#7C5E3A" strokeWidth="2" />
                  <rect x="790" y="255" width="8" height="190" fill="#9A6B3B" />

                  {/* Dining Area: 6-Seat Table (shifted North for moved kitchen wall y=720) */}
                  <rect x="525" y="535" width="165" height="90" rx="8" fill="#C9A87C" stroke="#7C5E3A" strokeWidth="2" />
                  <rect x="548" y="512" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />
                  <rect x="592" y="512" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />
                  <rect x="636" y="512" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />
                  <rect x="548" y="630" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />
                  <rect x="592" y="630" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />
                  <rect x="636" y="630" width="32" height="18" rx="4" fill="#E2DCD0" stroke="#8C8273" strokeWidth="1.5" />

                  {/* Kitchen 4x3m: Fridge at head of counter (NW), L-Shape Counter, Sink under W7, Stove, Washer + Plumbing at old fridge spot beside D5 */}
                  <rect x="410" y="730" width="74" height="74" rx="6" fill="#F8FAFC" stroke="#475569" strokeWidth="2.2" />
                  <line x1="484" y1="738" x2="484" y2="796" stroke="#94A3B8" strokeWidth="3.5" />
                  <text x="447" y="773" fontSize="17" fontWeight="700" fill="#334155" textAnchor="middle">ตู้เย็น</text>
                  <polygon points="410,814 410,1010 600,1010 600,952 468,952 468,814" fill="#E5DFD3" stroke="#78716C" strokeWidth="2" />
                  <rect x="482" y="960" width="106" height="42" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
                  <line x1="535" y1="960" x2="535" y2="1002" stroke="#94A3B8" strokeWidth="1.5" />
                  <rect x="418" y="862" width="42" height="64" rx="4" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.6" />
                  <circle cx="430" cy="878" r="6.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
                  <circle cx="448" cy="878" r="6.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
                  <circle cx="430" cy="910" r="6.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
                  <circle cx="448" cy="910" r="6.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
                  <rect x="612" y="938" width="76" height="72" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
                  <circle cx="650" cy="974" r="21" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
                  <line x1="636" y1="1010" x2="636" y2="1028" stroke="#0284C7" strokeWidth="3.5" />
                  <line x1="664" y1="1010" x2="664" y2="1028" stroke="#0F766E" strokeWidth="3.5" />
                  <text x="650" y="926" fontSize="16" fontWeight="700" fill="#0369A1" textAnchor="middle">ซักผ้า</text>
                  {/* Coffee Bar Cabinet (East wall inside kitchen) */}
                  <rect x="748" y="805" width="44" height="120" rx="5" fill="#E8D7BE" stroke="#7C5E3A" strokeWidth="2" />
                  <rect x="758" y="828" width="24" height="28" rx="3" fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
                  <text x="770" y="888" fontSize="14" fontWeight="700" fill="#4A3826" textAnchor="middle" transform="rotate(-90 770 888)">ตู้กาแฟ</text>

                  {/* Carport: 2 Cars Outline */}
                  <rect x="865" y="85" width="190" height="430" rx="34" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="18 10" />
                  <rect x="1145" y="85" width="190" height="430" rx="34" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="18 10" />

                  {/* Master Bedroom: King Bed, Bedside Tables, TV Console, Parallel Wardrobe */}
                  <rect x="885" y="795" width="195" height="212" rx="8" fill="#FFFFFF" stroke="#8C8273" strokeWidth="2" />
                  <rect x="902" y="942" width="72" height="44" rx="6" fill="#EDE6D8" stroke="#B5A893" strokeWidth="1.5" />
                  <rect x="990" y="942" width="72" height="44" rx="6" fill="#EDE6D8" stroke="#B5A893" strokeWidth="1.5" />
                  <rect x="895" y="582" width="185" height="38" rx="4" fill="#C9A87C" stroke="#7C5E3A" strokeWidth="2" />
                  {/* Small Wardrobe 1.00 m (North) + Main Wardrobe 2.00 m (South) along Bath 1 West Wall */}
                  <rect x="1158" y="722" width="66" height="96" rx="4" fill="#E0C39A" stroke="#7C5E3A" strokeWidth="2" />
                  <text x="1191" y="770" fontSize="14" fontWeight="700" fill="#4A3826" textAnchor="middle" transform="rotate(-90 1191 770)">
                    ตู้ 1.00 ม.
                  </text>
                  <rect x="1158" y="820" width="66" height="196" rx="4" fill="#D6B486" stroke="#7C5E3A" strokeWidth="2.2" />
                  <text x="1191" y="918" fontSize="17" fontWeight="700" fill="#4A3826" textAnchor="middle" transform="rotate(-90 1191 918)">
                    ตู้เสื้อผ้า 2.00 ม.
                  </text>
                  {/* Dressing Table + Mirror + Stool in Bath 1 Alcove (East Wall) */}
                  <rect x="1344" y="586" width="52" height="92" rx="4" fill="#EDE0C8" stroke="#7C5E3A" strokeWidth="2" />
                  <rect x="1392" y="594" width="6" height="76" rx="2" fill="#94A3B8" />
                  <circle cx="1316" cy="632" r="17" fill="#B5AA96" stroke="#78716C" strokeWidth="1.5" />
                  <text x="1368" y="632" fontSize="14" fontWeight="700" fill="#4A3826" textAnchor="middle" transform="rotate(-90 1368 632)">
                    โต๊ะแป้ง
                  </text>

                  {/* Master Bath 1 Fixtures per A-501 */}
                  <rect x="1240" y="908" width="148" height="100" fill="none" stroke="#0284C7" strokeWidth="2" strokeDasharray="8 4" />
                  <line x1="1230" y1="900" x2="1400" y2="900" stroke="#0284C7" strokeWidth="3.5" />
                  <circle cx="1370" cy="958" r="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                  <rect x="1334" y="728" width="56" height="82" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                  <ellipse cx="1362" cy="769" rx="15" ry="22" fill="#E0F2FE" />
                  <rect x="1372" y="833" width="18" height="44" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                  <ellipse cx="1352" cy="855" rx="22" ry="17" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                </g>

                {/* ==================== LAYER 4: SOLID WALLS & STRUCTURAL COLUMNS ==================== */}
                <g stroke="#292524" strokeWidth="16" strokeLinecap="square">
                  {/* North Office Wall (Y=130) broken for W4 x 3 */}
                  <line x1="0" y1="130" x2="65" y2="130" />
                  <line x1="135" y1="130" x2="165" y2="130" />
                  <line x1="235" y1="130" x2="265" y2="130" />
                  <line x1="335" y1="130" x2="400" y2="130" />

                  {/* West Exterior Wall (X=0, Y=130..1020) — Solid along Office (W5-1/W5-2 removed) */}
                  <line x1="0" y1="130" x2="0" y2="570" />
                  <line x1="0" y1="620" x2="0" y2="705" />
                  <line x1="0" y1="755" x2="0" y2="1020" />

                  {/* Office East Partition (X=400) */}
                  <line x1="400" y1="130" x2="400" y2="170" />
                  <line x1="400" y1="480" x2="400" y2="520" />
                  <line x1="400" y1="670" x2="400" y2="1020" />

                  {/* Office South Solid Wall (Y=520) */}
                  <line x1="0" y1="520" x2="400" y2="520" />

                  {/* Bath 2 East Wall (X=280) */}
                  <line x1="280" y1="520" x2="280" y2="585" />
                  <line x1="280" y1="665" x2="280" y2="670" />

                  {/* Storage North Wall (Y=670) */}
                  <line x1="0" y1="670" x2="295" y2="670" />
                  <line x1="385" y1="670" x2="400" y2="670" />

                  {/* Living North Wall (Y=130) */}
                  <line x1="400" y1="130" x2="520" y2="130" />
                  <line x1="680" y1="130" x2="800" y2="130" />

                  {/* Kitchen North Partition (moved 1.00m North to Y=720) */}
                  <line x1="400" y1="720" x2="610" y2="720" />
                  <line x1="795" y1="720" x2="800" y2="720" />

                  {/* South Exterior Wall (Y=1020) */}
                  <line x1="0" y1="1020" x2="110" y2="1020" />
                  <line x1="270" y1="1020" x2="475" y2="1020" />
                  <line x1="595" y1="1020" x2="700" y2="1020" />
                  <line x1="790" y1="1020" x2="830" y2="1020" />
                  <line x1="880" y1="1020" x2="1085" y2="1020" />
                  <line x1="1135" y1="1020" x2="1400" y2="1020" />

                  {/* Living/Carport & Living/Master Partition (X=800) */}
                  <line x1="800" y1="130" x2="800" y2="185" />
                  <line x1="800" y1="235" x2="800" y2="465" />
                  <line x1="800" y1="515" x2="800" y2="590" />
                  <line x1="800" y1="680" x2="800" y2="1020" />

                  {/* Master North Wall (Y=570) */}
                  <line x1="800" y1="570" x2="835" y2="570" />
                  <line x1="925" y1="570" x2="1215" y2="570" />
                  <line x1="1360" y1="570" x2="1400" y2="570" />

                  {/* East Exterior Wall (X=1400) */}
                  <line x1="1400" y1="570" x2="1400" y2="830" />
                  <line x1="1400" y1="880" x2="1400" y2="1020" />

                  {/* Bath 1 West Wall (X=1230) */}
                  <line x1="1230" y1="720" x2="1230" y2="1020" />

                  {/* Bath 1 North Wall (Y=720) */}
                  <line x1="1230" y1="720" x2="1245" y2="720" />
                  <line x1="1325" y1="720" x2="1400" y2="720" />
                </g>

                {/* Structural Concrete Columns (22 x 22 cm) */}
                <g fill="#1C1917" pointerEvents="none">
                  <rect x="389" y="-11" width="22" height="22" />
                  <rect x="789" y="-11" width="22" height="22" />
                  <rect x="1389" y="-11" width="22" height="22" />
                  <rect x="-11" y="119" width="22" height="22" />
                  <rect x="389" y="119" width="22" height="22" />
                  <rect x="789" y="119" width="22" height="22" />
                  <rect x="789" y="559" width="22" height="22" />
                  <rect x="1389" y="559" width="22" height="22" />
                  <rect x="-11" y="659" width="22" height="22" />
                  <rect x="389" y="659" width="22" height="22" />
                  <rect x="789" y="659" width="22" height="22" />
                  <rect x="-11" y="1009" width="22" height="22" />
                  <rect x="389" y="1009" width="22" height="22" />
                  <rect x="789" y="1009" width="22" height="22" />
                  <rect x="1219" y="1009" width="22" height="22" />
                  <rect x="1389" y="1009" width="22" height="22" />
                </g>

                {/* ==================== LAYER 5: ARCHITECTURAL DOORS & WINDOWS ==================== */}
                <g>
                  {/* OPEN ARCHWAY (ARCH: 1.50 m) */}
                  <g data-kind="door" data-id="ARCH" className="fp2d-svg-hit">
                    <rect x="390" y="520" width="20" height="150" fill="transparent" />
                    <line x1="395" y1="520" x2="395" y2="670" stroke="#A8A29E" strokeWidth="2" strokeDasharray="10 8" />
                    <line x1="405" y1="520" x2="405" y2="670" stroke="#A8A29E" strokeWidth="2" strokeDasharray="10 8" />
                  </g>

                  {/* D1: Main Double Solid Wood Door */}
                  <g data-kind="door" data-id="D1" className="fp2d-svg-hit">
                    <rect x="520" y="120" width="160" height="90" fill="transparent" />
                    <line x1="520" y1="130" x2="520" y2="210" stroke="#B45309" strokeWidth="6" />
                    <line x1="680" y1="130" x2="680" y2="210" stroke="#B45309" strokeWidth="6" />
                    <path d="M 520 210 A 80 80 0 0 0 600 130" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                    <path d="M 680 210 A 80 80 0 0 1 600 130" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                    <rect x="518" y="125" width="164" height="10" fill="none" stroke="#92400E" strokeWidth="2" />
                  </g>

                  {/* D-OF: Home Office 4-Panel Glass Sliding Door */}
                  <g data-kind="door" data-id="D-OF" className="fp2d-svg-hit">
                    <rect x="382" y="170" width="36" height="310" fill="transparent" />
                    <rect x="392" y="170" width="16" height="310" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
                    <line x1="397" y1="170" x2="397" y2="255" stroke="#0369A1" strokeWidth="4" />
                    <line x1="403" y1="245" x2="403" y2="330" stroke="#0369A1" strokeWidth="4" />
                    <line x1="403" y1="320" x2="403" y2="405" stroke="#0369A1" strokeWidth="4" />
                    <line x1="397" y1="395" x2="397" y2="480" stroke="#0369A1" strokeWidth="4" />
                  </g>

                  {/* D2: Kitchen Glass Sliding Door (moved 1.00m North to Y=720) */}
                  <g data-kind="door" data-id="D2" className="fp2d-svg-hit">
                    <rect x="610" y="704" width="185" height="32" fill="transparent" />
                    <rect x="610" y="712" width="185" height="16" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
                    <line x1="610" y1="717" x2="708" y2="717" stroke="#0369A1" strokeWidth="4" />
                    <line x1="698" y1="723" x2="795" y2="723" stroke="#0369A1" strokeWidth="4" />
                  </g>

                  {/* D3-MB: Master Bedroom Single Door */}
                  <g data-kind="door" data-id="D3-MB" className="fp2d-svg-hit">
                    <rect x="790" y="590" width="100" height="90" fill="transparent" />
                    <line x1="800" y1="590" x2="890" y2="590" stroke="#B45309" strokeWidth="5.5" />
                    <path d="M 890 590 A 90 90 0 0 1 800 680" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* D3-ST: Storage Room Single Door */}
                  <g data-kind="door" data-id="D3-ST" className="fp2d-svg-hit">
                    <rect x="295" y="660" width="90" height="100" fill="transparent" />
                    <line x1="385" y1="670" x2="385" y2="760" stroke="#B45309" strokeWidth="5.5" />
                    <path d="M 385 760 A 90 90 0 0 1 295 670" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* D4-B1: Master Bath 1 Door */}
                  <g data-kind="door" data-id="D4-B1" className="fp2d-svg-hit">
                    <rect x="1245" y="710" width="80" height="90" fill="transparent" />
                    <line x1="1245" y1="720" x2="1245" y2="800" stroke="#B45309" strokeWidth="5" />
                    <path d="M 1245 800 A 80 80 0 0 0 1325 720" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* D4-B2: Common Bath 2 Door */}
                  <g data-kind="door" data-id="D4-B2" className="fp2d-svg-hit">
                    <rect x="190" y="585" width="100" height="80" fill="transparent" />
                    <line x1="280" y1="665" x2="200" y2="665" stroke="#B45309" strokeWidth="5" />
                    <path d="M 200 665 A 80 80 0 0 1 280 585" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* D5: Kitchen Back Exterior Door */}
                  <g data-kind="door" data-id="D5" className="fp2d-svg-hit">
                    <rect x="700" y="1010" width="90" height="100" fill="transparent" />
                    <line x1="790" y1="1020" x2="790" y2="1110" stroke="#B45309" strokeWidth="5.5" />
                    <path d="M 790 1110 A 90 90 0 0 1 700 1020" fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* WINDOWS */}
                  {/* W1-A */}
                  <g data-kind="window" data-id="W1-A" className="fp2d-svg-hit">
                    <rect x="784" y="185" width="32" height="50" fill="transparent" />
                    <rect x="792" y="185" width="16" height="50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="800" y1="185" x2="800" y2="235" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W1-B */}
                  <g data-kind="window" data-id="W1-B" className="fp2d-svg-hit">
                    <rect x="784" y="465" width="32" height="50" fill="transparent" />
                    <rect x="792" y="465" width="16" height="50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="800" y1="465" x2="800" y2="515" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W2 */}
                  <g data-kind="window" data-id="W2" className="fp2d-svg-hit">
                    <rect x="835" y="542" width="90" height="44" fill="transparent" />
                    <rect x="835" y="562" width="90" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="835" y1="570" x2="925" y2="570" stroke="#0F766E" strokeWidth="2" />
                    <path d="M 835 562 A 45 22 0 0 1 925 562" fill="none" stroke="#0D9488" strokeWidth="3" />
                  </g>

                  {/* W3 */}
                  <g data-kind="window" data-id="W3" className="fp2d-svg-hit">
                    <rect x="1215" y="554" width="145" height="32" fill="transparent" />
                    <rect x="1215" y="562" width="145" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="1215" y1="568" x2="1292" y2="568" stroke="#0F766E" strokeWidth="3.5" />
                    <line x1="1282" y1="572" x2="1360" y2="572" stroke="#0F766E" strokeWidth="3.5" />
                  </g>

                  {/* W4 (x3) */}
                  <g data-kind="window" data-id="W4" className="fp2d-svg-hit">
                    <rect x="55" y="95" width="290" height="50" fill="transparent" />
                    <rect x="65" y="122" width="70" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="65" y1="130" x2="135" y2="130" stroke="#0F766E" strokeWidth="2" />
                    <path d="M 65 122 A 35 20 0 0 1 135 122" fill="none" stroke="#0D9488" strokeWidth="3" />
                    <rect x="165" y="122" width="70" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="165" y1="130" x2="235" y2="130" stroke="#0F766E" strokeWidth="2" />
                    <path d="M 165 122 A 35 20 0 0 1 235 122" fill="none" stroke="#0D9488" strokeWidth="3" />
                    <rect x="265" y="122" width="70" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="265" y1="130" x2="335" y2="130" stroke="#0F766E" strokeWidth="2" />
                    <path d="M 265 122 A 35 20 0 0 1 335 122" fill="none" stroke="#0D9488" strokeWidth="3" />
                  </g>

                  {/* W5-3 */}
                  <g data-kind="window" data-id="W5-3" className="fp2d-svg-hit">
                    <rect x="-16" y="705" width="32" height="50" fill="transparent" />
                    <rect x="-8" y="705" width="16" height="50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="0" y1="705" x2="0" y2="755" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W5-4 */}
                  <g data-kind="window" data-id="W5-4" className="fp2d-svg-hit">
                    <rect x="830" y="1004" width="50" height="32" fill="transparent" />
                    <rect x="830" y="1012" width="50" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="830" y1="1020" x2="880" y2="1020" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W5-5 (Moved clear of wardrobe & vanity) */}
                  <g data-kind="window" data-id="W5-5" className="fp2d-svg-hit">
                    <rect x="1085" y="1004" width="50" height="32" fill="transparent" />
                    <rect x="1085" y="1012" width="50" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="1085" y1="1020" x2="1135" y2="1020" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W6 */}
                  <g data-kind="window" data-id="W6" className="fp2d-svg-hit">
                    <rect x="110" y="1004" width="160" height="32" fill="transparent" />
                    <rect x="110" y="1012" width="160" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="110" y1="1018" x2="195" y2="1018" stroke="#0F766E" strokeWidth="3.5" />
                    <line x1="185" y1="1022" x2="270" y2="1022" stroke="#0F766E" strokeWidth="3.5" />
                  </g>

                  {/* W7 */}
                  <g data-kind="window" data-id="W7" className="fp2d-svg-hit">
                    <rect x="475" y="1004" width="120" height="32" fill="transparent" />
                    <rect x="475" y="1012" width="120" height="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="475" y1="1018" x2="540" y2="1018" stroke="#0F766E" strokeWidth="3.5" />
                    <line x1="530" y1="1022" x2="595" y2="1022" stroke="#0F766E" strokeWidth="3.5" />
                  </g>

                  {/* W8-B2 */}
                  <g data-kind="window" data-id="W8-B2" className="fp2d-svg-hit">
                    <rect x="-16" y="570" width="32" height="50" fill="transparent" />
                    <rect x="-8" y="570" width="16" height="50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="0" y1="570" x2="0" y2="620" stroke="#0F766E" strokeWidth="2.5" />
                  </g>

                  {/* W8-B1 */}
                  <g data-kind="window" data-id="W8-B1" className="fp2d-svg-hit">
                    <rect x="1384" y="830" width="32" height="50" fill="transparent" />
                    <rect x="1392" y="830" width="16" height="50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
                    <line x1="1400" y1="830" x2="1400" y2="880" stroke="#0F766E" strokeWidth="2.5" />
                  </g>
                </g>

                {/* Active Highlight Box */}
                {highlightRect && (
                  <rect
                    x={highlightRect.x}
                    y={highlightRect.y}
                    width={highlightRect.w}
                    height={highlightRect.h}
                    rx="8"
                    fill="#F59E0B"
                    fillOpacity="0.16"
                    stroke="#D97706"
                    strokeWidth="5"
                    pointerEvents="none"
                  />
                )}

                {/* ==================== LAYER 6: ROOM LABELS & PROPORTIONS ==================== */}
                <g pointerEvents="none" textAnchor="middle">
                  <text x="225" y="388" fontSize="30" fontWeight="800" fill="#1C1917">ห้องทำงาน</text>
                  <text x="225" y="424" fontSize="22" fontWeight="600" fill="#57534E">4.00 × 3.90 ม. (15.60 ตร.ม.)</text>
                  <text x="225" y="454" fontSize="19" fill="#78716C">ระดับ +0.50 ม.</text>

                  <text x="175" y="620" fontSize="24" fontWeight="800" fill="#0F172A">ห้องน้ำ 2</text>
                  <text x="175" y="648" fontSize="18" fontWeight="600" fill="#475569">2.80 × 1.50 ม. (+0.40)</text>

                  <text x="340" y="592" fontSize="20" fontWeight="700" fill="#44403C">โถงโค้ง</text>
                  <text x="340" y="618" fontSize="17" fill="#78716C">1.20×1.50</text>

                  <text x="200" y="795" fontSize="30" fontWeight="800" fill="#1C1917">ห้องเก็บของ</text>
                  <text x="200" y="831" fontSize="22" fontWeight="600" fill="#57534E">4.00 × 3.50 ม. (14.00 ตร.ม.)</text>
                  <text x="200" y="861" fontSize="19" fill="#78716C">ระดับ +0.50 ม.</text>

                  <text x="600" y="62" fontSize="25" fontWeight="700" fill="#44403C">เฉลียงหน้าบ้าน (เปิดโล่ง)</text>
                  <text x="600" y="92" fontSize="20" fill="#78716C">4.00 × 1.30 ม. • ช่วงเสาโล่ง 3.40 ม. (+0.40)</text>

                  <text x="600" y="365" fontSize="30" fontWeight="800" fill="#1C1917">โถงรับแขก &amp; ทานอาหาร</text>
                  <text x="600" y="402" fontSize="22" fontWeight="600" fill="#57534E">4.00 × 5.90 ม. (23.60 ตร.ม.)</text>
                  <text x="600" y="432" fontSize="19" fill="#78716C">ฝ้าสูง 3.00 ม. • ระดับ +0.50 ม.</text>

                  <text x="588" y="828" fontSize="28" fontWeight="800" fill="#1C1917">ห้องครัวปิด</text>
                  <text x="588" y="860" fontSize="21" fontWeight="600" fill="#57534E">4.00 × 3.00 ม. (12.00 ตร.ม.)</text>
                  <text x="588" y="888" fontSize="15" fontWeight="600" fill="#0369A1">ย้ายน้ำดี/น้ำเสียเครื่องซักผ้ามาที่ครัว</text>

                  <text x="600" y="1095" fontSize="23" fontWeight="700" fill="#44403C">ลานซักล้าง / พื้นตากผ้าเดิม</text>
                  <text x="600" y="1125" fontSize="19" fill="#57534E">4.00 × 1.30 ม. (+0.10 ม.)</text>

                  <text x="1100" y="275" fontSize="32" fontWeight="800" fill="#1C1917">โรงจอดรถในร่ม 2 คัน</text>
                  <text x="1100" y="314" fontSize="23" fontWeight="600" fill="#57534E">6.00 × 5.70 ม. (34.20 ตร.ม.)</text>
                  <text x="1100" y="346" fontSize="20" fill="#78716C">ช่องเปิดเสาหน้า 5.55 ม. • ระดับ +0.10 ม.</text>

                  <text x="985" y="700" fontSize="30" fontWeight="800" fill="#1C1917">ห้องนอนใหญ่</text>
                  <text x="985" y="736" fontSize="22" fontWeight="600" fill="#57534E">4.30 × 4.50 ม. (+โถง 1.70×1.50)</text>
                  <text x="985" y="766" fontSize="19" fill="#78716C">รวม 21.90 ตร.ม. • ระดับ +0.50 ม.</text>

                  <text x="1305" y="954" fontSize="24" fontWeight="800" fill="#0F172A">ห้องน้ำ 1</text>
                  <text x="1305" y="982" fontSize="18" fontWeight="600" fill="#475569">1.70 × 3.00 ม.</text>
                </g>

                {/* ==================== LAYER 7: DOOR & WINDOW CALLOUT TAGS ==================== */}
                <g textAnchor="middle" fontSize="18" fontWeight="800" visibility={showTags ? 'visible' : 'hidden'}>
                  {/* Door Pills */}
                  <g data-kind="door" data-id="D1" className="fp2d-svg-hit">
                    <rect x="546" y="78" width="108" height="32" rx="16" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="600" y="100" fill="#FFFFFF">D1 1.60ม.</text>
                  </g>
                  <g data-kind="door" data-id="D-OF" className="fp2d-svg-hit">
                    <rect x="422" y="308" width="122" height="32" rx="16" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="483" y="330" fill="#FFFFFF">D-OF 3.10ม.</text>
                  </g>
                  <g data-kind="door" data-id="ARCH" className="fp2d-svg-hit">
                    <rect x="415" y="578" width="122" height="30" rx="15" fill="#57534E" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="476" y="599" fill="#FFFFFF">ซุ้มโค้ง 1.50</text>
                  </g>
                  <g data-kind="door" data-id="D2" className="fp2d-svg-hit">
                    <rect x="646" y="680" width="112" height="32" rx="16" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="702" y="702" fill="#FFFFFF">D2 1.85ม.</text>
                  </g>
                  <g data-kind="door" data-id="D3-MB" className="fp2d-svg-hit">
                    <rect x="815" y="618" width="128" height="30" rx="15" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="879" y="639" fill="#FFFFFF">D3-MB 0.90</text>
                  </g>
                  <g data-kind="door" data-id="D3-ST" className="fp2d-svg-hit">
                    <rect x="275" y="692" width="126" height="30" rx="15" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="338" y="713" fill="#FFFFFF">D3-ST 0.90</text>
                  </g>
                  <g data-kind="door" data-id="D4-B1" className="fp2d-svg-hit">
                    <rect x="1232" y="680" width="128" height="30" rx="15" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="1296" y="701" fill="#FFFFFF">D4-B1 0.80</text>
                  </g>
                  <g data-kind="door" data-id="D4-B2" className="fp2d-svg-hit">
                    <rect x="195" y="544" width="126" height="30" rx="15" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="258" y="565" fill="#FFFFFF">D4-B2 0.80</text>
                  </g>
                  <g data-kind="door" data-id="D5" className="fp2d-svg-hit">
                    <rect x="692" y="1035" width="106" height="30" rx="15" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="745" y="1056" fill="#FFFFFF">D5 0.90ม.</text>
                  </g>

                  {/* Window Pills */}
                  <g data-kind="window" data-id="W1-A" className="fp2d-svg-hit">
                    <rect x="740" y="195" width="120" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="800" y="216" fill="#FFFFFF">W1-A 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W1-B" className="fp2d-svg-hit">
                    <rect x="740" y="475" width="120" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="800" y="496" fill="#FFFFFF">W1-B 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W2" className="fp2d-svg-hit">
                    <rect x="825" y="524" width="110" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="880" y="545" fill="#FFFFFF">W2 0.90ม.</text>
                  </g>
                  <g data-kind="window" data-id="W3" className="fp2d-svg-hit">
                    <rect x="1225" y="524" width="125" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="1287" y="545" fill="#FFFFFF">W3 1.45ม.</text>
                  </g>
                  <g data-kind="window" data-id="W4" className="fp2d-svg-hit">
                    <rect x="115" y="68" width="170" height="32" rx="16" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="200" y="90" fill="#FFFFFF">W4 ×3 (0.70ม.)</text>
                  </g>
                  <g data-kind="window" data-id="W5-3" className="fp2d-svg-hit">
                    <rect x="-136" y="715" width="122" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="-75" y="736" fill="#FFFFFF">W5-3 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W5-4" className="fp2d-svg-hit">
                    <rect x="815" y="1038" width="110" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="870" y="1059" fill="#FFFFFF">W5-4 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W5-5" className="fp2d-svg-hit">
                    <rect x="1055" y="1038" width="110" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="1110" y="1059" fill="#FFFFFF">W5-5 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W6" className="fp2d-svg-hit">
                    <rect x="128" y="1038" width="124" height="32" rx="16" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="190" y="1060" fill="#FFFFFF">W6 1.60ม.</text>
                  </g>
                  <g data-kind="window" data-id="W7" className="fp2d-svg-hit">
                    <rect x="474" y="1038" width="122" height="32" rx="16" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="535" y="1060" fill="#FFFFFF">W7 1.20ม.</text>
                  </g>
                  <g data-kind="window" data-id="W8-B2" className="fp2d-svg-hit">
                    <rect x="-136" y="579" width="122" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="-75" y="600" fill="#FFFFFF">W8-B2 0.50</text>
                  </g>
                  <g data-kind="window" data-id="W8-B1" className="fp2d-svg-hit">
                    <rect x="1420" y="840" width="124" height="30" rx="15" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="1482" y="861" fill="#FFFFFF">W8-B1 0.50</text>
                  </g>
                </g>

                {/* ==================== LAYER 8: STRUCTURAL GRID BUBBLES & ARCHITECTURAL DIMENSIONS ==================== */}
                <g pointerEvents="none" visibility={showDims ? 'visible' : 'hidden'}>
                  {/* Top Grid Bubbles: E', D', C', B', A' */}
                  <g fontSize="22" fontWeight="800" fill="#1E3A8A" textAnchor="middle">
                    <circle cx="0" cy="-190" r="24" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="0" y="-182">E&apos;</text>
                    <circle cx="400" cy="-190" r="24" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="400" y="-182">D&apos;</text>
                    <circle cx="800" cy="-190" r="24" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="800" y="-182">C&apos;</text>
                    <circle cx="1230" cy="-190" r="24" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="1230" y="-182">B&apos;</text>
                    <circle cx="1400" cy="-190" r="24" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="1400" y="-182">A&apos;</text>
                  </g>

                  {/* Top Overall & Span Dimensions */}
                  <line x1="0" y1="-145" x2="1400" y2="-145" stroke="#1D4ED8" strokeWidth="3" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="570" y="-165" width="260" height="36" rx="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                  <text x="700" y="-140" fontSize="23" fontWeight="800" fill="#1E3A8A" textAnchor="middle">
                    รวมหน้ากว้าง 14.00 ม.
                  </text>

                  {/* Top Sub-span Dimensions */}
                  <g stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`}>
                    <line x1="0" y1="-98" x2="400" y2="-98" />
                    <line x1="400" y1="-98" x2="800" y2="-98" />
                    <line x1="800" y1="-98" x2="1230" y2="-98" />
                    <line x1="1230" y1="-98" x2="1400" y2="-98" />
                  </g>
                  <g fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">
                    <rect x="155" y="-115" width="90" height="28" fill="#FCFBF7" />
                    <text x="200" y="-93">4.00 ม.</text>
                    <rect x="555" y="-115" width="90" height="28" fill="#FCFBF7" />
                    <text x="600" y="-93">4.00 ม.</text>
                    <rect x="970" y="-115" width="90" height="28" fill="#FCFBF7" />
                    <text x="1015" y="-93">4.30 ม.</text>
                    <rect x="1272" y="-115" width="86" height="28" fill="#FCFBF7" />
                    <text x="1315" y="-93">1.70 ม.</text>
                  </g>

                  {/* Left Grid Bubbles: 5, 4, 3, 2, 1 */}
                  <g fontSize="22" fontWeight="800" fill="#1E3A8A" textAnchor="middle">
                    <circle cx="-270" cy="0" r="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="-270" y="8">5</text>
                    <circle cx="-270" cy="130" r="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="-270" y="138">4</text>
                    <circle cx="-270" cy="570" r="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="-270" y="578">3</text>
                    <circle cx="-270" cy="670" r="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="-270" y="678">2</text>
                    <circle cx="-270" cy="1020" r="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
                    <text x="-270" y="1028">1</text>
                  </g>

                  {/* Left Overall House Depth: 10.20 m */}
                  <line x1="-215" y1="0" x2="-215" y2="1020" stroke="#1D4ED8" strokeWidth="3" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="-237" y="405" width="44" height="210" rx="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                  <text x="-207" y="510" fontSize="22" fontWeight="800" fill="#1E3A8A" textAnchor="middle" transform="rotate(-90 -207 510)">
                    ลึกตัวบ้าน 10.20 ม.
                  </text>

                  {/* Left Wing Room Depths */}
                  <g stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`}>
                    <line x1="-158" y1="130" x2="-158" y2="520" />
                    <line x1="-158" y1="520" x2="-158" y2="670" />
                    <line x1="-158" y1="670" x2="-158" y2="1020" />
                  </g>
                  <g fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">
                    <rect x="-180" y="280" width="42" height="90" fill="#FCFBF7" />
                    <text x="-152" y="325" transform="rotate(-90 -152 325)">3.90 ม.</text>
                    <rect x="-180" y="555" width="42" height="80" fill="#FCFBF7" />
                    <text x="-152" y="595" transform="rotate(-90 -152 595)">1.50 ม.</text>
                    <rect x="-180" y="800" width="42" height="90" fill="#FCFBF7" />
                    <text x="-152" y="845" transform="rotate(-90 -152 845)">3.50 ม.</text>
                  </g>

                  {/* Right Side Depths */}
                  <g stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`}>
                    <line x1="1540" y1="0" x2="1540" y2="570" />
                    <line x1="1540" y1="570" x2="1540" y2="1020" />
                    <line x1="1605" y1="570" x2="1605" y2="720" />
                    <line x1="1605" y1="720" x2="1605" y2="1020" />
                  </g>
                  <g fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">
                    <rect x="1518" y="240" width="42" height="90" fill="#FCFBF7" />
                    <text x="1547" y="285" transform="rotate(-90 1547 285)">5.70 ม.</text>
                    <rect x="1518" y="750" width="42" height="90" fill="#FCFBF7" />
                    <text x="1547" y="795" transform="rotate(-90 1547 795)">4.50 ม.</text>
                    <rect x="1584" y="605" width="40" height="80" fill="#FCFBF7" />
                    <text x="1612" y="645" transform="rotate(-90 1612 645)">1.50 ม.</text>
                    <rect x="1584" y="825" width="40" height="90" fill="#FCFBF7" />
                    <text x="1612" y="870" transform="rotate(-90 1612 870)">3.00 ม.</text>
                  </g>

                  {/* Bottom Center & Laundry Apron Dimensions */}
                  <line x1="0" y1="1205" x2="400" y2="1205" stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`} />
                  <text x="200" y="1235" fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">4.00 ม.</text>

                  <line x1="400" y1="1205" x2="800" y2="1205" stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`} />
                  <text x="600" y="1235" fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">4.00 ม. (ลานซักล้าง)</text>

                  <line x1="800" y1="1205" x2="1400" y2="1205" stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`} />
                  <text x="1100" y="1235" fontSize="20" fontWeight="700" fill="#334155" textAnchor="middle">6.00 ม.</text>

                  {/* Rear Laundry Apron Depth 1.30 m */}
                  <line x1="365" y1="1020" x2="365" y2="1150" stroke="#475569" strokeWidth="2" markerStart={`url(#${dimSlashSubId})`} markerEnd={`url(#${dimSlashSubId})`} />
                  <text x="315" y="1093" fontSize="19" fontWeight="700" fill="#334155" textAnchor="middle">1.30 ม.</text>

                  {/* Expanded Kitchen Depth 3.00 m (interior callout, clear of coffee bar) */}
                  <line x1="724" y1="732" x2="724" y2="1008" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="8 5" markerStart={`url(#${dimSlashId})`} markerEnd={`url(#${dimSlashId})`} />
                  <rect x="704" y="830" width="38" height="80" rx="4" fill="#EFF6FF" opacity="0.92" />
                  <text x="730" y="870" fontSize="18" fontWeight="800" fill="#1E3A8A" textAnchor="middle" transform="rotate(-90 730 870)">3.00 ม.</text>

                  {/* Compass Badge */}
                  <g transform="translate(-205, -155)">
                    <circle cx="0" cy="0" r="36" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <polygon points="0,-28 -10,4 0,-3 10,4" fill="#DC2626" />
                    <polygon points="0,28 -10,4 0,10 10,4" fill="#CBD5E1" />
                    <text x="0" y="23" fontSize="15" fontWeight="800" fill="#0F172A" textAnchor="middle">N</text>
                  </g>
                </g>
              </svg>
                </div>
              </div>

              {/* Fullscreen Safe-Area Bottom Bar */}
              {isFullscreen && (
                <div className="shrink-0 z-10 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {entityDetails ? (
                      <>
                        <span className="font-bold text-[var(--fp-fg)] truncate">
                          {entityDetails.title}
                        </span>
                        {matchedRoom && onOpenRoomNotes && (
                          <button
                            type="button"
                            onClick={() => {
                              exitFullscreen();
                              onOpenRoomNotes(matchedRoom);
                            }}
                            className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500 text-stone-950 text-[11px] font-bold cursor-pointer"
                          >
                            📝 โน้ต ({matchedRoomNotes.length})
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] text-[var(--fp-muted)]">
                        2 นิ้วจีบซูม • แตะห้อง/ประตู/หน้าต่าง
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepFsZoom(-0.4)}
                      className="w-7 h-7 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] font-bold cursor-pointer flex items-center justify-center"
                      aria-label="ซูมออก"
                    >
                      −
                    </button>
                    <span className="px-1.5 font-mono text-[11px] tabular-nums text-[var(--fp-fg)]">
                      {Math.round(fsScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => stepFsZoom(0.4)}
                      className="w-7 h-7 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] font-bold cursor-pointer flex items-center justify-center"
                      aria-label="ซูมเข้า"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={resetFsView}
                      className="h-7 px-2 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-sidebar)] text-[var(--fp-fg)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      title="ปรับพอดีจอ"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>พอดีจอ</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </dialog>

          {/* Ultra-compact footer legend inside SVG card */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[10.5px] text-[var(--fp-muted)]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#292524]" /> ผนัง
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#B45309]" /> ประตูเปิด
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#0284C7]" /> บานเลื่อน
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#0D9488]" /> หน้าต่าง
              </span>
            </div>
            <span className="font-medium">แตะห้อง / ประตู / หน้าต่าง</span>
          </div>
        </section>

        {/* Unified Selected Item Card (Zero Duplication) */}
        <aside
          className={`${
            isWide ? 'xl:col-span-4' : ''
          } bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-3.5 space-y-2.5 min-w-0 shadow-xs`}
        >
          {!entityDetails ? (
            <div className="text-xs text-[var(--fp-muted)] py-2 text-center">
              แตะห้อง ประตู หรือหน้าต่างบนผังเพื่อดูรายละเอียดและโน้ต
            </div>
          ) : entityDetails.kind === 'room' ? (
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                {matchedRoom?.image && (
                  <button
                    type="button"
                    onClick={() => onViewImage?.(matchedRoom.image, matchedRoom.name)}
                    className="w-20 h-20 rounded-xl overflow-hidden border border-[var(--fp-border)] bg-stone-100 dark:bg-stone-950 shrink-0 relative group cursor-pointer"
                    title="แตะเพื่อขยายดูรูปห้อง"
                  >
                    <img
                      src={matchedRoom.image}
                      alt={matchedRoom.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 right-1 bg-black/65 text-white p-1 rounded-full">
                      <ZoomIn className="w-2.5 h-2.5" />
                    </span>
                  </button>
                )}

                <div className="flex-1 min-w-0 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)]">
                    {entityDetails.badge}
                  </span>
                  <h3 className="text-sm font-black text-[var(--fp-fg)] leading-snug">
                    {entityDetails.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[var(--fp-muted)]">
                    {entityDetails.metaLine}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[var(--fp-muted)] leading-relaxed line-clamp-2">
                {entityDetails.desc}
              </p>

              {latestRoomNote && (
                <div className="px-2.5 py-1.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-card-border)] text-[11px] text-[var(--fp-fg)] truncate">
                  <span className="font-bold text-amber-700 dark:text-amber-400">ล่าสุด: </span>
                  <span>{latestRoomNote.title || latestRoomNote.content}</span>
                </div>
              )}

              {matchedRoom && onOpenRoomNotes && (
                <button
                  type="button"
                  onClick={() => onOpenRoomNotes(matchedRoom)}
                  className="w-full py-2.5 px-3 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-xs font-bold shadow-xs active:scale-99 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>📝 ดู / เพิ่มโน้ตห้องนี้ ({matchedRoomNotes.length})</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)]">
                  {entityDetails.badge}
                </span>
              </div>
              <div className="font-black text-sm text-[var(--fp-fg)]">{entityDetails.title}</div>
              <p className="text-[var(--fp-muted)] leading-relaxed">{entityDetails.desc}</p>
              <dl className="space-y-1.5 pt-2 border-t border-[var(--fp-card-border)]">
                {entityDetails.pairs.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <dt className="text-[var(--fp-muted)]">{k}</dt>
                    <dd className="font-semibold text-[var(--fp-fg)] text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </aside>
      </div>

      {/* Compact Room Notes Grid (All 9 Zones) */}
      {rooms.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-[var(--fp-fg)]">
              📝 โน้ตแต่ละห้อง ({rooms.length} โซน)
            </h3>
            <span className="text-[10.5px] text-[var(--fp-muted)]">แตะเพื่อดู / จดโน้ต</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {rooms.map((room) => {
              const count = resolveRoomNotes(room.id).length;
              const isSelected = room.id === selectedRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    const target2D = CANONICAL_TO_2D_ROOM[room.id] || room.id;
                    selectEntity('room', target2D, { toggle: false });
                    onOpenRoomNotes?.(room);
                  }}
                  className={`text-left p-2.5 rounded-2xl border transition-all active:scale-98 cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-[var(--fp-card)] border-amber-500 ring-1 ring-amber-400 shadow-xs'
                      : 'bg-[var(--fp-card)] border-[var(--fp-border)] hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="text-xs font-bold text-[var(--fp-fg)] line-clamp-2 leading-tight">
                      {room.name}
                    </span>
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        count > 0
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                      }`}
                    >
                      {count > 0 ? `📝 ${count}` : '+ โน้ต'}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[var(--fp-muted)] truncate">{room.dim}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Collapsible Schedules Accordion (Collapsed by Default) */}
      <section className="fp2d-no-print bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIsScheduleOpen((prev) => !prev)}
          aria-expanded={isScheduleOpen}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-xs font-bold text-[var(--fp-fg)] hover:bg-[var(--fp-sidebar)] transition-colors cursor-pointer"
        >
          <span>ตารางประตู (8+1) • หน้าต่าง (16) • สัดส่วนห้อง (11)</span>
          {isScheduleOpen ? (
            <ChevronUp className="w-4 h-4 text-[var(--fp-muted)] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--fp-muted)] shrink-0" />
          )}
        </button>

        {isScheduleOpen && (
          <div className="p-3 pt-0 space-y-3 border-t border-[var(--fp-card-border)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-2 border-b border-[var(--fp-card-border)]">
              <div
                role="tablist"
                aria-label="ตารางสัดส่วนและรายการประตูหน้าต่าง"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full"
                data-no-tab-swipe="true"
              >
                {SCHEDULE_TABS.map((tab, idx) => {
                  const isSelected = scheduleTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        schedTabRefs.current[tab.id] = el;
                      }}
                      id={`sched-tab-${uid}-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => handleSchedTabSelect(tab.id)}
                      onKeyDown={(e) => handleSchedTabKeyDown(e, idx)}
                      className={`flex-none whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border-b-2 transition-colors ${
                        isSelected
                          ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] border-amber-400'
                          : 'border border-[var(--fp-border)] border-b-transparent text-[var(--fp-fg)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] text-[var(--fp-muted)]">คลิกแถวเพื่อไฮไลต์บนผัง</span>
            </div>

            {/* Tab Panel 1: Doors */}
            {scheduleTab === 'doors' && (
              <div role="tabpanel" aria-labelledby={`sched-tab-${uid}-doors`}>
                <div tabIndex={0} role="region" aria-labelledby={`cap-doors-${uid}`} className="fp2d-table-wrapper" data-no-tab-swipe="true">
                  <table
                    className="fp2d-sched-table"
                    style={{
                      '--label-2': "'ตำแหน่ง'",
                      '--label-3': "'ขนาด (ก×ส)'",
                      '--label-4': "'รูปแบบบาน'",
                      '--label-5': "'วัสดุ / สเปก'",
                      '--label-6': "'หมายเหตุปรับแบบ'"
                    }}
                  >
                    <caption id={`cap-doors-${uid}`}>
                      ตารางรายการประตูและช่องเปิด (Door Schedule — อ้างอิง A-601 &amp; ผังปรับปรุงล่าสุด)
                    </caption>
                    <thead>
                      <tr>
                        <th>รหัส</th>
                        <th>ตำแหน่ง</th>
                        <th>ขนาด (ก×ส)</th>
                        <th>รูปแบบบาน</th>
                        <th>วัสดุ / สเปก</th>
                        <th>หมายเหตุปรับแบบ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FLOOR_PLAN_2D_DOORS.map((d) => {
                        const isActive = selectedEntity?.kind === 'door' && selectedEntity?.id === d.id;
                        return (
                          <tr
                            key={d.id}
                            className={isActive ? 'is-active' : undefined}
                            onClick={() => selectEntity('door', d.id)}
                          >
                            <th>{d.code}</th>
                            <td>{d.location}</td>
                            <td className="font-semibold text-[var(--fp-fg)] whitespace-nowrap">{d.size}</td>
                            <td>{d.type}</td>
                            <td>{d.material}</td>
                            <td>{d.note}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab Panel 2: Windows */}
            {scheduleTab === 'windows' && (
              <div role="tabpanel" aria-labelledby={`sched-tab-${uid}-windows`} className="space-y-3">
                <div tabIndex={0} role="region" aria-labelledby={`cap-windows-${uid}`} className="fp2d-table-wrapper" data-no-tab-swipe="true">
                  <table
                    className="fp2d-sched-table"
                    style={{
                      '--label-2': "'ตำแหน่ง'",
                      '--label-3': "'ขนาด (ก×ส)'",
                      '--label-4': "'จำนวน'",
                      '--label-5': "'รูปแบบ / วัสดุ'",
                      '--label-6': "'หมายเหตุปรับแบบ'"
                    }}
                  >
                    <caption id={`cap-windows-${uid}`}>
                      ตารางรายการหน้าต่าง (Window Schedule — อ้างอิง A-602 &amp; ผังปรับปรุงล่าสุด)
                    </caption>
                    <thead>
                      <tr>
                        <th>รหัส</th>
                        <th>ตำแหน่ง</th>
                        <th>ขนาด (ก×ส)</th>
                        <th>จำนวน</th>
                        <th>รูปแบบ / วัสดุ</th>
                        <th>หมายเหตุปรับแบบ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FLOOR_PLAN_2D_WINDOWS.map((w) => {
                        const isActive = selectedEntity?.kind === 'window' && selectedEntity?.id === w.id;
                        return (
                          <tr
                            key={w.id}
                            className={isActive ? 'is-active' : undefined}
                            onClick={() => selectEntity('window', w.id)}
                          >
                            <th>{w.code}</th>
                            <td>{w.location}</td>
                            <td className="font-semibold text-[var(--fp-fg)] whitespace-nowrap">{w.size}</td>
                            <td className="whitespace-nowrap">{w.qty}</td>
                            <td>{w.material}</td>
                            <td>{w.note}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="p-3 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-card-border)] text-xs space-y-1">
                  <div className="font-bold text-[var(--fp-fg)]">จุดตรวจสอบหน้าต่างที่ปรับแก้และจุดชนเฟอร์นิเจอร์</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[var(--fp-muted)]">
                    <li>
                      <strong>W1-A, W1-B (ผนังทีวีโถงรับแขก ↔ โรงจอดรถ):</strong> เปลี่ยนจากหน้าต่างเดิม 1.80 ม. เป็นบานเล็ก 0.50×2.05 ม. ขนาบซ้าย-ขวา เว้นผนังทึบตรงกลาง 2.30 ม. สำหรับแขวนทีวี
                    </li>
                    <li>
                      <strong>W5-1, W5-2 (ผนังตะวันตกห้องทำงาน):</strong> ตามแบบเดิมมีบานเปิด 2 บาน — หากบิวท์อินชั้นหนังสือเต็มผนังและกันแดดบ่าย สามารถสั่งก่ออิฐปิดทึบหน้างานได้
                    </li>
                    <li>
                      <strong>W5-5 (มุมขวาล่างห้องนอนใหญ่):</strong> เช็กแนววงกบให้พ้นระยะตู้เสื้อผ้า 2.85 ม. ขนานห้องน้ำ 1 ตอนติดตั้ง
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab Panel 3: Rooms */}
            {scheduleTab === 'rooms' && (
              <div role="tabpanel" aria-labelledby={`sched-tab-${uid}-rooms`}>
                <div tabIndex={0} role="region" aria-labelledby={`cap-rooms-${uid}`} className="fp2d-table-wrapper" data-no-tab-swipe="true">
                  <table
                    className="fp2d-sched-table"
                    style={{
                      '--label-2': "'โซน / ทิศ'",
                      '--label-3': "'ขนาด (ก×ล)'",
                      '--label-4': "'พื้นที่'",
                      '--label-5': "'ระดับ / พื้น'",
                      '--label-6': "'จุดเด่นสัดส่วน'"
                    }}
                  >
                    <caption id={`cap-rooms-${uid}`}>
                      ตารางสัดส่วนพื้นที่ห้องทั้งหมด (Room Proportions &amp; Floor Levels)
                    </caption>
                    <thead>
                      <tr>
                        <th>ชื่อห้อง / พื้นที่</th>
                        <th>โซน / ทิศ</th>
                        <th>ขนาด (ก×ล)</th>
                        <th>พื้นที่</th>
                        <th>ระดับ / วัสดุปูพื้น</th>
                        <th>จุดเด่นสัดส่วน</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FLOOR_PLAN_2D_ROOMS.map((r) => {
                        const isActive = selectedEntity?.kind === 'room' && selectedEntity?.id === r.id;
                        return (
                          <tr
                            key={r.id}
                            className={isActive ? 'is-active' : undefined}
                            onClick={() => selectEntity('room', r.id)}
                          >
                            <th>{r.name}</th>
                            <td>{r.zone}</td>
                            <td className="font-semibold text-[var(--fp-fg)] whitespace-nowrap">{r.dim}</td>
                            <td className="whitespace-nowrap">{r.area}</td>
                            <td>{r.floor}</td>
                            <td>{r.note}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
