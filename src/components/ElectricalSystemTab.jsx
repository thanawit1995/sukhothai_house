import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Zap,
  Lightbulb,
  ToggleLeft,
  PlugZap,
  ZoomIn,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Clock,
  RotateCcw,
  Package,
  Download
} from 'lucide-react';
import MirroredHouseSvgBase from './MirroredHouseSvgBase';
import ImageViewerModal from './ImageViewerModal';
import { exportSvgToJpeg } from '../utils/exportSvgToJpeg';
import {
  OFFICIAL_ELECTRICAL_META,
  NEW_HOUSE_ELECTRICAL_HEIGHTS,
  OFFICIAL_ROOM_SUMMARY,
  ELECTRICAL_COMPARISON_ROWS,
  COMPARISON_GRAND_SUMMARY,
  NEW_ELECTRICAL_PLAN_POINTS,
  ELECTRICAL_CONFLICT_ALERTS,
  DAILY_FLOW_ELECTRICAL_PLAN,
  JUNCTION_AND_PUMP_SPECS
} from '../data/electricalData';

function buildCurvedChainPath(points, bend = 0.14) {
  if (!points || points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.001) continue;
    const sign = i % 2 === 0 ? -1 : 1;
    const offset = Math.min(0.45, len * bend) * sign;
    const cx = (p0.x + p1.x) / 2 + (-dy / len) * offset;
    const cy = (p0.y + p1.y) / 2 + (dx / len) * offset;
    d += ` Q ${cx.toFixed(3)} ${cy.toFixed(3)} ${p1.x} ${p1.y}`;
  }
  return d;
}

const ELECTRICAL_LAYER_FILTERS = [
  { key: 'outlets', label: 'ปลั๊กไฟ (H≥0.5)' },
  { key: 'lighting', label: 'หลอดไฟ + สวิตช์' },
  { key: 'lan', label: 'ช่อง LAN / เน็ต' },
  { key: 'heavy', label: 'MDB / แอร์ / J. / ปั๊ม' }
];

