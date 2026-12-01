import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import {
  ZoomIn,
  FileText,
  DoorOpen,
  Compass,
  Layers
} from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import ImageViewerModal from '../components/ImageViewerModal';
import MirroredHouseSvgBase from '../components/MirroredHouseSvgBase';
import CctvInternetTab from '../components/CctvInternetTab';
import ElectricalSystemTab from '../components/ElectricalSystemTab';
const House3DScene = lazy(() => import('../components/House3DScene'));
import {
  NEW_PLAN_ROOMS,
  RECOMMENDED_CAMERAS,
  RECOMMENDED_MESH
} from '../data/housePlanData';

const OFFICIAL_BLUEPRINTS = [
  {
    id: 'bp_a102',
    sheetNo: 'A-102',
    title: 'ผังพื้นชั้นที่ 1 (Ground Floor Plan — ก่อน Mirror)',
    category: 'layout',
    scale: '1:75',
    image: './images/drawings/A-102_Floor_Plan.png',
    desc: 'ผังจัดสรรพื้นที่ฉบับยื่นขออนุญาตเดิม (ตัวบ้าน 14.00×10.20 ม.) ก่อนกลับด้านซ้าย-ขวาตามผังใหม่'
  },
  {
    id: 'bp_a701',
    sheetNo: 'A-701',
    title: 'ผังไฟฟ้าแสงสว่าง & ซ่อนรางผ้าม่าน (Lighting Plan)',
    category: 'mep',
    scale: '1:75',
    image: './images/drawings/A-701_Lighting_Plan.png',
    desc: 'ผังโคมไฟ LED รวม 43 โคม, สวิตช์ S/S2 รวม 22 ปุ่ม และแบบขยายดรอปฝ้ารางผ้าม่าน +3.20 ม.'
  },
  {
    id: 'bp_a702',
    sheetNo: 'A-702',
    title: 'ผังเต้าเสียบ & งานระบบไฟฟ้า (Power Plan)',
    category: 'mep',
    scale: '1:75',
    image: './images/drawings/A-702_Power_Plan.png',
    desc: 'ผังปลั๊กกราวด์คู่ 21 ชุด + WP 6 ชุด, TV 4 จุด, แอร์ 4 เครื่อง, น้ำอุ่น WH 2 จุด และตู้ MDB'
  },
  {
    id: 'bp_a101',
    sheetNo: 'A-101',
    title: 'ผังบริเวณและท่อระบายน้ำ (Site Plan)',
    category: 'layout',
    scale: '1:75',
    image: './images/drawings/A-101_Site_Plan.png',
    desc: 'ผังบริเวณแสดงระยะร่นตามกฎหมาย ถังบำบัดน้ำเสีย และแนวท่อระบายน้ำรอบบ้าน'
  },
  {
    id: 'bp_a104',
    sheetNo: 'A-104',
    title: 'ผังหลังคา (Roof Plan)',
    category: 'layout',
    scale: '1:75',
    image: './images/drawings/A-104_Roof_Plan.png',
    desc: 'หลังคาทรงปั้นหยา SCG ลอนเอลาบานา สโลป 25 องศา ชายคายื่น 0.85 ม.'
  },
  {
    id: 'bp_a301',
    sheetNo: 'A-301',
    title: 'รูปด้าน 1 - 2 (Front & Side Elevations)',
    category: 'elevation',
    scale: '1:75',
    image: './images/drawings/A-301_Elevations_1_2.png',
    desc: 'รูปด้านหน้าบ้านซุ้มโค้งโมเดิร์น และรูปด้านข้าง'
  },
  {
    id: 'bp_a302',
    sheetNo: 'A-302',
    title: 'รูปด้าน 3 - 4 (Rear & Side Elevations)',
    category: 'elevation',
    scale: '1:75',
    image: './images/drawings/A-302_Elevations_3_4.png',
    desc: 'รูปด้านหลังบ้าน (ลานตากผ้า) และรูปด้านข้างฝั่งโรงจอดรถ'
  },
  {
    id: 'bp_a201',
    sheetNo: 'A-201',
    title: 'รูปตัดอาคาร A - B (Building Sections)',
    category: 'elevation',
    scale: '1:75',
    image: './images/drawings/A-201_Sections.png',
    desc: 'รูปตัดตามยาวและขวาง แสดงระดับพื้น +0.50 ม., ฝ้า +3.00 ม., สันหลังคา +6.18 ม.'
  },
  {
    id: 'bp_a501',
    sheetNo: 'A-501',
    title: 'แบบขยายห้องน้ำ 1 & 2 (Bathroom Details)',
    category: 'detail',
    scale: '1:50',
    image: './images/drawings/A-501_Bathroom_Details.png',
    desc: 'แปลนและรูปตัดห้องน้ำ 1 (Master) และห้องน้ำ 2 แยกเปียก-แห้ง กระจกเทมเปอร์ 10 มม.'
  },
  {
    id: 'bp_a601',
    sheetNo: 'A-601',
    title: 'แบบขยายประตู 1 - 5 (Door Schedule)',
    category: 'detail',
    scale: '1:25',
    image: './images/drawings/A-601_Door_Schedule.png',
    desc: 'ตารางขนาดและสเปกประตูทางเข้า, บานเลื่อนครัว และประตู UPVC'
  },
  {
    id: 'bp_a602',
    sheetNo: 'A-602',
    title: 'แบบขยายหน้าต่าง 1 - 8 (Window Schedule)',
    category: 'detail',
    scale: '1:25',
    image: './images/drawings/A-602_Window_Schedule.png',
    desc: 'ตารางขนาดหน้าต่างซุ้มโค้ง, บานเลื่อนอลูมิเนียม และบานกระทุ้งห้องน้ำ'
  },
  {
    id: 'bp_a806',
    sheetNo: 'A-806',
    title: 'แบบขยายรั้วหน้าบ้าน & ผังรั้ว (Fence Details)',
    category: 'detail',
    scale: '1:50',
    image: './images/drawings/A-806_Fence_Details.png',
    desc: 'รั้วกึ่งโปร่งหน้าบ้านสูง 1.60 ม. ระแนงเหล็กขาว พร้อมช่องทิ้งขยะสำเร็จรูป'
  },
  {
    id: 'bp_a807',
    sheetNo: 'A-807',
    title: 'แบบขยายประตูเลื่อนโรงรถ (Sliding Gate)',
    category: 'detail',
    scale: '1:25',
    image: './images/drawings/A-807_Gate_Details.png',
    desc: 'แบบขยายล้อคู่ Twin Roller 3 นิ้ว และรางประตูเลื่อนเหล็กพ่นสีขาว'
  },
  {
    id: 'bp_s05',
    sheetNo: 'S-05',
    title: 'ผังฐานราก - เสาตอม่อ (Foundation Plan)',
    category: 'structure',
    scale: '1:100',
    image: './images/drawings/S-05_Foundation_Plan.png',
    desc: 'ผังเข็มเจาะ Dia 0.35 ม. รับน้ำหนัก >= 25 ตัน/ต้น และฐานราก F1'
  },
  {
    id: 'bp_s06',
    sheetNo: 'S-06',
    title: 'ผังคาน - พื้นชั้นที่ 1 (Beam Framing Plan)',
    category: 'structure',
    scale: '1:100',
    image: './images/drawings/S-06_Beam_Floor_Plan.png',
    desc: 'ผังคาน ค.ส.ล. B1-B4 และแผ่นพื้นสำเร็จรูป PS คอนกรีตกำลังอัด 280 ksc'
  },
  {
    id: 'bp_a001',
    sheetNo: 'A-001',
    title: 'สารบัญแบบ & ตารางวัสดุ (Finishing Schedule)',
    category: 'detail',
    scale: 'NTS',
    image: './images/drawings/A-001_List_and_Finishes.png',
    desc: 'ตารางสเปกวัสดุพื้น F1-F5, ผนัง 1-4, ฝ้าเพดาน 1-4 ตามแบบก่อสร้างทางการ'
  }
];

