import React, { useState } from 'react';
import {
  Zap,
  Lightbulb,
  ToggleLeft,
  PlugZap,
  ZoomIn,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import MirroredHouseSvgBase from './MirroredHouseSvgBase';
import ImageViewerModal from './ImageViewerModal';
import {
  OFFICIAL_ELECTRICAL_META,
  OFFICIAL_ROOM_SUMMARY,
  ELECTRICAL_COMPARISON_ROWS,
  COMPARISON_GRAND_SUMMARY,
  NEW_ELECTRICAL_PLAN_POINTS
} from '../data/electricalData';

export default function ElectricalSystemTab() {
  const [planView, setPlanView] = useState('new2d'); // 'new2d' | 'officialSheets'
  const [activeSubView, setActiveSubView] = useState('compare'); // 'compare' | 'official'
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [viewingImage, setViewingImage] = useState(null);

  const [showLayers, setShowLayers] = useState({
    outlets: true,
    switches: true,
    lights: true,
    heavy: true
  });

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & KPI Comparison Cards */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100">
                สรุประบบไฟฟ้า (A-701 / A-702) & เปรียบเทียบผังบ้านใหม่
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                อ้างอิงชุดแบบ {OFFICIAL_ELECTRICAL_META.documentName} เทียบกับผังบ้านใหม่ (Flip สมมาตร)
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300">
            ตรวจนับครบทุกจุดจากแบบจริง
          </span>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              <PlugZap className="w-3.5 h-3.5" /> รูปลั๊กกราวด์คู่ 220V
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-stone-500 line-through">27 ชุด</span>
              <ArrowRight className="w-3 h-3 text-amber-600" />
              <span className="text-lg font-black text-stone-900 dark:text-white">34 ชุด</span>
            </div>
            <p className="text-[10px] text-stone-600 dark:text-stone-400">
              เดิม: ในบ้าน 21 + WP 6 • ใหม่: เพิ่มปลั๊กกล้อง 5 (C1,C2,C545D,C5,C6) + ครัว/ทำงาน
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800 dark:text-sky-300">
              <ToggleLeft className="w-3.5 h-3.5" /> สวิตช์เปิด-ปิดไฟ (S / S2)
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-stone-500 line-through">22 ปุ่ม</span>
              <ArrowRight className="w-3 h-3 text-sky-600" />
              <span className="text-lg font-black text-stone-900 dark:text-white">19 ปุ่ม</span>
            </div>
            <p className="text-[10px] text-stone-600 dark:text-stone-400">
              ตัดสวิตช์ 2 ทาง (S2) ในห้องทำงาน & ห้องเก็บของออก ประหยัดค่าเดินสาย
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-800 dark:text-purple-300">
              <Lightbulb className="w-3.5 h-3.5" /> จำนวนโคมไฟ / หลอดไฟ
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-stone-500 line-through">43 โคม</span>
              <ArrowRight className="w-3 h-3 text-purple-600" />
              <span className="text-lg font-black text-stone-900 dark:text-white">45–46 โคม</span>
            </div>
            <p className="text-[10px] text-stone-600 dark:text-stone-400">
              เพิ่มไฟส่องพื้นตากผ้าหลังครัว 1 ดวง (เดิมไม่มี) + ไฟซ่อนชั้นหนังสือห้องทำงาน
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> แอร์ & สายสัญญาณ
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-stone-500 line-through">แอร์ 4 / TV 4</span>
              <ArrowRight className="w-3 h-3 text-emerald-600" />
              <span className="text-base font-black text-stone-900 dark:text-white">แอร์ 3 + 2 LAN</span>
            </div>
            <p className="text-[10px] text-stone-600 dark:text-stone-400">
              ตัดแอร์ AIR-3 ห้องเก็บของ • เพิ่มท่อ Fiber 1&quot; + LAN CAT6 2 เส้น + ย้ายปั๊มน้ำ
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 2D Electrical Map & Official A-701/A-702 Drawings Switcher */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-3.5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-stone-100 dark:bg-stone-800 p-1 rounded-2xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setPlanView('new2d')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                planView === 'new2d'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              ⚡ ผังจุดไฟบนแบบบ้านใหม่ (2D)
            </button>
            <button
              type="button"
              onClick={() => setPlanView('officialSheets')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                planView === 'officialSheets'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              📐 ดูแผ่นแบบจริง A-701 & A-702
            </button>
          </div>

          {planView === 'new2d' && (
            <div className="flex items-center gap-2.5 text-[11px] font-medium text-stone-600 dark:text-stone-300 flex-wrap">
              {[
                { key: 'outlets', label: 'ปลั๊กไฟ 220V/WP' },
                { key: 'switches', label: 'สวิตช์ S/S2' },
                { key: 'lights', label: 'หลอดไฟ' },
                { key: 'heavy', label: 'MDB/แอร์/น้ำอุ่น/ปั๊ม' }
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showLayers[item.key]}
                    onChange={(e) =>
                      setShowLayers((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="rounded accent-amber-500"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {planView === 'new2d' ? (
          <div className="space-y-2">
            <div className="p-2 rounded-2xl bg-[#EFECE6] dark:bg-stone-950">
              <MirroredHouseSvgBase>
                {/* 1. Light Fixtures & Ceiling Grid */}
                {showLayers.lights && (
                  <g pointerEvents="none">
                    {/* Bookshelf LED Strip in Home Office */}
                    <line
                      x1="2.58"
                      y1="3.5"
                      x2="2.58"
                      y2="7.0"
                      stroke="#F59E0B"
                      strokeWidth="0.10"
                      strokeDasharray="0.18 0.08"
                    />
                    {NEW_ELECTRICAL_PLAN_POINTS.lights.map((lt, idx) => {
                      if (lt.kind === 'linear') {
                        return (
                          <rect
                            key={`lt-${idx}`}
                            x={lt.x - 0.55}
                            y={lt.y - 0.1}
                            width="1.1"
                            height="0.2"
                            rx="0.04"
                            fill="#FDE047"
                            stroke="#B45309"
                            strokeWidth="0.04"
                          />
                        );
                      }
                      if (lt.kind === 'pendant') {
                        return (
                          <g key={`lt-${idx}`}>
                            <circle cx={lt.x} cy={lt.y} r="0.24" fill="#FEF08A" stroke="#D97706" strokeWidth="0.06" />
                            <circle cx={lt.x} cy={lt.y} r="0.10" fill="#D97706" />
                          </g>
                        );
                      }
                      return (
                        <g key={`lt-${idx}`}>
                          <circle
                            cx={lt.x}
                            cy={lt.y}
                            r={lt.kind === 'pillar' ? '0.20' : '0.17'}
                            fill={lt.kind === 'pillar' ? '#FB923C' : '#FDE047'}
                            stroke="#92400E"
                            strokeWidth="0.045"
                          />
                          <line x1={lt.x - 0.23} y1={lt.y} x2={lt.x + 0.23} y2={lt.y} stroke="#92400E" strokeWidth="0.03" />
                          <line x1={lt.x} y1={lt.y - 0.23} x2={lt.x} y2={lt.y + 0.23} stroke="#92400E" strokeWidth="0.03" />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* 2. Heavy Loads (MDB, Aircons, WH, Pump, EV) */}
                {showLayers.heavy && (
                  <g>
                    {NEW_ELECTRICAL_PLAN_POINTS.heavyLoads.map((hl) => (
                      <g
                        key={hl.id}
                        transform={`translate(${hl.x}, ${hl.y})`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedPoint({ badge: hl.id, title: hl.label, desc: 'อุปกรณ์ไฟฟ้ากำลัง / จุดเมนแยกเบรกเกอร์' })}
                      >
                        <rect
                          x="-0.65"
                          y="-0.22"
                          width="1.3"
                          height="0.44"
                          rx="0.08"
                          fill={hl.color}
                          stroke="#FFFFFF"
                          strokeWidth="0.05"
                        />
                        <text x="0" y="0.07" fontSize="0.19" fill="#FFFFFF" textAnchor="middle" fontWeight="700">
                          {hl.id}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {/* 3. Switches (S / S2) */}
                {showLayers.switches && (
                  <g>
                    {NEW_ELECTRICAL_PLAN_POINTS.switches.map((sw) => (
                      <g
                        key={sw.id}
                        transform={`translate(${sw.x}, ${sw.y})`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedPoint({ badge: sw.code, title: sw.label, desc: 'ระดับติดตั้งมาตรฐาน H=1.20 ม. จากพื้น' })}
                      >
                        <circle cx="0" cy="0" r="0.30" fill="#0284C7" stroke="#FFFFFF" strokeWidth="0.06" />
                        <text x="0" y="0.07" fontSize="0.17" fill="#FFFFFF" textAnchor="middle" fontWeight="700">
                          {sw.code}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {/* 4. 220V Outlets (Indoor / WP / CCTV) */}
                {showLayers.outlets && (
                  <g>
                    {NEW_ELECTRICAL_PLAN_POINTS.outlets.map((ot) => {
                      const fill =
                        ot.kind === 'cctv'
                          ? '#7C3AED'
                          : ot.kind === 'wp'
                          ? '#059669'
                          : '#EA580C';
                      const shortTag = ot.kind === 'cctv' ? 'CCTV' : ot.kind === 'wp' ? 'WP' : '220V';
                      return (
                        <g
                          key={ot.id}
                          transform={`translate(${ot.x}, ${ot.y})`}
                          style={{ cursor: 'pointer' }}
                          onClick={() =>
                            setSelectedPoint({
                              badge: shortTag,
                              title: `${ot.room}: ${ot.label}`,
                              desc:
                                ot.kind === 'cctv'
                                  ? 'ปลั๊กไฟเลี้ยงกล้องวงจรปิด แยกเบรกเกอร์วงจร CCTV ที่ตู้ MDB'
                                  : ot.kind === 'wp'
                                  ? 'ปลั๊กกราวด์คู่ชนิดมีฝาครอบกันน้ำ (Weatherproof)'
                                  : 'ปลั๊กกราวด์คู่ภายในบ้าน'
                            })
                          }
                        >
                          <rect
                            x="-0.34"
                            y="-0.20"
                            width="0.68"
                            height="0.40"
                            rx="0.08"
                            fill={fill}
                            stroke="#FFFFFF"
                            strokeWidth="0.05"
                          />
                          <text x="0" y="0.07" fontSize="0.16" fill="#FFFFFF" textAnchor="middle" fontWeight="700">
                            {shortTag}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </MirroredHouseSvgBase>
            </div>

            {/* Selected Marker Callout or Legend */}
            {selectedPoint ? (
              <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-stone-800 border border-amber-200 dark:border-stone-700 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-stone-950 font-black text-[11px]">
                    {selectedPoint.badge}
                  </span>
                  <div>
                    <div className="font-bold text-stone-800 dark:text-stone-100">{selectedPoint.title}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">{selectedPoint.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPoint(null)}
                  className="text-[11px] text-stone-500 hover:underline px-2"
                >
                  ปิด
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-stone-500 dark:text-stone-400 px-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#EA580C] inline-block" /> ปลั๊กคู่ในบ้าน (220V)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#059669] inline-block" /> ปลั๊กกันน้ำ (WP)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#7C3AED] inline-block" /> ปลั๊กกล้อง CCTV (5 จุด)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] inline-block" /> สวิตช์ไฟ (S/S2)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FDE047] border border-amber-800 inline-block" /> ดาวน์ไลท์/โคมไฟ
                  </span>
                </div>
                <span>แตะไอคอนบนผังเพื่อดูรายละเอียดความสูงและหน้าที่</span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                sheet: 'A-701',
                title: 'ผังไฟฟ้าแสงสว่าง & สวิตช์ชั้นที่ 1 (ฉบับเดิม)',
                src: './images/drawings/A-701_Lighting_Plan.png',
                desc: 'แสดงตำแหน่งโคมไฟรวม 43 จุด, สวิตช์ทางเดียว (S) และสองทาง (S2) รวม 22 ปุ่ม'
              },
              {
                sheet: 'A-702',
                title: 'ผังปลั๊กไฟฟ้า, แอร์ & งานระบบชั้นที่ 1 (ฉบับเดิม)',
                src: './images/drawings/A-702_Power_Plan.png',
                desc: 'แสดงปลั๊กกราวด์คู่ 21 ชุด, ปลั๊กกันน้ำ WP. 6 ชุด, TV 4 จุด, แอร์ 4 เครื่อง, WH. 2 จุด และตู้ MDB'
              }
            ].map((item) => (
              <div
                key={item.sheet}
                onClick={() => setViewingImage({ src: item.src, alt: `${item.sheet}: ${item.title}` })}
                className="p-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 cursor-pointer group space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-stone-800 dark:text-stone-100">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 mr-1.5">{item.sheet}</span>
                    {item.title}
                  </span>
                  <ZoomIn className="w-4 h-4 text-stone-400 group-hover:text-amber-500" />
                </div>
                <div className="rounded-xl overflow-hidden bg-stone-900 border border-stone-800">
                  <img src={item.src} alt={item.title} className="w-full h-48 object-contain" />
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Tabbed Tables: Comparison Table vs Official Room-by-Room Inventory */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h4 className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100">
              ตารางสรุประบบไฟรายห้อง & รายการปรับแก้ตามผังบ้านใหม่
            </h4>
          </div>

          <div
            role="tablist"
            aria-label="เลือกตารางข้อมูลระบบไฟฟ้า"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            data-no-tab-swipe="true"
          >
            <button
              type="button"
              role="tab"
              id="elec-tab-compare"
              aria-selected={activeSubView === 'compare'}
              onClick={() => setActiveSubView('compare')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border-b-2 transition-all ${
                activeSubView === 'compare'
                  ? 'bg-amber-50 dark:bg-stone-800 text-amber-800 dark:text-amber-300 border-amber-500'
                  : 'text-stone-500 dark:text-stone-400 border-transparent hover:text-stone-800'
              }`}
            >
              🔄 1. ตารางเปรียบเทียบ (แบบเดิม vs ผังใหม่)
            </button>
            <button
              type="button"
              role="tab"
              id="elec-tab-official"
              aria-selected={activeSubView === 'official'}
              onClick={() => setActiveSubView('official')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border-b-2 transition-all ${
                activeSubView === 'official'
                  ? 'bg-amber-50 dark:bg-stone-800 text-amber-800 dark:text-amber-300 border-amber-500'
                  : 'text-stone-500 dark:text-stone-400 border-transparent hover:text-stone-800'
              }`}
            >
              📋 2. ตารางสรุปตามแบบเดิม (HOUSING_K KHWAN 26-11-23)
            </button>
          </div>
        </div>

        {/* TABLE PANEL 1: COMPARISON TABLE (OLD vs NEW MIRRORED DESIGN) */}
        <div role="tabpanel" aria-labelledby="elec-tab-compare" hidden={activeSubView !== 'compare'}>
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/70 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-stone-700 dark:text-stone-200 leading-relaxed">
                <strong>ข้อสังเกตสำคัญก่อนส่งช่างไฟฟ้า:</strong> ต้องแจ้งช่างให้ <strong>Mirror (กลับซ้าย-ขวา)</strong> ผังไฟทั้งหลังจากแบบขออนุญาตเดิมก่อนเป็นอันดับแรก จากนั้นปรับเพิ่ม/ลด/ย้ายจุดปลั๊กและสวิตช์ตามตารางด้านล่าง เพื่อให้สอดคล้องกับห้องทำงานประตูกระจก, ตู้เสื้อผ้าห้องนอนใหญ่ 2.85 ม., ห้องเก็บของซักผ้าในร่ม และระบบกล้อง Tapo + Mesh Wi-Fi 6
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="ตารางเปรียบเทียบจำนวนปลั๊กไฟ สวิตช์ไฟ และหลอดไฟ ระหว่างแบบเดิมกับผังบ้านใหม่"
              className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-800"
              data-no-tab-swipe="true"
            >
              <table className="w-full text-left text-xs border-collapse min-w-[820px]">
                <thead className="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="p-3 font-bold w-48">ห้อง / โซนในผังบ้านใหม่</th>
                    <th scope="col" className="p-3 font-bold w-44">รูปลั๊กไฟ 220V (เดิม ➔ ใหม่)</th>
                    <th scope="col" className="p-3 font-bold w-44">สวิตช์ไฟ (เดิม ➔ ใหม่)</th>
                    <th scope="col" className="p-3 font-bold w-44">หลอดไฟ (เดิม ➔ ใหม่)</th>
                    <th scope="col" className="p-3 font-bold">รายละเอียดจุดที่ต้องแก้ / เพิ่ม / ย้ายตำแหน่ง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900 align-top">
                  {ELECTRICAL_COMPARISON_ROWS.map((row) => (
                    <tr key={row.id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40">
                      <th scope="row" className="p-3 font-bold text-stone-900 dark:text-stone-100 bg-white dark:bg-stone-900 sticky left-0">
                        <div>{row.zoneName}</div>
                        <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${row.statusColor}`}>
                          {row.statusBadge}
                        </span>
                      </th>
                      <td className="p-3 space-y-1">
                        <div className="text-[11px] text-stone-400 line-through">{row.oldOutlets}</div>
                        <div className="font-bold text-stone-800 dark:text-stone-100">{row.newOutlets}</div>
                        <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          {row.deltaOutlets}
                        </span>
                      </td>
                      <td className="p-3 space-y-1">
                        <div className="text-[11px] text-stone-400 line-through">{row.oldSwitches}</div>
                        <div className="font-bold text-stone-800 dark:text-stone-100">{row.newSwitches}</div>
                        <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                          {row.deltaSwitches}
                        </span>
                      </td>
                      <td className="p-3 space-y-1">
                        <div className="text-[11px] text-stone-400 line-through">{row.oldLights}</div>
                        <div className="font-bold text-stone-800 dark:text-stone-100">{row.newLights}</div>
                        <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300">
                          {row.deltaLights}
                        </span>
                      </td>
                      <td className="p-3">
                        <ul className="space-y-1 text-[11px] text-stone-700 dark:text-stone-300 leading-relaxed">
                          {row.actionSummary.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                  {/* Grand Total Summary Row */}
                  <tr className="bg-amber-50/80 dark:bg-stone-800 font-bold text-stone-900 dark:text-stone-100">
                    <th scope="row" className="p-3 bg-amber-50 dark:bg-stone-800 sticky left-0">
                      รวมสุทธิทั้งบ้าน (เดิม ➔ ใหม่)
                    </th>
                    <td className="p-3">
                      <div>เดิม 27 ชุด ➔ ใหม่ 34 ชุด</div>
                      <div className="text-[10px] font-normal text-amber-800 dark:text-amber-300 mt-0.5">
                        {COMPARISON_GRAND_SUMMARY.outlets.diffText}
                      </div>
                    </td>
                    <td className="p-3">
                      <div>เดิม 22 ปุ่ม ➔ ใหม่ ~19 ปุ่ม</div>
                      <div className="text-[10px] font-normal text-sky-800 dark:text-sky-300 mt-0.5">
                        {COMPARISON_GRAND_SUMMARY.switches.diffText}
                      </div>
                    </td>
                    <td className="p-3">
                      <div>เดิม 43 โคม ➔ ใหม่ 44–46 โคม</div>
                      <div className="text-[10px] font-normal text-purple-800 dark:text-purple-300 mt-0.5">
                        {COMPARISON_GRAND_SUMMARY.lights.diffText}
                      </div>
                    </td>
                    <td className="p-3 text-[11px] font-normal text-stone-700 dark:text-stone-200">
                      <strong>งานระบบ & LAN:</strong> {COMPARISON_GRAND_SUMMARY.lanAndSpecial.newText}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* TABLE PANEL 2: OFFICIAL BLUEPRINT SUMMARY BY ROOM (A-701 / A-702) */}
        <div role="tabpanel" aria-labelledby="elec-tab-official" hidden={activeSubView !== 'official'}>
          <div className="space-y-3">
            {/* Standard Mounting Heights Box from A-704 */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
              {OFFICIAL_ELECTRICAL_META.standardHeights.map((h, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800"
                >
                  <div className="text-stone-500 dark:text-stone-400 text-[10px]">{h.label}</div>
                  <div className="font-black text-stone-800 dark:text-stone-100 mt-0.5">{h.height}</div>
                </div>
              ))}
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="ตารางสรุปจำนวนและตำแหน่งรูปลั๊ก สวิตช์ และหลอดไฟตามแบบขออนุญาตเดิม"
              className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-800"
              data-no-tab-swipe="true"
            >
              <table className="w-full text-left text-xs border-collapse min-w-[820px]">
                <thead className="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="p-3 font-bold w-48">ห้องตามแบบเดิม (A-102)</th>
                    <th scope="col" className="p-3 font-bold w-60">รูปลั๊กไฟ & ตำแหน่งติดตั้ง (A-702)</th>
                    <th scope="col" className="p-3 font-bold w-56">สวิตช์ไฟ & วงจรควบคุม (A-701)</th>
                    <th scope="col" className="p-3 font-bold w-56">หลอดไฟ / โคมไฟ (A-701)</th>
                    <th scope="col" className="p-3 font-bold">แอร์ / น้ำอุ่น / ตู้ไฟ / งานระบบ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900 align-top">
                  {OFFICIAL_ROOM_SUMMARY.map((r) => (
                    <tr key={r.id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40">
                      <th scope="row" className="p-3 font-bold text-stone-900 dark:text-stone-100 bg-white dark:bg-stone-900 sticky left-0">
                        <div>{r.room}</div>
                        <div className="text-[10px] font-normal text-stone-400 mt-0.5">{r.gridRef}</div>
                      </th>
                      <td className="p-3">
                        <span className="inline-block mb-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-bold text-[10px]">
                          {r.outletsCount} จุด ({r.outletsType})
                        </span>
                        <div className="text-[11px] text-stone-600 dark:text-stone-300 whitespace-pre-line leading-relaxed">
                          {r.outletsDetail}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="inline-block mb-1 px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-300 font-bold text-[10px]">
                          {r.switchesCount} ปุ่มสวิตช์
                        </span>
                        <div className="text-[11px] text-stone-600 dark:text-stone-300 whitespace-pre-line leading-relaxed">
                          {r.switchesDetail}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="inline-block mb-1 px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 font-bold text-[10px]">
                          {r.lightsCount} โคมไฟ
                        </span>
                        <div className="text-[11px] text-stone-600 dark:text-stone-300 whitespace-pre-line leading-relaxed">
                          {r.lightsDetail}
                        </div>
                      </td>
                      <td className="p-3 text-[11px] text-stone-600 dark:text-stone-300 whitespace-pre-line leading-relaxed">
                        {r.specialLoads}
                      </td>
                    </tr>
                  ))}
                  {/* Totals Row */}
                  <tr className="bg-stone-100 dark:bg-stone-800 font-bold text-stone-900 dark:text-stone-100">
                    <th scope="row" className="p-3 bg-stone-100 dark:bg-stone-800 sticky left-0">
                      รวมทั้งบ้านตามแบบขออนุญาต
                    </th>
                    <td className="p-3">
                      ปลั๊ก 220V รวม 27 ชุด (ในบ้าน 21 + กันน้ำ WP. 6) + ปลั๊ก TV 4 + Internet (N) 1
                    </td>
                    <td className="p-3">
                      รวม 22 ปุ่มสวิตช์ (ทางเดียว S = 10 ปุ่ม, สองทาง S2 = 12 ปุ่ม [6 คู่วงจร])
                    </td>
                    <td className="p-3">
                      รวม 43 โคมไฟ (ดาวน์ไลท์/หัวเสา 7W = 38, โคมแขวน = 3, โคมยาวครัว 16W = 2)
                    </td>
                    <td className="p-3">
                      ตู้ MDB 1, แอร์ 4 (AIR-1..4), น้ำอุ่น WH. 2, ดูดควัน H. 1, ปั๊มน้ำ P. 1, ออด B. 1, กล่อง J. 4
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for A-701 / A-702 */}
      <ImageViewerModal
        isOpen={!!viewingImage}
        src={viewingImage?.src}
        alt={viewingImage?.alt}
        onClose={() => setViewingImage(null)}
      />
    </div>
  );
}