export default function ElectricalSystemTab() {
  const [planView, setPlanView] = useState('new2d'); // 'new2d' | 'officialSheets'
  const [viewMode, setViewMode] = useState('house'); // 'house' | 'plot'
  const [zoomPct, setZoomPct] = useState(100);
  const [activeSubView, setActiveSubView] = useState('compare'); // 'compare' | 'official'
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [activeCircuitIds, setActiveCircuitIds] = useState(null);
  const [lanSelected, setLanSelected] = useState(false);
  const [viewingImage, setViewingImage] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [fsScale, setFsScale] = useState(1);
  const [fsPan, setFsPan] = useState({ x: 0, y: 0 });
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [isFlowOpen, setIsFlowOpen] = useState(false);
  const [isJunctionOpen, setIsJunctionOpen] = useState(false);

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

  const enterFullscreen = () => {
    const dlg = fsDialogRef.current;
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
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
    if (!isFullscreen) return undefined;
    const onResize = () => {
      const landscape = window.innerWidth > window.innerHeight;
      if (landscape !== prevLandscapeRef.current) {
        prevLandscapeRef.current = landscape;
        resetFsView();
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [isFullscreen, resetFsView]);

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

  const handleFsWheel = (e) => {
    if (!isFullscreen) return;
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      stepFsZoom(e.deltaY < 0 ? 0.25 : -0.25);
    }
  };

  const [showLayers, setShowLayers] = useState({
    outlets: true,
    lighting: true,
    lan: true,
    heavy: true
  });

  const handleToggleLayer = (key) => {
    setShowLayers((prev) => {
      const nextVal = !prev[key];
      if (key === 'lighting' && !nextVal) {
        setActiveCircuitIds(null);
      }
      if (key === 'lan' && !nextVal) {
        setLanSelected(false);
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const handleExportJpeg = async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      await exportSvgToJpeg(svgRef.current, {
        filename: `electrical-plan-2d-${viewMode}-${today}.jpg`,
        backgroundColor: '#FCFBF7',
        title: `ผังระบบไฟฟ้า & LAN CAT6 บ้าน 1 ชั้น (${viewMode === 'house' ? 'เฉพาะตัวบ้าน' : 'ทั้งแปลงที่ดิน'})`
      });
    } finally {
      setIsExporting(false);
    }
  };

  const selectSwitch = (sw) => {
    const matchedCircuits = (NEW_ELECTRICAL_PLAN_POINTS.lightingCircuits || []).filter((c) =>
      c.switchIds.includes(sw.id)
    );
    setLanSelected(false);
    setActiveCircuitIds(matchedCircuits.length > 0 ? matchedCircuits.map((c) => c.id) : null);
    setSelectedPoint({
      badge: `${sw.id} • ${sw.code}`,
      title: sw.label,
      desc:
        matchedCircuits.length > 0
          ? `ติดตั้ง H=1.20 ม. • คุม ${matchedCircuits.length} วงจร (${matchedCircuits.map((c) => c.label).join(', ')})`
          : 'ระดับติดตั้งมาตรฐาน H=1.20 ม. จากพื้น'
    });
  };

  const selectLight = (lt) => {
    const circuit = (NEW_ELECTRICAL_PLAN_POINTS.lightingCircuits || []).find(
      (c) => c.id === lt.circuitId
    );
    setLanSelected(false);
    setActiveCircuitIds(lt.circuitId ? [lt.circuitId] : null);
    setSelectedPoint({
      badge: lt.id,
      title: lt.label,
      desc: circuit
        ? `เชื่อมสายไปยังสวิตช์ ${circuit.switchIds.join(' ↔ ')} (${circuit.label})`
        : 'โคมไฟแสงสว่างฝังฝ้า/กิ่ง'
    });
  };

  const selectLan = (lp) => {
    setActiveCircuitIds(null);
    setLanSelected(true);
    setSelectedPoint({
      badge: `${lp.id} • ${lp.height}`,
      title: `${lp.room}: ${lp.label}`,
      desc: 'เดินท่อร้อยสาย LAN CAT6 จากจุด Modem ใต้แอร์ AIR-2 ไปโถงรับแขก (LAN1) & ห้องนอนใหญ่ (LAN2) เผื่อต่อ Mesh Wi-Fi 6'
    });
  };

  const handleSvgBackgroundClick = (e) => {
    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    if (!e.target?.closest?.('[data-elec-item="true"]')) {
      setSelectedPoint(null);
      setActiveCircuitIds(null);
      setLanSelected(false);
    }
  };

  const activeCircuitsSet = activeCircuitIds ? new Set(activeCircuitIds) : null;

  return (
    <div className="floorplan-2d-root space-y-3 text-[var(--fp-fg)] animate-fade-in">
      {/* Compact Header & KPI Strip */}
      <div className="bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-2.5 shadow-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-[var(--fp-fg)] leading-tight">
                ระบบไฟฟ้า 2D (A-701 / A-702) &amp; ปรับตามผังใหม่
              </h3>
              <p className="text-[11px] text-[var(--fp-muted)]">
                ธีมเดียวกับผัง 2D • โยงสายหลอดไฟ ↔ สวิตช์ครบ 17 วงจร
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)] border border-amber-300/70 dark:border-amber-800">
            ปลั๊กทั้งบ้านสูง H≥0.5 ม.
          </span>
        </div>

        {/* 4 Compact Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300">
              <PlugZap className="w-3 h-3" /> ปลั๊กกราวด์คู่ 220V
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold text-stone-400 line-through">{COMPARISON_GRAND_SUMMARY.outlets.oldTotal}</span>
              <ArrowRight className="w-2.5 h-2.5 text-amber-600" />
              <span className="text-sm font-black text-[var(--fp-fg)]">{COMPARISON_GRAND_SUMMARY.outlets.newTotal} ชุด (H≥0.5)</span>
            </div>
            <p className="text-[10px] text-[var(--fp-muted)] truncate">
              ทำงาน 5 • เก็บของ 5 (A-702) • ครัว 4×3 ม.
            </p>
          </div>

          <div className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-sky-800 dark:text-sky-300">
              <ToggleLeft className="w-3 h-3" /> สวิตช์เปิด-ปิดไฟ
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold text-stone-400 line-through">22</span>
              <ArrowRight className="w-2.5 h-2.5 text-sky-600" />
              <span className="text-sm font-black text-[var(--fp-fg)]">{COMPARISON_GRAND_SUMMARY.switches.newTotalButtons} ปุ่ม (ทางเดียวทั้งหมด)</span>
            </div>
            <p className="text-[10px] text-[var(--fp-muted)] truncate">
              ตัดสวิตช์ 2 ทางออกทั้งหมด • 8 แผง S
            </p>
          </div>

          <div className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-purple-800 dark:text-purple-300">
              <Lightbulb className="w-3 h-3" /> โคมไฟแสงสว่าง
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold text-stone-400 line-through">43</span>
              <ArrowRight className="w-2.5 h-2.5 text-purple-600" />
              <span className="text-sm font-black text-[var(--fp-fg)]">44 โคม</span>
            </div>
            <p className="text-[10px] text-[var(--fp-muted)] truncate">
              โคมกลมโถง/ทำงาน • ตัด LED ตู้/หลังบ้าน
            </p>
          </div>

          <div className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-3 h-3" /> แอร์ &amp; กล่อง J. / ปั๊ม
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold text-stone-400 line-through">แอร์ 4</span>
              <ArrowRight className="w-2.5 h-2.5 text-emerald-600" />
              <span className="text-sm font-black text-[var(--fp-fg)]">แอร์ 3 + 2 LAN</span>
            </div>
            <p className="text-[10px] text-[var(--fp-muted)] truncate">
              J.1–J.4 + ปั๊ม P. + ดูดควัน H. (ไม่มี EV)
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 2D Electrical Map & Official A-701/A-702 Drawings Switcher */}
      <div className="bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-2 shadow-xs space-y-2">
        {/* Row 1: Sleek Toolbar matching House2DFloorPlan */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)]">
              <button
                type="button"
                onClick={() => setPlanView('new2d')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  planView === 'new2d'
                    ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] shadow-2xs'
                    : 'text-[var(--fp-muted)] hover:text-[var(--fp-fg)]'
                }`}
              >
                ⚡ ผัง 2D
              </button>
              <button
                type="button"
                onClick={() => setPlanView('officialSheets')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  planView === 'officialSheets'
                    ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] shadow-2xs'
                    : 'text-[var(--fp-muted)] hover:text-[var(--fp-fg)]'
                }`}
              >
                📐 แบบจริง A-701/702
              </button>
            </div>

            {planView === 'new2d' && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)]">
                <button
                  type="button"
                  onClick={() => setViewMode('house')}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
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
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                    viewMode === 'plot'
                      ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)] shadow-2xs'
                      : 'text-[var(--fp-muted)] hover:text-[var(--fp-fg)]'
                  }`}
                >
                  ทั้งที่ดิน
                </button>
              </div>
            )}
          </div>

          {planView === 'new2d' && (
            <div className="flex items-center gap-1.5 ml-auto">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setZoomPct((prev) => Math.max(80, prev - 20))}
                  className="w-7 h-7 rounded-lg border border-[var(--fp-border)] font-bold cursor-pointer flex items-center justify-center"
                  title="ย่อ"
                  aria-label="ย่อขนาดผังระบบไฟ"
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
                  aria-label="ขยายขนาดผังระบบไฟ"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportJpeg}
                disabled={isExporting}
                className="h-7 px-2.5 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shadow-xs disabled:opacity-50"
                title="บันทึกรูปผังระบบไฟความละเอียดสูง (JPEG)"
                aria-label="บันทึกผังระบบไฟเป็น JPEG"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? 'กำลังสร้าง...' : 'JPEG'}</span>
              </button>

              <button
                type="button"
                onClick={enterFullscreen}
                className="h-7 px-2.5 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shadow-xs"
                aria-label="เปิดผังระบบไฟเต็มจอ"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>เต็มจอ</span>
              </button>
            </div>
          )}
        </div>

        {/* Row 2: 4 Compact Unified Filter Pills */}
        {planView === 'new2d' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[var(--fp-card-border)] text-[11px]">
            {ELECTRICAL_LAYER_FILTERS.map((item) => {
              const active = showLayers[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleToggleLayer(item.key)}
                  aria-pressed={active}
                  className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)] border-amber-300 dark:border-amber-700'
                      : 'bg-transparent text-[var(--fp-muted)] border-[var(--fp-border)]'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {planView === 'new2d' ? (
          <div className="space-y-2">
            <dialog
              ref={fsDialogRef}
              className="fs-dialog"
              onClose={handleFsClose}
              aria-label="ผังระบบไฟฟ้าเต็มจอ"
            >
              <div
                className={
                  isFullscreen
                    ? 'w-full h-full flex flex-col blueprint-paper overflow-hidden'
                    : 'w-full'
                }
              >
                {isFullscreen && (
                  <div className="shrink-0 z-10 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                      <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--fp-sidebar)] border border-[var(--fp-border)]">
                        <button
                          type="button"
                          onClick={() => setViewMode('house')}
                          className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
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
                          className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                            viewMode === 'plot'
                              ? 'bg-[var(--fp-primary)] text-[var(--fp-primary-fg)]'
                              : 'text-[var(--fp-muted)]'
                          }`}
                        >
                          ทั้งที่ดิน
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => stepFsZoom(-0.5)}
                          className="w-7 h-7 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] font-bold cursor-pointer flex items-center justify-center"
                          aria-label="ซูมออก"
                        >
                          −
                        </button>
                        <span className="px-1.5 font-mono text-[11px] font-bold text-[var(--fp-fg)] tabular-nums">
                          {Math.round(fsScale * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => stepFsZoom(0.5)}
                          className="w-7 h-7 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] font-bold cursor-pointer flex items-center justify-center"
                          aria-label="ซูมเข้า"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={resetFsView}
                          className="w-7 h-7 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] cursor-pointer flex items-center justify-center"
                          title="รีเซ็ตมุมมอง"
                          aria-label="รีเซ็ตมุมมอง"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleExportJpeg}
                          disabled={isExporting}
                          className="h-7 px-2 rounded-lg border border-[var(--fp-border)] bg-[var(--fp-card)] text-[var(--fp-fg)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ml-1 disabled:opacity-50"
                          title="บันทึก JPEG ความละเอียดสูง"
                          aria-label="บันทึกผังระบบไฟเป็น JPEG"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isExporting ? '...' : 'JPEG'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={exitFullscreen}
                          className="h-7 px-2.5 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>ปิด</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 text-[11px]">
                      {ELECTRICAL_LAYER_FILTERS.map((item) => {
                        const active = showLayers[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handleToggleLayer(item.key)}
                            className={`px-2 py-0.5 rounded-full font-bold border cursor-pointer ${
                              active
                                ? 'bg-[var(--fp-secondary)] text-[var(--fp-secondary-fg)] border-amber-300 dark:border-amber-700'
                                : 'bg-transparent text-[var(--fp-muted)] border-[var(--fp-border)]'
                            }`}
                          >
                            {active ? '✓ ' : ''}
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div
                  ref={fsCanvasRef}
                  onPointerDown={handleFsPointerDown}
                  onPointerMove={handleFsPointerMove}
                  onPointerUp={handleFsPointerEnd}
                  onPointerCancel={handleFsPointerEnd}
                  onWheel={handleFsWheel}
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
                    <MirroredHouseSvgBase
                      svgRef={svgRef}
                      viewMode={viewMode}
                      theme="blueprint"
                      onClick={handleSvgBackgroundClick}
                      className={
                        isFullscreen
                          ? 'w-full h-full max-w-full max-h-full block select-none bg-[#FCFBF7]'
                          : 'w-full h-auto max-h-[620px] block select-none bg-[#FCFBF7]'
                      }
                    >
                      {/* 1. UNIFIED LIGHTING LAYER: Curved Wiring + Light Fixtures + Switches */}
                      {showLayers.lighting && (
                        <g>
                          {/* 1a. Switch-to-Light Curved Wiring Lines */}
                          <g pointerEvents="none">
                            {(NEW_ELECTRICAL_PLAN_POINTS.lightingCircuits || []).map((circuit) => {
                              const isActive = activeCircuitsSet?.has(circuit.id);
                              const strokeOpacity = activeCircuitsSet
                                ? isActive
                                  ? 0.95
                                  : 0.16
                                : 0.62;
                              return circuit.paths.map((pts, pIdx) => (
                                <path
                                  key={`${circuit.id}-p-${pIdx}`}
                                  d={buildCurvedChainPath(pts, circuit.bend ?? 0.14)}
                                  fill="none"
                                  stroke={circuit.color}
                                  strokeWidth={isActive ? '0.065' : '0.032'}
                                  strokeDasharray={circuit.twoWay ? '0.16 0.08' : 'none'}
                                  strokeLinecap="round"
                                  opacity={strokeOpacity}
                                />
                              ));
                            })}
                          </g>

                          {/* 1b. Compact Light Fixtures */}
                          <g>
                            {NEW_ELECTRICAL_PLAN_POINTS.lights.map((lt) => {
                              const isHighlighted = activeCircuitsSet?.has(lt.circuitId);
                              const itemOpacity = activeCircuitsSet ? (isHighlighted ? 1 : 0.32) : 1;
                              return (
                                <g
                                  key={lt.id}
                                  data-elec-item="true"
                                  opacity={itemOpacity}
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => selectLight(lt)}
                                >
                                  {isHighlighted && (
                                    <circle
                                      cx={lt.x}
                                      cy={lt.y}
                                      r="0.24"
                                      fill="none"
                                      stroke="#0284C7"
                                      strokeWidth="0.045"
                                    />
                                  )}
                                  {lt.kind === 'linear' ? (
                                    <rect
                                      x={lt.x - 0.39}
                                      y={lt.y - 0.065}
                                      width="0.78"
                                      height="0.13"
                                      rx="0.03"
                                      fill="#FDE047"
                                      stroke="#B45309"
                                      strokeWidth="0.03"
                                    />
                                  ) : lt.kind === 'ceilingRound' ? (
                                    <>
                                      <circle
                                        cx={lt.x}
                                        cy={lt.y}
                                        r="0.20"
                                        fill="#FEF9C3"
                                        stroke="#D97706"
                                        strokeWidth="0.045"
                                      />
                                      <circle
                                        cx={lt.x}
                                        cy={lt.y}
                                        r="0.11"
                                        fill="#FDE047"
                                        stroke="#B45309"
                                        strokeWidth="0.025"
                                      />
                                      <circle cx={lt.x} cy={lt.y} r="0.04" fill="#B45309" />
                                    </>
                                  ) : lt.kind === 'pendant' ? (
                                    <>
                                      <circle
                                        cx={lt.x}
                                        cy={lt.y}
                                        r="0.16"
                                        fill="#FEF08A"
                                        stroke="#D97706"
                                        strokeWidth="0.04"
                                      />
                                      <circle cx={lt.x} cy={lt.y} r="0.065" fill="#D97706" />
                                    </>
                                  ) : (
                                    <>
                                      <circle
                                        cx={lt.x}
                                        cy={lt.y}
                                        r={lt.kind === 'pillar' ? '0.13' : '0.12'}
                                        fill={lt.kind === 'pillar' ? '#FB923C' : '#FDE047'}
                                        stroke="#92400E"
                                        strokeWidth="0.03"
                                      />
                                      <line
                                        x1={lt.x - 0.16}
                                        y1={lt.y}
                                        x2={lt.x + 0.16}
                                        y2={lt.y}
                                        stroke="#92400E"
                                        strokeWidth="0.025"
                                      />
                                      <line
                                        x1={lt.x}
                                        y1={lt.y - 0.16}
                                        x2={lt.x}
                                        y2={lt.y + 0.16}
                                        stroke="#92400E"
                                        strokeWidth="0.025"
                                      />
                                    </>
                                  )}
                                  <circle cx={lt.x} cy={lt.y} r="0.24" fill="transparent" />
                                </g>
                              );
                            })}
                          </g>

                          {/* 1d. Compact Switch Badges */}
                          <g>
                            {NEW_ELECTRICAL_PLAN_POINTS.switches.map((sw) => {
                              const swActive =
                                activeCircuitsSet &&
                                (NEW_ELECTRICAL_PLAN_POINTS.lightingCircuits || []).some(
                                  (c) => c.switchIds.includes(sw.id) && activeCircuitsSet.has(c.id)
                                );
                              return (
                                <g
                                  key={sw.id}
                                  data-elec-item="true"
                                  transform={`translate(${sw.x}, ${sw.y})`}
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => selectSwitch(sw)}
                                >
                                  {swActive && (
                                    <circle
                                      cx="0"
                                      cy="0"
                                      r="0.25"
                                      fill="none"
                                      stroke="#F59E0B"
                                      strokeWidth="0.045"
                                    />
                                  )}
                                  <circle
                                    cx="0"
                                    cy="0"
                                    r="0.18"
                                    fill="#0284C7"
                                    stroke="#FFFFFF"
                                    strokeWidth="0.035"
                                  />
                                  <text
                                    x="0"
                                    y="0.038"
                                    fontSize="0.10"
                                    fill="#FFFFFF"
                                    textAnchor="middle"
                                    fontWeight="700"
                                  >
                                    {sw.code}
                                  </text>
                                  <circle cx="0" cy="0" r="0.28" fill="transparent" />
                                </g>
                              );
                            })}
                          </g>
                        </g>
                      )}

                      {/* 2. Heavy Loads (MDB, Aircons, WH, J.1-J.4, H., Pump) */}
                      {showLayers.heavy && (
                        <g>
                          {NEW_ELECTRICAL_PLAN_POINTS.heavyLoads.map((hl) => {
                            const w = hl.id.length <= 3 ? 0.50 : 0.72;
                            return (
                              <g
                                key={hl.id}
                                data-elec-item="true"
                                transform={`translate(${hl.x}, ${hl.y})`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                  setActiveCircuitIds(null);
                                  setLanSelected(false);
                                  setSelectedPoint({
                                    badge: hl.id,
                                    title: hl.label,
                                    desc: 'อุปกรณ์ไฟฟ้ากำลัง / กล่องพักสาย Junction / จุดเมนแยกเบรกเกอร์'
                                  });
                                }}
                              >
                                <rect
                                  x={-w / 2}
                                  y="-0.11"
                                  width={w}
                                  height="0.22"
                                  rx="0.055"
                                  fill={hl.color}
                                  stroke="#FFFFFF"
                                  strokeWidth="0.028"
                                />
                                <text
                                  x="0"
                                  y="0.038"
                                  fontSize="0.11"
                                  fill="#FFFFFF"
                                  textAnchor="middle"
                                  fontWeight="700"
                                >
                                  {hl.id}
                                </text>
                                <rect
                                  x={-(w + 0.16) / 2}
                                  y="-0.18"
                                  width={w + 0.16}
                                  height="0.36"
                                  fill="transparent"
                                />
                              </g>
                            );
                          })}
                        </g>
                      )}

                      {/* 2.5 LAN CAT6 Routing & Modem / Mesh Wall Jacks */}
                      {showLayers.lan && (
                        <g>
                          <g pointerEvents="none">
                            {(NEW_ELECTRICAL_PLAN_POINTS.lanRoutes || []).map((route) => (
                              <path
                                key={route.id}
                                d={buildCurvedChainPath(route.points, route.bend ?? 0.12)}
                                fill="none"
                                stroke={route.color}
                                strokeWidth={lanSelected ? '0.068' : '0.038'}
                                strokeDasharray="0.16 0.08"
                                strokeLinecap="round"
                                opacity={lanSelected ? 0.96 : 0.72}
                              />
                            ))}
                          </g>
                          {(NEW_ELECTRICAL_PLAN_POINTS.lanPoints || []).map((lp) => {
                            const w = lp.mapTag.length >= 6 ? 0.56 : 0.50;
                            const h = 0.21;
                            return (
                              <g
                                key={lp.id}
                                data-elec-item="true"
                                transform={`translate(${lp.x}, ${lp.y})`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => selectLan(lp)}
                              >
                                <rect
                                  x={-w / 2}
                                  y={-h / 2}
                                  width={w}
                                  height={h}
                                  rx="0.05"
                                  fill="#4F46E5"
                                  stroke="#FFFFFF"
                                  strokeWidth="0.028"
                                />
                                <text
                                  x="0"
                                  y="0.038"
                                  fontSize="0.10"
                                  fill="#FFFFFF"
                                  textAnchor="middle"
                                  fontWeight="700"
                                >
                                  {lp.mapTag}
                                </text>
                                <rect
                                  x={-(w + 0.16) / 2}
                                  y={-(h + 0.16) / 2}
                                  width={w + 0.16}
                                  height={h + 0.16}
                                  fill="transparent"
                                />
                              </g>
                            );
                          })}
                        </g>
                      )}

                      {/* 3. 220V Outlets (Compact Pills with Mounting Height H=...) */}
                      {showLayers.outlets && (
                        <g>
                          {NEW_ELECTRICAL_PLAN_POINTS.outlets.map((ot) => {
                            const fill =
                              ot.kind === 'cctv'
                                ? '#6D28D9'
                                : ot.kind === 'wp'
                                ? '#047857'
                                : '#C2410C';
                            const tag = ot.mapTag || ot.height || 'H=0.5';
                            const w = tag.length >= 6 ? 0.56 : 0.48;
                            const h = 0.21;
                            return (
                              <g
                                key={ot.id}
                                data-elec-item="true"
                                transform={`translate(${ot.x}, ${ot.y})`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                  setActiveCircuitIds(null);
                                  setLanSelected(false);
                                  setSelectedPoint({
                                    badge: `${ot.id} • ${ot.height}`,
                                    title: `${ot.room}: ${ot.label}`,
                                    desc:
                                      ot.kind === 'cctv'
                                        ? `ปลั๊กไฟเลี้ยงกล้องวงจรปิด (${ot.height} ม. ใต้ฝ้า/ชายคา แยกเบรกเกอร์ CCTV ที่ตู้ MDB)`
                                        : ot.kind === 'wp'
                                        ? `ปลั๊กกราวด์คู่กันน้ำ WP. ความสูง ${ot.height} ม. จากพื้น`
                                        : `ปลั๊กกราวด์คู่ภายใน ความสูง ${ot.height} ม. จากพื้น (≥ 50 ซม. ทั้งบ้าน)`
                                  });
                                }}
                              >
                                <rect
                                  x={-w / 2}
                                  y={-h / 2}
                                  width={w}
                                  height={h}
                                  rx="0.05"
                                  fill={fill}
                                  stroke="#FFFFFF"
                                  strokeWidth="0.028"
                                />
                                <text
                                  x="0"
                                  y="0.038"
                                  fontSize="0.105"
                                  fill="#FFFFFF"
                                  textAnchor="middle"
                                  fontWeight="700"
                                >
                                  {tag}
                                </text>
                                <rect
                                  x={-(w + 0.16) / 2}
                                  y={-(h + 0.16) / 2}
                                  width={w + 0.16}
                                  height={h + 0.16}
                                  fill="transparent"
                                />
                              </g>
                            );
                          })}
                        </g>
                      )}
                    </MirroredHouseSvgBase>
                  </div>
                </div>

                {isFullscreen && (
                  <div className="shrink-0 z-10 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] text-xs">
                    {selectedPoint ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-stone-950 font-black text-[11px] shrink-0">
                            {selectedPoint.badge}
                          </span>
                          <span className="font-bold text-stone-800 dark:text-stone-100 truncate">
                            {selectedPoint.title} — {selectedPoint.desc}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPoint(null);
                            setActiveCircuitIds(null);
                            setLanSelected(false);
                          }}
                          className="text-[11px] text-stone-500 hover:underline shrink-0 cursor-pointer"
                        >
                          ปิด
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">
                        แตะปลั๊ก (H=0.5/1.1/1.2) • สวิตช์ (วงจรส่องสว่างจะไฮไลต์อัตโนมัติ) • หรือหลอดไฟเพื่อดูเส้นโยงสาย
                      </span>
                    )}
                  </div>
                )}
              </div>
            </dialog>

            {/* Selected Marker Callout or Compact Legend */}
            {selectedPoint ? (
              <div className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-amber-300 dark:border-amber-800 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-stone-950 font-black text-[10px] shrink-0">
                    {selectedPoint.badge}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--fp-fg)] truncate">{selectedPoint.title}</div>
                    <div className="text-[11px] text-[var(--fp-muted)]">{selectedPoint.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPoint(null);
                    setActiveCircuitIds(null);
                    setLanSelected(false);
                  }}
                  className="text-[11px] text-[var(--fp-muted)] hover:underline px-2 shrink-0 cursor-pointer"
                >
                  ปิด
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--fp-muted)] px-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2 rounded-xs bg-[#C2410C] inline-block" /> ปลั๊กในบ้าน (H=0.5/1.1/1.2)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2 rounded-xs bg-[#047857] inline-block" /> ปลั๊กกันน้ำ (WP)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2 rounded-xs bg-[#6D28D9] inline-block" /> ปลั๊กกล้อง (H=2.7–2.8)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2 rounded-xs bg-[#4F46E5] inline-block" /> ช่อง LAN / Modem + สาย CAT6
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] inline-block" /> สวิตช์ + เส้นโยงวงจร
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FDE047] border border-amber-800 inline-block" /> ดาวน์ไลท์ / โคมกลมกลางเพดาน
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2 rounded-xs bg-[#78716C] inline-block" /> กล่อง J.1–J.4 / P. / H.
                  </span>
                </div>
                <span>แตะสวิตช์/หลอดไฟเพื่อไฮไลต์เส้นโยงวงจร</span>
              </div>
            )}

            {/* Collapsible Junction Boxes, Pump & Hood Details */}
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/60 dark:bg-amber-950/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsJunctionOpen((prev) => !prev)}
                aria-expanded={isJunctionOpen}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs font-bold text-amber-950 dark:text-amber-200 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    รายละเอียดกล่อง Junction (J.1–J.4), ปั๊มน้ำ (P.) &amp; ดูดควัน (H.) ({JUNCTION_AND_PUMP_SPECS.length} จุด)
                  </span>
                </span>
                {isJunctionOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {isJunctionOpen && (
                <div className="px-3 pb-2.5 pt-1 space-y-1.5 border-t border-amber-200/70 dark:border-amber-900/50">
                  {JUNCTION_AND_PUMP_SPECS.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-border)] text-xs space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-stone-950">
                          {item.id}
                        </span>
                        <span className="font-bold text-[var(--fp-fg)]">{item.name}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-[var(--fp-muted)]">
                          {item.height}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--fp-muted)]">
                        <strong className="text-[var(--fp-fg)]">ตำแหน่ง: </strong>
                        {item.oldLoc} ➔ {item.newLoc}
                      </p>
                      <p className="text-[11px] text-sky-800 dark:text-sky-300">
                        <strong>สเปกสาย/ท่อ: </strong>
                        {item.wireSpec}
                      </p>
                      <p className="text-[11px] text-[var(--fp-muted)] leading-relaxed">{item.purpose}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsible Daily-Flow Electrical Plan (07:00-23:00) */}
            <div className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsFlowOpen((prev) => !prev)}
                aria-expanded={isFlowOpen}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs font-bold text-sky-900 dark:text-sky-200 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>
                    แผนระบบไฟตามเส้นทางชีวิตประจำวัน (07.00–23.00 น. • สวิตช์ทางเดียวทั้งหมด)
                  </span>
                </span>
                {isFlowOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {isFlowOpen && (
                <div className="px-3 pb-2.5 pt-1 space-y-1.5 border-t border-sky-200/70 dark:border-sky-900/50">
                  {DAILY_FLOW_ELECTRICAL_PLAN.map((flow) => (
                    <div
                      key={flow.id}
                      className="p-2 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-border)] text-xs space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300">
                          {flow.time}
                        </span>
                        <span className="font-bold text-[var(--fp-fg)]">{flow.activity}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                        เส้นทาง: {flow.route}
                      </p>
                      <p className="text-[11px] text-[var(--fp-muted)] leading-relaxed">
                        {flow.electricalSetup}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsible Architectural Conflict Audit */}
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsAuditOpen((prev) => !prev)}
                aria-expanded={isAuditOpen}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs font-bold text-rose-900 dark:text-rose-200 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    จุดตรวจสอบตำแหน่งไฟที่ชนแบบปัจจุบัน ({ELECTRICAL_CONFLICT_ALERTS.length} จุด — ปรับตำแหน่งบนผังแล้ว)
                  </span>
                </span>
                {isAuditOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {isAuditOpen && (
                <div className="px-3 pb-2.5 pt-1 space-y-1.5 border-t border-rose-200/70 dark:border-rose-900/50">
                  {ELECTRICAL_CONFLICT_ALERTS.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-border)] text-xs space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.severity === 'critical'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          }`}
                        >
                          {item.severity === 'critical' ? 'ชนแบบ/ต้องย้าย' : 'ข้อควรระวังหน้างาน'}
                        </span>
                        <span className="text-[11px] font-bold text-[var(--fp-muted)]">
                          {item.room}
                        </span>
                      </div>
                      <div className="font-bold text-[var(--fp-fg)]">{item.title}</div>
                      <p className="text-[11px] text-[var(--fp-muted)] leading-relaxed">
                        <strong className="text-rose-700 dark:text-rose-400">ปัญหา: </strong>
                        {item.issue}
                      </p>
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>แนวทางแก้ไขบนผัง: </strong>
                        {item.solution}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
                desc: 'แสดงปลั๊กกราวด์คู่ 22 ชุด, ปลั๊กกันน้ำ WP. 6 ชุด, TV 4 จุด, Internet (N) 1, แอร์ 4 เครื่อง, WH. 2 จุด และตู้ MDB'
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
      <div className="bg-[var(--fp-card)] border border-[var(--fp-border)] rounded-2xl p-2.5 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--fp-card-border)] pb-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h4 className="text-xs sm:text-sm font-black text-[var(--fp-fg)]">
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
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-xl bg-[var(--fp-sidebar)] border border-amber-200 dark:border-amber-900/70 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-[var(--fp-fg)] leading-relaxed">
                <strong>ข้อสังเกตสำคัญก่อนส่งช่างไฟฟ้า:</strong> แจ้งช่างให้ <strong>Mirror (กลับซ้าย-ขวา)</strong> ผังไฟทั้งหลังจากแบบขออนุญาตเดิม แล้วติดตั้ง<strong>ปลั๊กกราวด์คู่ทั่วไปทุกจุดสูง H=0.50 ม. จากพื้นขึ้นไป</strong> ใช้<strong>สวิตช์ทางเดียว (S) ทั้งบ้าน ไม่มีสวิตช์ 2 ทาง</strong> และปรับจุดกล้อง + Mesh Wi-Fi 6 ตามตารางด้านล่าง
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
                      <div>เดิม {COMPARISON_GRAND_SUMMARY.outlets.oldTotal} ชุด ➔ ใหม่ {COMPARISON_GRAND_SUMMARY.outlets.newTotal} ชุด</div>
                      <div className="text-[10px] font-normal text-amber-800 dark:text-amber-300 mt-0.5">
                        {COMPARISON_GRAND_SUMMARY.outlets.diffText}
                      </div>
                    </td>
                    <td className="p-3">
                      <div>เดิม 22 ปุ่ม ➔ ใหม่ {COMPARISON_GRAND_SUMMARY.switches.newTotalButtons} ปุ่ม</div>
                      <div className="text-[10px] font-normal text-sky-800 dark:text-sky-300 mt-0.5">
                        {COMPARISON_GRAND_SUMMARY.switches.diffText}
                      </div>
                    </td>
                    <td className="p-3">
                      <div>เดิม 43 โคม ➔ ใหม่ 44 โคม</div>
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
            {/* New-House Standard Heights Strip (H >= 0.5m) */}
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                มาตรฐานความสูงติดตั้งจริงของบ้านใหม่ (ปรับปลั๊กทั่วไปเป็น H≥0.50 ม. จากพื้น)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                {NEW_HOUSE_ELECTRICAL_HEIGHTS.map((h, i) => (
                  <div
                    key={`nh-${i}`}
                    className="p-2 rounded-xl bg-[var(--fp-sidebar)] border border-amber-200 dark:border-amber-900/70"
                  >
                    <div className="text-[var(--fp-muted)] text-[10px]">{h.label}</div>
                    <div className="font-black text-[var(--fp-fg)] mt-0.5">{h.height}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Standard Mounting Heights Box from A-704 */}
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[var(--fp-muted)]">
                อ้างอิงระดับติดตั้งตามแบบขออนุญาตเดิม (แผ่น A-704)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                {OFFICIAL_ELECTRICAL_META.standardHeights.map((h, i) => (
                  <div
                    key={i}
                    className="p-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-[var(--fp-border)]"
                  >
                    <div className="text-[var(--fp-muted)] text-[10px]">{h.label}</div>
                    <div className="font-black text-[var(--fp-fg)] mt-0.5">{h.height}</div>
                  </div>
                ))}
              </div>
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
                      ปลั๊ก 220V รวม 28 ชุด (ในบ้าน 22 + กันน้ำ WP. 6) + ปลั๊ก TV 4 + Internet (N) 1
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
