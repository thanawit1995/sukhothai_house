import React, { useState, useRef, useCallback, lazy, Suspense } from 'react';
import { ZoomIn, FileText, FileDown, Zap, Video, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { exportContractorSpecPdf } from '../utils/exportContractorPdf';
import {
  CONTRACTOR_SUMMARY_META,
  CONTRACTOR_SUMMARY_KPIS,
  ZONE_CHANGE_GROUPS
} from '../data/contractorSummaryData';
import BottomSheet from '../components/BottomSheet';
import ImageViewerModal from '../components/ImageViewerModal';
import House2DFloorPlan from '../components/House2DFloorPlan';
const House3DScene = lazy(() => import('../components/House3DScene'));
const ElectricalSystemTab = lazy(() => import('../components/ElectricalSystemTab'));
const CctvInternetTab = lazy(() => import('../components/CctvInternetTab'));
import { NEW_PLAN_ROOMS } from '../data/housePlanData';

const EMPTY_CAMERAS = [];
const EMPTY_MESH_NODES = [];

const VALID_SUB_TABS = ['floorplan', 'model3d', 'blueprints', 'systems'];

const SUB_TABS = [
  { id: 'floorplan', label: 'Floor plan' },
  { id: 'model3d', label: 'Model 3D' },
  { id: 'blueprints', label: 'แบบขออนุญาต' },
  { id: 'systems', label: 'งานระบบ' }
];

const ROOM_NOTE_ALIASES = {
  room_office: ['room_office', 'room_bed2'],
  room_bath2: ['room_bath2', 'room_alcove'],
  room_storage: ['room_storage', 'room_bed1'],
  room_porch: ['room_porch'],
  room_living_dining: ['room_living_dining', 'room_living', 'room_dining'],
  room_kitchen: ['room_kitchen', 'room_laundry'],
  room_garage: ['room_garage', 'room_carport'],
  room_master: ['room_master'],
  room_bath1: ['room_bath1']
};

function getRoomNotes(roomId, allNotes = []) {
  const aliases = ROOM_NOTE_ALIASES[roomId] || [roomId];
  return allNotes.filter((n) => aliases.includes(n.zoneId));
}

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
  isActiveTab = true,
  externalSubTab = null,
  onExternalSubTabChange = null
}) {
  const [internalSubTab, setInternalSubTab] = useState('floorplan'); // 'floorplan' | 'model3d' | 'blueprints'
  const rawSubTab = externalSubTab || internalSubTab;
  const subTab = VALID_SUB_TABS.includes(rawSubTab) ? rawSubTab : 'floorplan';
  const setSubTab = (next) => {
    setInternalSubTab(next);
    if (onExternalSubTabChange) onExternalSubTabChange(next);
  };

  const [selectedRoomId, setSelectedRoomId] = useState('room_living_dining');

  const handleSelect2DRoom = (roomId2D) => {
    const roomMap = {
      room_living: 'room_living_dining',
      room_carport: 'room_garage',
      room_alcove: 'room_bath2',
      room_laundry: 'room_kitchen'
    };
    const mappedId = roomMap[roomId2D] || roomId2D;
    if (NEW_PLAN_ROOMS.some((r) => r.id === mappedId)) {
      setSelectedRoomId(mappedId);
    }
  };

  const [bpCategory, setBpCategory] = useState('all');
  const [systemSubMode, setSystemSubMode] = useState('electrical'); // 'electrical' | 'cctv'
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [viewingImage, setViewingImage] = useState(null);

  const tabRefs = useRef({});
  const handleCloseBottomSheet = useCallback(() => setActiveItem(null), []);

  const handleSubTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SUB_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SUB_TABS.length) % SUB_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SUB_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = SUB_TABS[nextIdx];
      setSubTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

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

  const currentNotes = activeItem ? getRoomNotes(activeItem.id, notes) : [];

  return (
    <div
      className={`space-y-3 ${
        isWide ? 'w-full pb-10' : 'pb-24 max-w-md sm:max-w-2xl md:max-w-3xl mx-auto px-3 pt-2.5'
      }`}
    >
      {/* Clean Single-Row 4-Tab Segmented Control */}
      <div
        role="tablist"
        aria-label="โหมดผังบ้าน"
        className="grid grid-cols-4 gap-1 p-1 bg-stone-200/70 dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs"
        data-no-tab-swipe="true"
      >
        {SUB_TABS.map((tab, idx) => {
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
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSubTab(tab.id)}
              onKeyDown={(e) => handleSubTabKeyDown(e, idx)}
              className={`px-1 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all border-b-2 text-center cursor-pointer ${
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

      {/* Quick Export Bar: Contractor Spec Changes PDF */}
      <div className="bg-amber-50/80 dark:bg-stone-900 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsSummaryOpen((prev) => !prev)}
            className="flex items-center gap-1.5 text-left text-[11px] sm:text-xs font-bold text-stone-800 dark:text-stone-100 cursor-pointer"
          >
            <span>สรุปสเปคเปลี่ยนแปลงส่งช่าง (ซิงก์จาก Google Doc)</span>
            {isSummaryOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
            )}
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={CONTRACTOR_SUMMARY_META.googleDocUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap hover:border-amber-400 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Google Doc</span>
            </a>
            <button
              type="button"
              onClick={() => exportContractorSpecPdf()}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs transition-colors"
              title="ส่งออกไฟล์ PDF สรุปสเปคที่เปลี่ยนแปลงสำหรับส่งให้ช่าง"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {isSummaryOpen && (
          <div className="border-t border-amber-200/80 dark:border-stone-800 bg-white dark:bg-stone-950 p-3 space-y-3 text-xs">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {CONTRACTOR_SUMMARY_KPIS.map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-0.5"
                >
                  <div className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                    {kpi.label}
                  </div>
                  <div className="text-xs sm:text-sm font-black text-stone-900 dark:text-amber-300">
                    {kpi.value}
                  </div>
                  <div className="text-[10px] text-stone-600 dark:text-stone-300 leading-snug">
                    {kpi.sub}
                  </div>
                </div>
              ))}
            </div>

            {ZONE_CHANGE_GROUPS.map((group) => (
              <div key={group.groupTitle} className="space-y-1.5">
                <div className="px-2.5 py-1 rounded-lg bg-stone-900 dark:bg-stone-800 text-amber-200 font-bold text-[11px]">
                  {group.groupTitle}
                </div>
                <div className="space-y-1.5">
                  {group.zones.map((z) => (
                    <div
                      key={z.num}
                      className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/60 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-black text-[10px]">
                          {z.num}
                        </span>
                        <span className="font-bold text-stone-900 dark:text-stone-100">{z.zone}</span>
                        <span className="text-[10px] text-stone-400">({z.ref})</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] leading-relaxed">
                        <div>
                          <div className="font-bold text-stone-700 dark:text-stone-300 mb-0.5">โครงสร้าง</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-stone-600 dark:text-stone-300">
                            {z.structure.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-bold text-amber-800 dark:text-amber-300 mb-0.5">ระบบไฟ</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-stone-600 dark:text-stone-300">
                            {z.electrical.map((e, i) => (
                              <li key={i}>{e}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">ระบบน้ำ / สุขาภิบาล</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-stone-600 dark:text-stone-300">
                            {z.plumbing.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= TAB 1: FLOOR PLAN (2D) ================= */}
      {subTab === 'floorplan' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-floorplan"
          className="animate-fade-in"
        >
          <House2DFloorPlan
            isWide={isWide}
            selectedRoomId={selectedRoomId}
            rooms={NEW_PLAN_ROOMS}
            notes={notes}
            getRoomNotes={getRoomNotes}
            onSelectRoom={handleSelect2DRoom}
            onOpenRoomNotes={openRoomDetailSheet}
            onViewImage={(src, alt) => setViewingImage({ src, alt })}
          />
        </div>
      )}

      {/* ================= TAB 2: MODEL 3D ================= */}
      {subTab === 'model3d' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-model3d"
          className="space-y-2 animate-fade-in"
        >
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-2.5 shadow-xs space-y-2">
            <div className="px-1.5 text-[11px] font-semibold text-stone-600 dark:text-stone-300">
              1 นิ้วหมุน • 2 นิ้วซูม/เลื่อน • กดซ่อนหลังคา/ฝ้าและผนังเพื่อดูผังภายในได้
            </div>
            <Suspense
              fallback={
                <div className="h-[380px] flex items-center justify-center text-xs font-bold text-stone-500">
                  กำลังโหลดโมเดลบ้าน 3D...
                </div>
              }
            >
              <House3DScene
                cameras={EMPTY_CAMERAS}
                meshNodes={EMPTY_MESH_NODES}
                isActive={isActiveTab && subTab === 'model3d'}
                showFOV={false}
                showMesh={false}
                showConduits={false}
                showPower={false}
                showPeople={false}
                heightClass={isWide ? 'h-[560px]' : 'h-[420px]'}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* ================= TAB 4: SYSTEMS (ELECTRICAL & CCTV) ================= */}
      {subTab === 'systems' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-systems"
          className="space-y-3 animate-fade-in"
        >
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs">
            <button
              type="button"
              onClick={() => setSystemSubMode('electrical')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                systemSubMode === 'electrical'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>⚡ ระบบไฟ</span>
            </button>
            <button
              type="button"
              onClick={() => setSystemSubMode('cctv')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                systemSubMode === 'cctv'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>📹 CCTV &amp; เน็ต</span>
            </button>
          </div>

          <Suspense
            fallback={
              <div className="p-8 text-center text-xs font-bold text-stone-500 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
                กำลังโหลดข้อมูลงานระบบ...
              </div>
            }
          >
            {systemSubMode === 'electrical' ? (
              <ElectricalSystemTab />
            ) : (
              <CctvInternetTab
                isWide={isWide}
                isActive={isActiveTab && subTab === 'systems' && systemSubMode === 'cctv'}
              />
            )}
          </Suspense>
        </div>
      )}

      {/* ================= TAB 3: OFFICIAL SUBMISSION BLUEPRINTS ================= */}
      {subTab === 'blueprints' && (
        <div
          role="tabpanel"
          aria-labelledby="house-mode-tab-blueprints"
          className="space-y-3 animate-fade-in"
        >
          <div className="bg-white dark:bg-stone-900 px-3.5 py-2.5 rounded-2xl border border-stone-200 dark:border-stone-800 flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-stone-200 shadow-xs">
            <FileText className="w-4 h-4 text-[#8B6F4E] dark:text-amber-400 shrink-0" />
            <span>แบบขออนุญาตต้นฉบับ (16 แผ่น) • แตะเพื่อซูมดูเต็มจอ</span>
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
        onClose={handleCloseBottomSheet}
        title={activeItem?.title}
        subtitle={activeItem?.subtitle || activeItem?.dimensions}
        badge={activeItem?.badge}
        image={activeItem?.image}
        specs={activeItem?.specs}
        notes={currentNotes}
        currentUser={currentUser}
        onImageClick={(src, alt) => setViewingImage({ src, alt })}
        onAddNote={(newNote) => onAddNote({
            ...newNote,
            pageId: 'house',
            zoneId: activeItem.id
          })
        }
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