export default function HouseBlueprintPage({
  notes,
  onAddNote,
  currentUser,
  isWide = false,
  externalSubTab = null,
  onExternalSubTabChange = null
}) {
  const isJob = currentUser === 'JOB';

  const [internalSubTab, setInternalSubTab] = useState('newplan'); // 'newplan' | 'cctv' | 'electrical' | 'blueprints'
  const rawSubTab = externalSubTab || internalSubTab;
  const subTab = rawSubTab === 'house3d' ? 'newplan' : rawSubTab;
  const setSubTab = (next) => {
    setInternalSubTab(next);
    if (onExternalSubTabChange) onExternalSubTabChange(next);
  };

  // Sub-mode inside 'newplan'
  const [planDisplayMode, setPlanDisplayMode] = useState('2d'); // '2d' | '3d' | 'split'
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('room_office');
  const [showCctvPreviewOnPlan, setShowCctvPreviewOnPlan] = useState(false);

  const [bpCategory, setBpCategory] = useState('all');
  const [activeItem, setActiveItem] = useState(null);
  const [viewingImage, setViewingImage] = useState(null);

  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const isFirstTabRender = useRef(true);

  useEffect(() => {
    if (isFirstTabRender.current) {
      isFirstTabRender.current = false;
      return;
    }
    const container = tabListRef.current;
    const activeBtn = tabRefs.current[subTab];
    if (container && activeBtn) {
      const targetLeft = activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [subTab]);

  const openRoomDetailSheet = (room) => {
    setSelectedRoomId(room.id);
    setActiveItem({
      id: room.id,
      title: room.name,
      subtitle: `${room.zone} • ${room.dim}`,
      badge: room.badge,
      image: room.image,
      specs: room.highlights.map((h, i) => ({ label: `จุดเด่น ${i + 1}`, value: h }))
    });
  };

  const selectedRoom = NEW_PLAN_ROOMS.find((r) => r.id === selectedRoomId) || NEW_PLAN_ROOMS[0];
  const currentNotes = activeItem ? notes.filter((n) => n.zoneId === activeItem.id) : [];

  const SUB_TABS = [
    { id: 'newplan', label: '🏡 ผังบ้านใหม่ (2D/3D)' },
    { id: 'cctv', label: '📹 ระบบ CCTV + Internet' },
    { id: 'electrical', label: '⚡ ระบบไฟฟ้า' },
    { id: 'blueprints', label: '📐 แบบขออนุญาตเดิม' }
  ];

  return (
    <div
      className={`space-y-4 ${
        isWide ? 'w-full pb-10' : 'pb-24 max-w-md sm:max-w-2xl md:max-w-3xl mx-auto px-3.5 pt-3'
      }`}
    >
      {/* Accessible Single-Row Scrollable Tab Bar */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="โหมดผังบ้านและงานระบบ"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 bg-amber-100/70 dark:bg-stone-900 rounded-2xl border border-amber-200/60 dark:border-stone-800 shadow-xs"
        data-no-tab-swipe="true"
      >
        {SUB_TABS.map((tab) => {
          const isSelected = subTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`house-mode-tab-${tab.id}`}
              aria-selected={isSelected}
              onClick={() => setSubTab(tab.id)}
              className={`flex-none px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
                isSelected
                  ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-amber-300 border-[#8B6F4E] dark:border-amber-400 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: NEW MIRRORED HOUSE PLAN (2D / 3D) ================= */}
      {subTab === 'newplan' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-newplan"
          className="space-y-4 animate-fade-in"
        >
          {/* Plot & Orientation Header Card */}
          <div className="bg-gradient-to-r from-[#8B6F4E] to-[#6E563B] text-white p-4 rounded-3xl shadow-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
                <Compass className="w-3.5 h-3.5" />
                <span>ผังบ้านใหม่ Modern Japandi (Mirrored • หน้าบ้านหันทิศเหนือ)</span>
              </div>
              <span className="text-[10px] bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                ที่ดิน 26.22 × 14.45 ม. (~95 ตร.ว.)
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black">
              ตัวบ้าน 14.00 × 10.20 ม. ชิดฝั่งตะวันตก + สวนฝั่งตะวันออกกว้าง 10.03 ม. (~140 ตร.ม.)
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-amber-100 leading-relaxed">
                ระยะร่นตะวันตก 2.00 ม. (ติดบ้านเฟส 8 ช่วยบังแดดบ่าย) • ห้องนอนใหญ่ & โรงรถอยู่ฝั่งตะวันออกรับแดดเช้าวิวสวน • ประตูรั้วเลื่อนบานเดี่ยว 6.00 ม.
              </p>

              {/* View Mode Switcher */}
              <div className="flex items-center gap-1 bg-black/25 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPlanDisplayMode('2d')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    planDisplayMode === '2d' ? 'bg-white text-stone-900' : 'text-amber-100 hover:text-white'
                  }`}
                >
                  ผัง 2D
                </button>
                {isWide && (
                  <button
                    type="button"
                    onClick={() => setPlanDisplayMode('split')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      planDisplayMode === 'split' ? 'bg-white text-stone-900' : 'text-amber-100 hover:text-white'
                    }`}
                  >
                    คู่ขนาน 2D+3D
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPlanDisplayMode('3d')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    planDisplayMode === '3d' ? 'bg-white text-stone-900' : 'text-amber-100 hover:text-white'
                  }`}
                >
                  โมเดล 3D
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Controls Bar (Gate Simulator & Overlay Shortcut) */}
          <div className="bg-white dark:bg-stone-900 p-3 rounded-3xl border border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsGateOpen(!isGateOpen)}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                  isGateOpen
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 dark:bg-stone-800 text-amber-900 dark:text-amber-300'
                }`}
              >
                <DoorOpen className="w-4 h-4" />
                <span>ประตูเลื่อนเดี่ยว 6.00 ม.: {isGateOpen ? 'เปิดสไลด์ขวา 🟢' : 'ปิดอยู่ (แตะเพื่อเลื่อนเปิด)'}</span>
              </button>

              <label className="flex items-center gap-1.5 cursor-pointer select-none text-stone-600 dark:text-stone-300 font-medium px-2">
                <input
                  type="checkbox"
                  checked={showCctvPreviewOnPlan}
                  onChange={(e) => setShowCctvPreviewOnPlan(e.target.checked)}
                  className="rounded accent-[#8B6F4E]"
                />
                <span>แสดงตำแหน่ง Router/Mesh & กล้อง 6 จุดบนผัง</span>
              </label>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubTab('cctv')}
                className="px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] hover:underline"
              >
                ไปหน้าจำลอง CCTV ➔
              </button>
              <button
                type="button"
                onClick={() => setSubTab('electrical')}
                className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[11px] hover:underline"
              >
                ไปหน้าตารางระบบไฟ ➔
              </button>
            </div>
          </div>

          {/* 2D / 3D Floor Plan Viewport */}
          <div className={planDisplayMode === 'split' ? 'grid grid-cols-1 xl:grid-cols-2 gap-4' : 'space-y-4'}>
            {(planDisplayMode === '2d' || planDisplayMode === 'split') && (
              <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-2.5 shadow-xs space-y-2">
                <div className="flex items-center justify-between px-1.5 text-[11px]">
                  <span className="font-bold text-stone-700 dark:text-stone-200">
                    📐 ผังพื้นบ้านใหม่ (แตะที่ห้องใดก็ได้เพื่อดูสเปก & จดโน้ต)
                  </span>
                  <span className="text-stone-400">สเกลจริง 1 ช่อง = 2 เมตร</span>
                </div>

                <div className="p-1.5 rounded-2xl bg-[#EFECE6] dark:bg-stone-950">
                  <MirroredHouseSvgBase gateOpenOffset={isGateOpen ? 5.65 : 0}>
                    {/* Interactive Clickable Room Highlight Zones */}
                    <g>
                      {NEW_PLAN_ROOMS.map((rm) => {
                        const isSel = rm.id === selectedRoomId;
                        return (
                          <rect
                            key={rm.id}
                            x={rm.rect.x}
                            y={rm.rect.y}
                            width={rm.rect.w}
                            height={rm.rect.h}
                            fill={isSel ? '#F59E0B' : 'transparent'}
                            fillOpacity={isSel ? 0.16 : 0}
                            stroke={isSel ? '#D97706' : 'transparent'}
                            strokeWidth={isSel ? 0.1 : 0}
                            rx="0.08"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedRoomId(rm.id)}
                          />
                        );
                      })}
                    </g>

                    {/* Optional Quick Overlay of Router, Mesh & 6 Cameras */}
                    {showCctvPreviewOnPlan && (
                      <g pointerEvents="none">
                        {RECOMMENDED_MESH.map((m) => (
                          <g key={m.id}>
                            <circle cx={m.x} cy={m.y} r="0.38" fill={m.color} stroke="#FFFFFF" strokeWidth="0.07" />
                            <text x={m.x} y={m.y + 0.1} fontSize="0.22" fill="#FFFFFF" textAnchor="middle" fontWeight="700">
                              {m.id}
                            </text>
                          </g>
                        ))}
                        {RECOMMENDED_CAMERAS.map((c) => (
                          <g key={c.id}>
                            <circle cx={c.x} cy={c.y} r="0.36" fill="#0284C7" stroke="#FFFFFF" strokeWidth="0.07" />
                            <text x={c.x} y={c.y + 0.1} fontSize="0.22" fill="#FFFFFF" textAnchor="middle" fontWeight="700">
                              {c.id}
                            </text>
                          </g>
                        ))}
                      </g>
                    )}
                  </MirroredHouseSvgBase>
                </div>
              </div>
            )}

            {(planDisplayMode === '3d' || planDisplayMode === 'split') && (
              <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-2.5 shadow-xs space-y-2">
                <div className="flex items-center justify-between px-1.5 text-[11px]">
                  <span className="font-bold text-stone-700 dark:text-stone-200">
                    🏠 โมเดล 3D Modern Japandi (1 นิ้วหมุน • 2 นิ้วเลื่อน/ซูม • หรือกดปุ่ม ✋ เลื่อนฉาก)
                  </span>
                  <span className="text-stone-400">กดปิดหลังคา / ซ่อนผนังได้</span>
                </div>
                <Suspense
                  fallback={
                    <div className="h-[340px] flex items-center justify-center text-xs font-bold text-stone-500">
                      กำลังโหลดโมเดลบ้าน 3D...
                    </div>
                  }
                >
                  <House3DScene
                    cameras={showCctvPreviewOnPlan ? RECOMMENDED_CAMERAS : []}
                    meshNodes={showCctvPreviewOnPlan ? RECOMMENDED_MESH : []}
                    showFOV={false}
                    showMesh={showCctvPreviewOnPlan}
                    showConduits={showCctvPreviewOnPlan}
                    showPower={false}
                    showPeople={false}
                    heightClass={isWide ? 'h-[470px]' : 'h-[340px]'}
                  />
                </Suspense>
              </div>
            )}
          </div>

          {/* Selected Room Detail Spotlight + All Rooms Grid */}
          {selectedRoom && (
            <div className="bg-amber-50/80 dark:bg-stone-900 rounded-3xl border border-amber-200 dark:border-stone-800 p-4 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row gap-3.5 items-start">
                {selectedRoom.image && (
                  <button
                    type="button"
                    onClick={() => setViewingImage({ src: selectedRoom.image, alt: selectedRoom.name })}
                    className="w-full sm:w-44 h-32 sm:h-28 rounded-2xl overflow-hidden border border-amber-200/80 dark:border-stone-700 bg-stone-100 dark:bg-stone-950 shrink-0 relative group cursor-pointer shadow-xs"
                    title="แตะเพื่อขยายดูรูปห้อง"
                  >
                    <img
                      src={selectedRoom.image}
                      alt={selectedRoom.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1.5 right-1.5 text-[10px] bg-black/65 text-white px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                      <ZoomIn className="w-3 h-3" /> ขยายดู
                    </span>
                  </button>
                )}

                <div className="flex-1 min-w-0 space-y-2 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 mr-2">
                        {selectedRoom.badge}
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400 font-semibold">
                        {selectedRoom.zone} • {selectedRoom.dim}
                      </span>
                      <h4 className="text-sm font-black text-stone-900 dark:text-stone-100 mt-1">
                        {selectedRoom.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => openRoomDetailSheet(selectedRoom)}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-xs font-bold shadow-xs"
                    >
                      เปิดดูรูป & แปะโน้ตห้องนี้ ({notes.filter((n) => n.zoneId === selectedRoom.id).length})
                    </button>
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-stone-700 dark:text-stone-300">
                    {selectedRoom.highlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Room Cards Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#8B6F4E]" />
              สรุปโซนห้องตามผังบ้านใหม่ทั้ง 9 โซน (แตะเพื่อเลือกดูหรือจดโน้ต)
            </h4>
            <div className={`grid gap-2.5 ${isWide ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {NEW_PLAN_ROOMS.map((room) => {
                const roomNotesCount = notes.filter((n) => n.zoneId === room.id).length;
                const active = room.id === selectedRoomId;
                return (
                  <div
                    key={room.id}
                    onClick={() => openRoomDetailSheet(room)}
                    className={`p-3.5 rounded-3xl border cursor-pointer transition-all shadow-xs space-y-1.5 ${
                      active
                        ? 'bg-white dark:bg-stone-900 border-amber-500 ring-1 ring-amber-400'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300">
                        {room.zone}
                      </span>
                      <span className="text-[10px] font-bold text-stone-400">
                        {roomNotesCount > 0 ? `📝 ${roomNotesCount} โน้ต` : room.badge}
                      </span>
                    </div>
                    <h5 className="text-xs font-black text-stone-800 dark:text-stone-100">{room.name}</h5>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">{room.dim}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CCTV + INTERNET SYSTEM ================= */}
      {subTab === 'cctv' && (
        <div role="tabpanel" aria-labelledby="house-mode-tab-cctv">
          <CctvInternetTab isWide={isWide} />
        </div>
      )}

      {/* ================= TAB 3: ELECTRICAL SYSTEM & COMPARISON ================= */}
      {subTab === 'electrical' && (
        <div role="tabpanel" aria-labelledby="house-mode-tab-electrical">
          <ElectricalSystemTab />
        </div>
      )}

      {/* ================= TAB 4: OFFICIAL SUBMISSION BLUEPRINTS ================= */}
      {subTab === 'blueprints' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-blueprints"
          className="space-y-3.5 animate-fade-in"
        >
          <div className="bg-stone-900 text-white p-4 rounded-3xl shadow-sm space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                HOUSING_K KHWAN นางสาวพีรยา ขจรพันธ์ 26-11-23 (45 แผ่น)
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                ฉบับยื่นขออนุญาตเดิม
              </span>
            </div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-400" />
              แบบสถาปัตยกรรม, โครงสร้าง & ระบบไฟต้นฉบับ (ก่อน Mirror ผังใหม่)
            </h3>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              แตะที่แผ่นแบบเพื่อซูมดูรายละเอียดเต็มจอ (สำหรับเปรียบเทียบจุดแก้ไขระบบไฟฟ้าและผนังให้ดูที่แท็บ &ldquo;⚡ ระบบไฟฟ้า&rdquo;)
            </p>
          </div>

          <div
            className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px] font-bold"
            data-no-tab-swipe="true"
          >
            {[
              { id: 'all', label: 'ทั้งหมด (16)' },
              { id: 'mep', label: '⚡ ระบบไฟ A-701/702' },
              { id: 'layout', label: '📐 ผังพื้น & บริเวณ' },
              { id: 'elevation', label: '🏠 รูปด้าน & รูปตัด' },
              { id: 'detail', label: '🚪 ประตู หน้าต่าง รั้ว' },
              { id: 'structure', label: '🏗️ ฐานราก & โครงสร้าง' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setBpCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all ${
                  bpCategory === cat.id
                    ? 'bg-amber-500 text-stone-950 shadow-xs'
                    : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className={`grid gap-3 ${isWide ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {OFFICIAL_BLUEPRINTS.filter((bp) => bpCategory === 'all' || bp.category === bpCategory).map((bp) => (
              <div
                key={bp.id}
                onClick={() => setViewingImage({ src: bp.image, alt: `${bp.sheetNo}: ${bp.title}` })}
                className="p-3 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 hover:border-amber-400 transition-all cursor-pointer shadow-xs group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black text-xs shrink-0">
                      {bp.sheetNo}
                    </span>
                    <h4 className="text-xs font-bold text-stone-800 dark:text-stone-100 truncate">{bp.title}</h4>
                  </div>
                  <span className="text-[10px] text-stone-400 font-bold bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full shrink-0">
                    {bp.scale}
                  </span>
                </div>

                <div className="relative rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-950 mb-2">
                  <img
                    src={bp.image}
                    alt={bp.title}
                    className="w-full h-44 object-contain group-hover:scale-102 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-xs bg-black/75 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold shadow-md">
                      <ZoomIn className="w-3.5 h-3.5" /> แตะเพื่อดูแบบเต็มจอ
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">{bp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shared Bottom Sheet Drawer */}
      <BottomSheet
        isOpen={!!activeItem}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title}
        subtitle={activeItem?.subtitle || activeItem?.dimensions}
        badge={activeItem?.badge}
        image={activeItem?.image}
        specs={activeItem?.specs}
        notes={currentNotes}
        currentUser={currentUser}
        onImageClick={(src, alt) => setViewingImage({ src, alt })}
        onAddNote={(newNote) => {
          onAddNote({
            ...newNote,
            pageId: 'house',
            zoneId: activeItem.id
          });
        }}
      />

      <ImageViewerModal
        isOpen={!!viewingImage}
        src={viewingImage?.src}
        alt={viewingImage?.alt}
        onClose={() => setViewingImage(null)}
      />
    </div>
  );
}
