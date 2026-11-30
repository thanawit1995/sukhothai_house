import React from 'react';
import { FileText, Hammer, Wallet, Home, Wifi, Zap } from 'lucide-react';

export default function BottomNav({ activeTab, houseSubTab, onChangeTab, onSelectHouseTab, currentUser }) {
  const isJob = currentUser === 'JOB';
  const activeColor = isJob ? 'text-sky-600 dark:text-sky-400' : 'text-rose-600 dark:text-rose-400';
  const activeBg = isJob
    ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300'
    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300';

  const navItems = [
    { id: 'notes', label: 'โน้ต', icon: FileText, isHouseSub: false },
    { id: 'status', label: 'สถานะ', icon: Hammer, isHouseSub: false },
    { id: 'finance', label: 'การเงิน', icon: Wallet, isHouseSub: false },
    { id: 'newplan', label: 'ผังบ้านใหม่', icon: Home, isHouseSub: true, matchSubs: ['newplan', 'house3d', 'blueprints'] },
    { id: 'cctv', label: 'CCTV+เน็ต', icon: Wifi, isHouseSub: true, matchSubs: ['cctv'] },
    { id: 'electrical', label: 'ระบบไฟ', icon: Zap, isHouseSub: true, matchSubs: ['electrical'] }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-amber-100/80 dark:border-stone-800 shadow-lg transition-colors">
      <div className="max-w-md mx-auto grid grid-cols-6 px-1.5 pt-1.5 pb-[max(env(safe-area-inset-bottom),10px)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.isHouseSub
            ? activeTab === 'house' && item.matchSubs.includes(houseSubTab)
            : activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.isHouseSub) {
                  onSelectHouseTab(item.id);
                } else {
                  onChangeTab(item.id);
                }
              }}
              className="relative flex flex-col items-center justify-center py-1 rounded-2xl transition-all active:scale-90"
              style={{ minHeight: '52px' }}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive ? activeBg : 'text-stone-400 dark:text-stone-500'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform ${
                    isActive ? 'scale-110' : 'text-stone-400 dark:text-stone-500'
                  }`}
                />
              </div>

              <span
                className={`text-[9.5px] font-bold tracking-tight mt-0.5 whitespace-nowrap ${
                  isActive ? activeColor : 'text-stone-400 dark:text-stone-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
