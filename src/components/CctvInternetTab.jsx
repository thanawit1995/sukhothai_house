import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Wifi,
  Video,
  Plus,
  Trash2,
  RotateCcw,
  UserPlus,
  Eye,
  Play,
  Pause,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Download
} from 'lucide-react';
import MirroredHouseSvgBase from './MirroredHouseSvgBase';
import { exportSvgToJpeg } from '../utils/exportSvgToJpeg';
const House3DScene = lazy(() => import('./House3DScene'));
import {
  MODEL_SPECS,
  HUB_CORE_POS,
  RECOMMENDED_MESH,
  RECOMMENDED_CAMERAS,
  DEFAULT_PEOPLE,
  CCTV_EQUIPMENT_LIST,
  ISP_PACKAGES,
  normalizeAngle,
  computeOccludedFOVPoints,
  isPersonDetectedByCam,
  getDetectingCameras,
  calculateCameraWifi
} from '../data/housePlanData';

const STORAGE_CAM_KEY = 'home_cctv_cameras_v3';
const STORAGE_MESH_KEY = 'home_cctv_mesh_v1';

export default function CctvInternetTab({ isWide = false, isActive = true }) {
  const [cameras, setCameras] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CAM_KEY);
      return saved ? JSON.parse(saved) : RECOMMENDED_CAMERAS;
    } catch {
      return RECOMMENDED_CAMERAS;
    }
  });

  const [meshNodes, setMeshNodes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESH_KEY);
      return saved ? JSON.parse(saved) : RECOMMENDED_MESH;
    } catch {
      return RECOMMENDED_MESH;
    }
  });

  const [people, setPeople] = useState(() =>
    DEFAULT_PEOPLE.map((p) => ({ ...p, p1: { ...p.p1 }, p2: { ...p.p2 } }))
  );
  const [selectedCamId, setSelectedCamId] = useState('C1');
  const [canvasMode, setCanvasMode] = useState('2d'); // '2d' | 'split' | '3d'
  const [povMode, setPovMode] = useState(false);
  const [simActive, setSimActive] = useState(true);
  const [placePersonMode, setPlacePersonMode] = useState(false);
  const [cursorCoords, setCursorCoords] = useState({ x: 0, y: 0 });
  const [sideListTab, setSideListTab] = useState('people'); // 'people' | 'wifi'
  const [summaryTab, setSummaryTab] = useState('equip'); // 'equip' | 'spec' | 'isp'
  const [isExporting, setIsExporting] = useState(false);

  const handleExportJpeg = async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      await exportSvgToJpeg(svgRef.current, {
        filename: `cctv-network-plan-2d-${today}.jpg`,
        backgroundColor: '#F8F6F1',
        title: 'ผังระบบกล้อง CCTV (Tapo 5 จุด) & อินเทอร์เน็ต Mesh Wi-Fi 6'
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Visibility layers
  const [layers, setLayers] = useState({
    fov: true,
    mesh: true,
    conduits: true,
    power: true,
    people: true,
    roof3d: true
  });

  const svgRef = useRef(null);
  const dragRef = useRef(null); // { type: 'cam' | 'angle' | 'mesh' | 'person', id: string }
  const camPersistKeyRef = useRef('');

  // Persist camera & mesh layout edits (debounced; ignores transient panSweep angle ticks)
  useEffect(() => {
    const signature = JSON.stringify(
      cameras.map((c) => {
        const spec = MODEL_SPECS[c.model];
        const isSweeping = Boolean(c.panSweep && spec?.canPan);
        if (!isSweeping) return c;
        if (c.model === 'C545D') {
          return { ...c, ptzAngle: c.basePtzAngle ?? 320 };
        }
        return { ...c, angle: c.baseAngle ?? c.angle };
      })
    );
    if (signature === camPersistKeyRef.current) return undefined;
    camPersistKeyRef.current = signature;

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_CAM_KEY, signature);
      } catch {
        // ignore storage quota errors
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [cameras]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_MESH_KEY, JSON.stringify(meshNodes));
      } catch {
        // ignore storage quota errors
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [meshNodes]);

  // Animation loop for patrol people & pan-sweep cameras (throttled ~15 FPS, paused when hidden/inactive)
  useEffect(() => {
    if (!simActive || !isActive) return undefined;
    let rafId = null;
    let lastTime = performance.now();
    let lastTick = performance.now();

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const step = (now) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      if (now - lastTick < 66) {
        rafId = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      lastTick = now;

      setPeople((prev) =>
        prev.map((p) => {
          if (p.mode !== 'patrol' || (dragRef.current && dragRef.current.id === p.id)) return p;
          const nextT = p.t + p.speed * dt;
          const wave = 0.5 - 0.5 * Math.cos(nextT * Math.PI);
          return {
            ...p,
            t: nextT,
            x: p.p1.x + (p.p2.x - p.p1.x) * wave,
            y: p.p1.y + (p.p2.y - p.p1.y) * wave
          };
        })
      );

      setCameras((prev) => {
        const hasSweeping = prev.some(
          (c) => c.panSweep && MODEL_SPECS[c.model]?.canPan && (!dragRef.current || dragRef.current.id !== c.id)
        );
        if (!hasSweeping) return prev;
        return prev.map((c) => {
          const spec = MODEL_SPECS[c.model];
          if (c.panSweep && spec?.canPan && (!dragRef.current || dragRef.current.id !== c.id)) {
            if (c.model === 'C545D') {
              const basePtz = c.basePtzAngle ?? 320;
              return {
                ...c,
                ptzAngle: normalizeAngle(basePtz + Math.sin(now * 0.0009) * 55)
              };
            }
            return {
              ...c,
              angle: normalizeAngle(c.baseAngle + Math.sin(now * 0.0009) * 55)
            };
          }
          return c;
        });
      });

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (rafId === null && !document.hidden) {
        lastTime = performance.now();
        lastTick = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopLoop();
    };
  }, [simActive, isActive]);

  const clientToSvg = (evt) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const tr = pt.matrixTransform(ctm.inverse());
    return {
      x: Math.max(-0.5, Math.min(26.5, tr.x)),
      y: Math.max(-3.2, Math.min(14.8, tr.y))
    };
  };

  const startDrag = (evt, type, id) => {
    evt.stopPropagation();
    evt.currentTarget.setPointerCapture?.(evt.pointerId);
    dragRef.current = { type, id };
    if (type === 'cam' || type === 'angle' || type === 'ptzAngle') {
      setSelectedCamId(id);
    }
  };

  const handleSvgPointerMove = (evt) => {
    const pos = clientToSvg(evt);
    setCursorCoords(pos);
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.type === 'cam') {
      setCameras((prev) =>
        prev.map((c) =>
          c.id === drag.id ? { ...c, x: Number(pos.x.toFixed(2)), y: Number(pos.y.toFixed(2)) } : c
        )
      );
    } else if (drag.type === 'angle') {
      setCameras((prev) =>
        prev.map((c) => {
          if (c.id !== drag.id) return c;
          const deg = Math.round(normalizeAngle((Math.atan2(pos.y - c.y, pos.x - c.x) * 180) / Math.PI));
          return { ...c, angle: deg, baseAngle: deg };
        })
      );
    } else if (drag.type === 'ptzAngle') {
      setCameras((prev) =>
        prev.map((c) => {
          if (c.id !== drag.id) return c;
          const deg = Math.round(normalizeAngle((Math.atan2(pos.y - c.y, pos.x - c.x) * 180) / Math.PI));
          return { ...c, ptzAngle: deg, basePtzAngle: deg };
        })
      );
    } else if (drag.type === 'mesh') {
      setMeshNodes((prev) =>
        prev.map((m) =>
          m.id === drag.id ? { ...m, x: Number(pos.x.toFixed(2)), y: Number(pos.y.toFixed(2)) } : m
        )
      );
    } else if (drag.type === 'person') {
      setPeople((prev) =>
        prev.map((p) =>
          p.id === drag.id ? { ...p, mode: 'manual', x: Number(pos.x.toFixed(2)), y: Number(pos.y.toFixed(2)) } : p
        )
      );
    }
  };

  const handleSvgPointerUp = () => {
    dragRef.current = null;
  };

  const handleSvgClick = (evt) => {
    if (!placePersonMode || dragRef.current) return;
    const pos = clientToSvg(evt);
    const customIdx = people.filter((p) => p.id.startsWith('T')).length + 1;
    setPeople((prev) => [
      ...prev,
      {
        id: 'T' + Date.now().toString().slice(-3),
        name: `จุดทดสอบ #${customIdx} (${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
        mode: 'manual',
        x: Number(pos.x.toFixed(2)),
        y: Number(pos.y.toFixed(2))
      }
    ]);
  };

  const selectedCam = cameras.find((c) => c.id === selectedCamId) || cameras[0];
  const selectedSpec = MODEL_SPECS[selectedCam?.model] || MODEL_SPECS.C320WS;
  const selectedWifi = selectedCam ? calculateCameraWifi(selectedCam, meshNodes) : null;

  const count247 = cameras
    .filter((c) => c.recMode === '24/7')
    .reduce((sum, c) => sum + (MODEL_SPECS[c.model]?.h500Channels || 1), 0);
  const countMotion = cameras
    .filter((c) => c.recMode !== '24/7')
    .reduce((sum, c) => sum + (MODEL_SPECS[c.model]?.h500Channels || 1), 0);
  const wireLen = (
    Math.abs(meshNodes[1].x - meshNodes[0].x) +
    Math.abs(meshNodes[1].y - meshNodes[0].y) +
    4.5
  ).toFixed(1);

  const detectedPeopleCount = people.filter((p) => getDetectingCameras(p, cameras).length > 0).length;
  const hasCustomPeople = people.some((p) => p.id.startsWith('T') || p.mode === 'manual');

  const updateSelectedCam = (updates) => {
    setCameras((prev) =>
      prev.map((c) => (c.id === selectedCam.id ? { ...c, ...updates } : c))
    );
  };

  const handleAddCamera = () => {
    const nextNum = cameras.length + 1;
    const newCam = {
      id: 'C' + nextNum,
      name: `C${nextNum}: กล้องเพิ่มเติม`,
      model: 'C320WS',
      x: 11.5,
      y: 3.5,
      angle: 90,
      baseAngle: 90,
      range: 12.0,
      recMode: 'motion',
      panSweep: false
    };
    setCameras((prev) => [...prev, newCam]);
    setSelectedCamId(newCam.id);
  };

  const handleDeleteCamera = () => {
    if (cameras.length <= 1) return;
    const remaining = cameras.filter((c) => c.id !== selectedCam.id);
    setCameras(remaining);
    setSelectedCamId(remaining[0].id);
  };

  const handleResetAll = () => {
    setCameras(RECOMMENDED_CAMERAS);
    setMeshNodes(RECOMMENDED_MESH);
    setPeople(DEFAULT_PEOPLE.map((p) => ({ ...p, p1: { ...p.p1 }, p2: { ...p.p2 } })));
    setSelectedCamId('C1');
    setPovMode(false);
    setPlacePersonMode(false);
  };

  const r1 = meshNodes[0];
  const m1 = meshNodes[1];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Banner & View Switcher */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-3.5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#8B6F4E] to-[#6E563B] text-white flex items-center justify-center shadow-xs shrink-0">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100">
                  Tapo Wi-Fi CCTV & Mesh Wi-Fi 6 Planner
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 font-bold">
                  Wired Backhaul 1 Gbps
                </span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Router หลักห้องทำงาน + Mesh ห้องนอนใหญ่ (สาย LAN CAT6) • กล้อง {cameras.length} ตัว ({cameras.reduce((s, c) => s + (MODEL_SPECS[c.model]?.h500Channels || 1), 0)} สตรีม) เข้า H500
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* 2D / Split / 3D Switcher */}
            <div className="bg-stone-100 dark:bg-stone-800 p-1 rounded-2xl flex items-center gap-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setCanvasMode('2d');
                  setPovMode(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl transition-all ${
                  canvasMode === '2d'
                    ? 'bg-[#8B6F4E] text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                }`}
              >
                ผัง 2D
              </button>
              {isWide && (
                <button
                  type="button"
                  onClick={() => setCanvasMode('split')}
                  className={`px-2.5 py-1.5 rounded-xl transition-all ${
                    canvasMode === 'split'
                      ? 'bg-[#8B6F4E] text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                >
                  2D + 3D
                </button>
              )}
              <button
                type="button"
                onClick={() => setCanvasMode('3d')}
                className={`px-2.5 py-1.5 rounded-xl transition-all ${
                  canvasMode === '3d'
                    ? 'bg-[#8B6F4E] text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                }`}
              >
                โมเดล 3D
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSimActive(!simActive)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all ${
                simActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
              }`}
            >
              {simActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{simActive ? 'คนเดิน: เปิด' : 'คนเดิน: หยุด'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center gap-1"
              title="รีเซ็ตผังทั้งหมดกลับค่าแนะนำ"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>รีเซ็ต</span>
            </button>
          </div>
        </div>

        {/* Action & Layer Checkboxes */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handleAddCamera}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#8B6F4E] text-white hover:bg-[#735A3E] flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มกล้อง</span>
            </button>
            <button
              type="button"
              onClick={() => setPlacePersonMode(!placePersonMode)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all ${
                placePersonMode
                  ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                  : 'bg-amber-50 dark:bg-stone-800 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-stone-700'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{placePersonMode ? 'แตะผังเพื่อวางคน...' : 'วางคนทดสอบจุดอับ'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-[11px] font-medium text-stone-600 dark:text-stone-300 flex-wrap">
            {[
              { key: 'fov', label: 'กรวยกล้อง' },
              { key: 'mesh', label: 'คลื่น Wi-Fi' },
              { key: 'conduits', label: 'ท่อ LAN/Fiber' },
              { key: 'power', label: 'ปลั๊ก 220V' },
              { key: 'people', label: 'คนจำลอง' },
              { key: 'roof3d', label: 'หลังคา 3D' }
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={layers[item.key]}
                  onChange={(e) => setLayers((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                  className="rounded accent-[#8B6F4E]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Grid (Responsive: 1 col on mobile/narrow, 12 cols on wide Desktop) */}
      <div className={isWide ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start' : 'space-y-4'}>
        {/* Left/Center Canvas Area */}
        <div className={isWide ? 'lg:col-span-8 space-y-3' : 'space-y-3'}>
          <div className={canvasMode === 'split' ? 'grid grid-cols-1 xl:grid-cols-2 gap-3' : 'space-y-3'}>
            {/* 2D Interactive SVG Map */}
            {(canvasMode === '2d' || canvasMode === 'split') && (
              <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs overflow-hidden">
                <div className="px-3.5 py-2 border-b border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-stone-700 dark:text-stone-200">
                    🎯 ลากย้ายกล้อง • ลากจุดขาวหมุนมุม • ลาก Router/Mesh ได้ทันที
                  </span>
                  <div className="flex items-center gap-2 ml-auto">
                    <span className="font-mono text-stone-400">
                      X: {cursorCoords.x.toFixed(2)} ม., Y: {cursorCoords.y.toFixed(2)} ม.
                    </span>
                    <button
                      type="button"
                      onClick={handleExportJpeg}
                      disabled={isExporting}
                      className="px-2 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title="บันทึกรูปผัง CCTV & Mesh Wi-Fi ความละเอียดสูง (JPEG)"
                      aria-label="บันทึกผัง CCTV เป็น JPEG"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExporting ? 'กำลังสร้าง...' : 'JPEG'}</span>
                    </button>
                  </div>
                </div>

                {placePersonMode && (
                  <div className="bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-3.5 py-1.5 text-xs font-bold flex items-center justify-between">
                    <span>👆 แตะตรงไหนก็ได้บนผัง 2D เพื่อวางคนเช็กมุมอับสายตากล้อง</span>
                    <button
                      type="button"
                      onClick={() => setPlacePersonMode(false)}
                      className="underline ml-2"
                    >
                      เสร็จสิ้น
                    </button>
                  </div>
                )}

                <div className="p-2 bg-[#EFECE6] dark:bg-stone-950">
                  <MirroredHouseSvgBase
                    svgRef={svgRef}
                    onPointerMove={handleSvgPointerMove}
                    onPointerUp={handleSvgPointerUp}
                    onClick={handleSvgClick}
                    underWallsOverlay={(meshGradId) =>
                      layers.mesh ? (
                        <g pointerEvents="none">
                          {meshNodes.map((node) => {
                            const strokeCol = node.role === 'main' ? '#4F46E5' : '#8B5CF6';
                            return (
                              <g key={`cov-${node.id}`}>
                                <circle cx={node.x} cy={node.y} r="11.5" fill={`url(#${meshGradId})`} />
                                <circle
                                  cx={node.x}
                                  cy={node.y}
                                  r="6.5"
                                  fill="none"
                                  stroke={strokeCol}
                                  strokeWidth="0.045"
                                  strokeDasharray="0.22 0.18"
                                  opacity="0.55"
                                />
                                <circle
                                  cx={node.x}
                                  cy={node.y}
                                  r="11.0"
                                  fill="none"
                                  stroke={strokeCol}
                                  strokeWidth="0.035"
                                  strokeDasharray="0.3 0.25"
                                  opacity="0.32"
                                />
                              </g>
                            );
                          })}
                        </g>
                      ) : null
                    }
                  >
                    {/* Wall-Occluded Camera FOV Polygons */}
                    {layers.fov && (
                      <g pointerEvents="none">
                        {cameras.map((cam) => {
                          const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
                          const isSel = cam.id === selectedCam?.id;
                          const hitPts = computeOccludedFOVPoints(cam, cam.angle, spec.fov);
                          const polyPoints =
                            `${cam.x.toFixed(2)},${cam.y.toFixed(2)} ` +
                            hitPts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
                          const ptzPts =
                            cam.model === 'C545D' && spec.ptzFov
                              ? computeOccludedFOVPoints(cam, cam.ptzAngle ?? 320, spec.ptzFov)
                              : null;
                          const ptzPoly = ptzPts
                            ? `${cam.x.toFixed(2)},${cam.y.toFixed(2)} ` +
                              ptzPts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
                            : null;
                          return (
                            <g key={`fov-${cam.id}`}>
                              <polygon
                                points={polyPoints}
                                fill={spec.color}
                                fillOpacity={isSel ? 0.3 : 0.16}
                                stroke={spec.color}
                                strokeWidth={isSel ? 0.06 : 0.03}
                                strokeOpacity="0.68"
                                strokeLinejoin="round"
                              />
                              {ptzPoly && (
                                <polygon
                                  points={ptzPoly}
                                  fill="#A855F7"
                                  fillOpacity={isSel ? 0.28 : 0.15}
                                  stroke="#9333EA"
                                  strokeWidth={isSel ? 0.055 : 0.03}
                                  strokeDasharray="0.18 0.09"
                                  strokeLinejoin="round"
                                />
                              )}
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* Concealed CAT6 LAN & Fiber Conduits */}
                    {layers.conduits && (
                      <g pointerEvents="none">
                        <polyline
                          points={`0.0,1.8 1.55,1.8 1.55,3.85 ${HUB_CORE_POS.x},${HUB_CORE_POS.y}`}
                          fill="none"
                          stroke="#0EA5E9"
                          strokeWidth="0.075"
                          strokeDasharray="0.22 0.12"
                        />
                        <rect x="0.15" y="1.35" width="2.45" height="0.34" rx="0.08" fill="#0369A1" opacity="0.92" />
                        <text x="1.37" y="1.58" fontSize="0.19" fill="#FFFFFF" textAnchor="middle" fontWeight="600">
                          ท่อ Fiber 1&quot; เข้าบ้าน
                        </text>

                        <line
                          x1={HUB_CORE_POS.x}
                          y1={HUB_CORE_POS.y}
                          x2={r1.x}
                          y2={r1.y}
                          stroke="#1E293B"
                          strokeWidth="0.08"
                        />

                        <polyline
                          points={`${r1.x},${r1.y} 6.2,4.15 6.2,7.55 12.15,7.55 ${m1.x},${m1.y}`}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="0.085"
                          strokeDasharray="0.32 0.14"
                        />
                        <g transform="translate(9.1, 7.22)">
                          <rect x="-2.15" y="-0.2" width="4.3" height="0.36" rx="0.1" fill="#1D4ED8" opacity="0.94" />
                          <text x="0" y="0.04" fontSize="0.20" fill="#FFFFFF" textAnchor="middle" fontWeight="600">
                            สาย LAN CAT6 #1 (Wired Backhaul ➔ ห้องนอน)
                          </text>
                        </g>

                        <polyline
                          points={`${r1.x},${r1.y} 5.8,5.45 9.75,5.45`}
                          fill="none"
                          stroke="#60A5FA"
                          strokeWidth="0.065"
                          strokeDasharray="0.2 0.14"
                        />
                        <g transform="translate(8.15, 5.15)">
                          <rect x="-1.4" y="-0.18" width="2.8" height="0.32" rx="0.08" fill="#3B82F6" opacity="0.9" />
                          <text x="0" y="0.04" fontSize="0.18" fill="#FFFFFF" textAnchor="middle" fontWeight="600">
                            CAT6 #2 (ทีวีโถง H=1.20ม.)
                          </text>
                        </g>
                      </g>
                    )}

                    {/* 220V WP & Key Room Power Outlets */}
                    {layers.power && (
                      <g pointerEvents="none">
                        {cameras.map((cam) => {
                          const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
                          const isExt = spec.zone === 'exterior';
                          return (
                            <g key={`wp-${cam.id}`} transform={`translate(${cam.x + 0.48}, ${cam.y - 0.42})`}>
                              <rect
                                x="-0.32"
                                y="-0.2"
                                width="0.64"
                                height="0.4"
                                rx="0.07"
                                fill={isExt ? '#EAB308' : '#F59E0B'}
                                stroke="#FFFFFF"
                                strokeWidth="0.05"
                              />
                              <text x="0" y="0.07" fontSize="0.17" fill="#1E293B" textAnchor="middle" fontWeight="700">
                                {isExt ? 'WP 3.6ม' : '220V'}
                              </text>
                            </g>
                          );
                        })}
                        {[
                          { x: 2.35, y: 4.55, label: '0.50ม UPS' },
                          { x: 3.45, y: 5.55, label: '1.10ม โต๊ะ' },
                          { x: 9.75, y: 6.25, label: '1.20+0.50ม' },
                          { x: 13.15, y: 7.95, label: '0.50ม+LAN' }
                        ].map((pt, i) => (
                          <g key={`ro-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
                            <rect
                              x="-0.55"
                              y="-0.17"
                              width="1.1"
                              height="0.34"
                              rx="0.07"
                              fill="#FEF08A"
                              stroke="#CA8A04"
                              strokeWidth="0.05"
                            />
                            <text x="0" y="0.06" fontSize="0.16" fill="#713F12" textAnchor="middle" fontWeight="700">
                              ⚡{pt.label}
                            </text>
                          </g>
                        ))}
                      </g>
                    )}

                    {/* Core Hub (H500+UPS) & Draggable Router / Mesh Nodes */}
                    <g>
                      <g transform={`translate(${HUB_CORE_POS.x}, ${HUB_CORE_POS.y})`} pointerEvents="none">
                        <rect
                          x="-0.52"
                          y="-0.38"
                          width="1.04"
                          height="0.76"
                          rx="0.12"
                          fill="#1E293B"
                          stroke="#F59E0B"
                          strokeWidth="0.07"
                        />
                        <text x="0" y="-0.04" fontSize="0.22" fill="#FBBF24" textAnchor="middle" fontWeight="700">
                          H500
                        </text>
                        <text x="0" y="0.21" fontSize="0.15" fill="#E2E8F0" textAnchor="middle">
                          2TB+UPS
                        </text>
                      </g>

                      {meshNodes.map((node) => {
                        const bgCol = node.role === 'main' ? '#4F46E5' : '#7C3AED';
                        const badgeBg = node.role === 'main' ? '#312E81' : '#5B21B6';
                        return (
                          <g
                            key={node.id}
                            style={{ cursor: 'grab' }}
                            onPointerDown={(e) => startDrag(e, 'mesh', node.id)}
                          >
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r="0.52"
                              fill={bgCol}
                              fillOpacity="0.18"
                              stroke={bgCol}
                              strokeWidth="0.06"
                              strokeDasharray="0.15 0.1"
                            />
                            <circle cx={node.x} cy={node.y} r="0.36" fill={bgCol} stroke="#FFFFFF" strokeWidth="0.08" />
                            <text
                              x={node.x}
                              y={node.y + 0.11}
                              fontSize="0.23"
                              fill="#FFFFFF"
                              textAnchor="middle"
                              fontWeight="700"
                              pointerEvents="none"
                            >
                              {node.id}
                            </text>
                            <rect
                              x={node.x - 1.0}
                              y={node.y + 0.44}
                              width="2.0"
                              height="0.32"
                              rx="0.08"
                              fill={badgeBg}
                              opacity="0.93"
                              pointerEvents="none"
                            />
                            <text
                              x={node.x}
                              y={node.y + 0.66}
                              fontSize="0.19"
                              fill="#FFFFFF"
                              textAnchor="middle"
                              fontWeight="600"
                              pointerEvents="none"
                            >
                              {node.short}
                            </text>
                          </g>
                        );
                      })}
                    </g>

                    {/* Patrol & Blind-Spot Test People */}
                    {layers.people && (
                      <g>
                        {people.map((p) => {
                          const detectors = getDetectingCameras(p, cameras);
                          const detected = detectors.length > 0;
                          const badgeText = detected ? detectors.map((c) => c.id).join(',') : 'จุดอับ!';
                          return (
                            <g
                              key={p.id}
                              style={{ cursor: 'grab' }}
                              onPointerDown={(e) => startDrag(e, 'person', p.id)}
                            >
                              {detected && (
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="0.48"
                                  fill="#10B981"
                                  fillOpacity="0.28"
                                  pointerEvents="none"
                                />
                              )}
                              <circle
                                cx={p.x}
                                cy={p.y}
                                r="0.30"
                                fill={detected ? '#10B981' : '#EF4444'}
                                stroke="#FFFFFF"
                                strokeWidth="0.07"
                              />
                              <text
                                x={p.x}
                                y={p.y + 0.09}
                                fontSize="0.21"
                                fill="#FFFFFF"
                                textAnchor="middle"
                                fontWeight="700"
                                pointerEvents="none"
                              >
                                {p.id}
                              </text>
                              <rect
                                x={p.x - 0.65}
                                y={p.y - 0.64}
                                width="1.3"
                                height="0.28"
                                rx="0.07"
                                fill={detected ? '#065F46' : '#991B1B'}
                                opacity="0.92"
                                pointerEvents="none"
                              />
                              <text
                                x={p.x}
                                y={p.y - 0.45}
                                fontSize="0.18"
                                fill="#FFFFFF"
                                textAnchor="middle"
                                fontWeight="600"
                                pointerEvents="none"
                              >
                                {badgeText}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* Interactive Draggable Cameras & Angle Handles */}
                    <g>
                      {cameras.map((cam) => {
                        const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
                        const isSel = cam.id === selectedCam?.id;
                        const centerRad = (cam.angle * Math.PI) / 180;
                        const handleDist = Math.min(cam.range * 0.55, 4.2);
                        const hx = cam.x + handleDist * Math.cos(centerRad);
                        const hy = cam.y + handleDist * Math.sin(centerRad);

                        const ptzRad = ((cam.ptzAngle ?? 320) * Math.PI) / 180;
                        const px = cam.x + handleDist * Math.cos(ptzRad);
                        const py = cam.y + handleDist * Math.sin(ptzRad);

                        return (
                          <g key={`cam-${cam.id}`}>
                            <line
                              x1={cam.x}
                              y1={cam.y}
                              x2={hx}
                              y2={hy}
                              stroke={spec.color}
                              strokeWidth={isSel ? 0.08 : 0.05}
                              strokeDasharray="0.16 0.1"
                              pointerEvents="none"
                            />
                            <circle
                              cx={hx}
                              cy={hy}
                              r="0.28"
                              fill="#FFFFFF"
                              stroke={spec.color}
                              strokeWidth="0.08"
                              style={{ cursor: 'pointer' }}
                              onPointerDown={(e) => startDrag(e, 'angle', cam.id)}
                            />
                            {cam.model === 'C545D' && (
                              <>
                                <line
                                  x1={cam.x}
                                  y1={cam.y}
                                  x2={px}
                                  y2={py}
                                  stroke="#9333EA"
                                  strokeWidth={isSel ? 0.08 : 0.05}
                                  strokeDasharray="0.14 0.1"
                                  pointerEvents="none"
                                />
                                <circle
                                  cx={px}
                                  cy={py}
                                  r="0.26"
                                  fill="#F3E8FF"
                                  stroke="#9333EA"
                                  strokeWidth="0.08"
                                  style={{ cursor: 'pointer' }}
                                  onPointerDown={(e) => startDrag(e, 'ptzAngle', cam.id)}
                                />
                              </>
                            )}
                            {isSel && (
                              <circle
                                cx={cam.x}
                                cy={cam.y}
                                r="0.56"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="0.07"
                                pointerEvents="none"
                              />
                            )}
                            <circle
                              cx={cam.x}
                              cy={cam.y}
                              r="0.39"
                              fill={spec.color}
                              stroke="#FFFFFF"
                              strokeWidth="0.08"
                              style={{ cursor: 'grab' }}
                              onPointerDown={(e) => startDrag(e, 'cam', cam.id)}
                            />
                            <text
                              x={cam.x}
                              y={cam.y + 0.11}
                              fontSize="0.25"
                              fill="#FFFFFF"
                              textAnchor="middle"
                              fontWeight="700"
                              pointerEvents="none"
                            >
                              {cam.id}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </MirroredHouseSvgBase>
                </div>

                {/* Legend Footer */}
                <div className="px-3.5 py-2 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 text-[10px] text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] inline-block" /> C545D (2 เลนส์)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] inline-block" /> C320WS (คงที่)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] inline-block" /> C230 (ในบ้าน)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5] inline-block" /> Router หลัก
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] inline-block" /> Mesh ห้องนอน
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB] inline-block" /> CAT6/Fiber
                    </span>
                  </div>
                  <span>ผนังอิฐลด ~8.5dB • กระจกลด ~1.5dB</span>
                </div>
              </div>
            )}

            {/* 3D Interactive Three.js Panel */}
            {(canvasMode === '3d' || canvasMode === 'split') && (
              <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs overflow-hidden relative">
                <div className="px-3.5 py-2 border-b border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-stone-700 dark:text-stone-200">
                    🏠 โมเดล 3D Modern Japandi (ลากหมุน • ซูมดูมุมกล้องจริง)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPovMode(false)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold ${
                        !povMode
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      ภาพรวม 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setPovMode(true)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
                        povMode
                          ? 'bg-[#8B6F4E] text-white'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>มุมกล้อง {selectedCam?.id} (POV)</span>
                    </button>
                  </div>
                </div>

                {/* POV HUD */}
                {povMode && selectedCam && (
                  <div className="absolute top-12 left-3 right-3 z-10 pointer-events-none flex items-start justify-between gap-2">
                    <div className="bg-black/75 backdrop-blur-xs text-white px-3 py-2 rounded-2xl border border-white/20 text-[11px] space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span>{selectedCam.name}</span>
                      </div>
                      <div className="text-stone-300">
                        {selectedSpec.label} ({selectedSpec.desc}) • Wi-Fi: {selectedWifi?.rssi} dBm
                      </div>
                      <div className="text-emerald-300 font-semibold">
                        {(() => {
                          const seen = people.filter((p) => isPersonDetectedByCam(p, selectedCam));
                          return seen.length > 0
                            ? `🚨 ตรวจพบ: ${seen.map((s) => s.name).join(', ')}`
                            : 'สถานะ: เฝ้าระวังปกติ';
                        })()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPovMode(false)}
                      className="pointer-events-auto bg-white text-stone-900 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-md"
                    >
                      ✕ ออก POV
                    </button>
                  </div>
                )}

                <div className="p-2">
                  <Suspense
                    fallback={
                      <div className="h-[340px] flex items-center justify-center text-xs font-bold text-stone-500">
                        กำลังโหลดโมเดลบ้าน 3D...
                      </div>
                    }
                  >
                    <House3DScene
                      cameras={cameras}
                      meshNodes={meshNodes}
                      people={people}
                      selectedCamId={selectedCam?.id}
                      povMode={povMode}
                      isActive={isActive && (canvasMode === '3d' || canvasMode === 'split')}
                      showRoof={layers.roof3d}
                      showFOV={layers.fov}
                      showMesh={layers.mesh}
                      showConduits={layers.conduits}
                      showPower={layers.power}
                      showPeople={layers.people}
                      heightClass={isWide ? 'h-[480px]' : 'h-[340px]'}
                    />
                  </Suspense>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Control Inspector Column */}
        <div className={isWide ? 'lg:col-span-4 space-y-3' : 'space-y-3'}>
          {/* Card 1: H500 Quota & Wired Backhaul */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-stone-800 dark:text-stone-100 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                สถานะ Tapo H500 & สาย LAN
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300">
                SSD 2TB • UPS
              </span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-xs ${
                count247 > 4
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
                  : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="text-stone-800 dark:text-stone-100">โควตา H500 บันทึก 24/7: {count247}/4 ช่อง</span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">Motion: {countMotion} ช่อง</span>
              </div>
              {count247 > 4 && (
                <p className="mt-1.5 text-[11px] text-rose-700 dark:text-rose-300 font-semibold flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>เกินโควตา! Tapo H500 รองรับบันทึก 24/7 พร้อมกันสูงสุด 4 ตัว กรุณาปรับบางตัวเป็นโหมด Motion</span>
                </p>
              )}
            </div>

            <div className="p-2.5 rounded-2xl border bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-xs flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-indigo-900 dark:text-indigo-200">Wired Backhaul (สาย LAN CAT6)</div>
                <div className="text-[11px] text-indigo-700 dark:text-indigo-300">
                  ห้องทำงาน ➔ ห้องนอนใหญ่ (~{wireLen} ม. • ไม่ลดทอนสปีด)
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl font-black text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 shrink-0">
                1 Gbps
              </span>
            </div>
          </div>

          {/* Card 2: Selected Camera Inspector */}
          {selectedCam && (
            <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-3.5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-xl text-white font-black text-xs flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: selectedSpec.color }}
                  >
                    {selectedCam.id}
                  </span>
                  <div>
                    <h4 className="text-xs font-black text-stone-800 dark:text-stone-100">{selectedCam.name}</h4>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400">
                      {selectedSpec.label} • {selectedSpec.desc}
                    </p>
                    {selectedCam.mountHeight && (
                      <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                        📏 ความสูงติดตั้งแนะนำ: {selectedCam.mountHeight}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteCamera}
                  disabled={cameras.length <= 1}
                  className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-30"
                  title="ลบกล้องตัวนี้"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Camera Selector Pills */}
              <div className="flex flex-wrap gap-1.5">
                {cameras.map((c) => {
                  const sp = MODEL_SPECS[c.model] || MODEL_SPECS.C320WS;
                  const active = c.id === selectedCam.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCamId(c.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-[#8B6F4E] text-white border-[#8B6F4E] shadow-xs'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {c.id} <span className="font-normal opacity-80 text-[10px]">{sp.short}</span>
                    </button>
                  );
                })}
              </div>

              {/* Live Wi-Fi RSSI */}
              {selectedWifi && (
                <div className="p-2.5 rounded-2xl border bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[10px] text-stone-500 dark:text-stone-400">สัญญาณ Wi-Fi 2.4GHz ที่รับได้</div>
                    <div className="font-bold text-stone-800 dark:text-stone-100">
                      เกาะ {selectedWifi.node.short} • {selectedWifi.dist.toFixed(1)} ม. • อิฐ {selectedWifi.brickWalls} ชั้น
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-xl font-black text-[11px] shrink-0 ${selectedWifi.badgeClass}`}>
                    {selectedWifi.rssi} dBm ({selectedWifi.quality})
                  </span>
                </div>
              )}

              {/* Model Picker */}
              <div className="grid grid-cols-4 gap-1.5 text-xs">
                {Object.entries(MODEL_SPECS).map(([key, sp]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      updateSelectedCam({
                        model: key,
                        panSweep: sp.canPan ? selectedCam.panSweep : false,
                        ptzAngle: key === 'C545D' ? (selectedCam.ptzAngle ?? 320) : selectedCam.ptzAngle,
                        basePtzAngle: key === 'C545D' ? (selectedCam.basePtzAngle ?? 320) : selectedCam.basePtzAngle
                      })
                    }
                    className={`py-1.5 px-1 rounded-xl border text-center transition-all ${
                      selectedCam.model === key
                        ? 'bg-[#8B6F4E] text-white border-[#8B6F4E] font-bold'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    <div className="text-[10.5px] font-bold">{sp.short}</div>
                    <div className="text-[8.5px] opacity-80">
                      {key === 'C545D' ? '2 เลนส์' : sp.canPan ? 'หมุน 360°' : 'มุมคงที่'}
                    </div>
                  </button>
                ))}
              </div>

              {/* Recording Mode */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => updateSelectedCam({ recMode: '24/7' })}
                  className={`py-1.5 px-2 rounded-xl border font-bold transition-all ${
                    selectedCam.recMode === '24/7'
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  บันทึกต่อเนื่อง 24/7
                </button>
                <button
                  type="button"
                  onClick={() => updateSelectedCam({ recMode: 'motion' })}
                  className={`py-1.5 px-2 rounded-xl border font-bold transition-all ${
                    selectedCam.recMode === 'motion'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  จับเคลื่อนไหว (Motion)
                </button>
              </div>

              {/* Pan Sweep Toggle */}
              <label
                className={`flex items-center justify-between p-2.5 rounded-2xl bg-amber-50/70 dark:bg-stone-800 border border-amber-200/70 dark:border-stone-700 text-xs ${
                  selectedSpec.canPan ? 'cursor-pointer' : 'opacity-45 pointer-events-none'
                }`}
              >
                <div>
                  <div className="font-bold text-stone-800 dark:text-stone-100">หมุนส่ายอัตโนมัติ (Pan/Tilt 360°)</div>
                  <div className="text-[10px] text-stone-500 dark:text-stone-400">จำลองการกวาดมุมมองรอบทิศ</div>
                </div>
                <input
                  type="checkbox"
                  disabled={!selectedSpec.canPan}
                  checked={Boolean(selectedCam.panSweep && selectedSpec.canPan)}
                  onChange={(e) => updateSelectedCam({ panSweep: e.target.checked })}
                  className="w-4 h-4 accent-[#8B6F4E]"
                />
              </label>

              {/* Angle & Range Sliders */}
              <div className="space-y-2 text-xs" data-no-tab-swipe="true">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-stone-600 dark:text-stone-300 font-medium">
                      {selectedCam.model === 'C545D' ? 'องศาเลนส์บน Wide 165°' : 'องศาทิศทางกล้อง (Pan)'}
                    </span>
                    <span className="font-mono font-bold text-[#8B6F4E] dark:text-amber-400">
                      {Math.round(selectedCam.angle)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={Math.round(selectedCam.angle)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateSelectedCam({ angle: val, baseAngle: val });
                    }}
                    className="w-full accent-[#8B6F4E]"
                  />
                </div>

                {selectedCam.model === 'C545D' && (
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-purple-700 dark:text-purple-300 font-medium">องศาเลนส์ล่าง PTZ (360°)</span>
                      <span className="font-mono font-bold text-purple-700 dark:text-purple-300">
                        {Math.round(selectedCam.ptzAngle ?? 320)}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="1"
                      value={Math.round(selectedCam.ptzAngle ?? 320)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateSelectedCam({ ptzAngle: val, basePtzAngle: val });
                      }}
                      className="w-full accent-purple-600"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-stone-600 dark:text-stone-300 font-medium">ระยะหวังผล / สปอตไลท์</span>
                    <span className="font-mono font-bold text-[#8B6F4E] dark:text-amber-400">
                      {selectedCam.range.toFixed(1)} ม.
                    </span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="22"
                    step="0.5"
                    value={selectedCam.range}
                    onChange={(e) => updateSelectedCam({ range: Number(e.target.value) })}
                    className="w-full accent-[#8B6F4E]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (canvasMode === '2d') setCanvasMode('3d');
                  setPovMode(true);
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Video className="w-4 h-4" />
                <span>จำลองภาพจากมุมกล้อง {selectedCam.id} (3D POV)</span>
              </button>
            </div>
          )}

          {/* Card 3: People Detection & All-Cameras Wi-Fi List */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center gap-1.5 border-b border-stone-100 dark:border-stone-800 pb-2">
              <button
                type="button"
                onClick={() => setSideListTab('people')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                  sideListTab === 'people'
                    ? 'bg-[#8B6F4E] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                }`}
              >
                ตรวจจับคน ({detectedPeopleCount}/{people.length})
              </button>
              <button
                type="button"
                onClick={() => setSideListTab('wifi')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                  sideListTab === 'wifi'
                    ? 'bg-[#8B6F4E] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                }`}
              >
                Wi-Fi ทั้ง {cameras.length} กล้อง
              </button>
            </div>

            {sideListTab === 'people' ? (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {people.map((p) => {
                  const det = getDetectingCameras(p, cameras);
                  const ok = det.length > 0;
                  return (
                    <div
                      key={p.id}
                      className={`p-2 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                        ok
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                          : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-stone-800 dark:text-stone-100">
                          {p.id}: {p.name}
                        </div>
                        <div className={`text-[10px] ${ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {ok ? `เห็นโดยกล้อง: ${det.map((d) => d.id).join(', ')}` : '⚠️ มุมอับสายตา / ผนังทึบบัง'}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-lg font-bold text-[10px] shrink-0 text-white ${
                          ok ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      >
                        {ok ? 'เห็นชัด' : 'จุดอับ'}
                      </span>
                    </div>
                  );
                })}
                {hasCustomPeople && (
                  <button
                    type="button"
                    onClick={() =>
                      setPeople(DEFAULT_PEOPLE.map((p) => ({ ...p, p1: { ...p.p1 }, p2: { ...p.p2 } })))
                    }
                    className="text-xs font-bold text-[#8B6F4E] dark:text-amber-400 hover:underline pt-1"
                  >
                    รีเซ็ตคนจำลองกลับ 5 จุดมาตรฐาน
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {cameras.map((cam) => {
                  const wf = calculateCameraWifi(cam, meshNodes);
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setSelectedCamId(cam.id)}
                      className="w-full text-left p-2 rounded-2xl border bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 hover:border-[#8B6F4E] flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-stone-800 dark:text-stone-100">{cam.name}</div>
                        <div className="text-[10px] text-stone-500 dark:text-stone-400">
                          เกาะ {wf.node.short} ({wf.dist.toFixed(1)} ม. • อิฐ {wf.brickWalls} ชั้น)
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-lg font-bold text-[11px] shrink-0 ${wf.badgeClass}`}>
                        {wf.rssi} dBm
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Equipment, Contractor LAN/Power Spec & ISP Promotion Summary Section */}
      <section className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#8B6F4E] dark:text-amber-400" />
            <h3 className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100">
              สรุปรายการอุปกรณ์ • สเปกเดินท่อส่งช่าง • โปรเน็ตบ้านแถม Mesh
            </h3>
          </div>

          <div
            role="tablist"
            aria-label="หมวดข้อมูลระบบ CCTV และอินเทอร์เน็ต"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            data-no-tab-swipe="true"
          >
            {[
              { id: 'equip', label: '1. รายการอุปกรณ์' },
              { id: 'spec', label: '2. สเปกสั่งช่าง (LAN/ไฟ)' },
              { id: 'isp', label: '3. โปรเน็ต + Mesh' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`cctv-subtab-${t.id}`}
                aria-selected={summaryTab === t.id}
                onClick={() => setSummaryTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
                  summaryTab === t.id
                    ? 'bg-amber-50 dark:bg-stone-800 text-[#8B6F4E] dark:text-amber-400 border-[#8B6F4E] dark:border-amber-400'
                    : 'text-stone-500 dark:text-stone-400 border-transparent hover:text-stone-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Panel 1: Equipment List */}
        <div role="tabpanel" aria-labelledby="cctv-subtab-equip" hidden={summaryTab !== 'equip'}>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1">
                <div className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> โครงสร้างเครือข่าย & กล้องไร้สาย
                </div>
                <ul className="text-[11px] text-emerald-800 dark:text-emerald-200 list-disc list-inside space-y-0.5">
                  <li>ISP Wi-Fi 6 Router หลักในห้องทำงาน + Mesh 1 ตัวในห้องนอนใหญ่</li>
                  <li>เชื่อม Router ➔ Mesh ด้วยสาย LAN CAT6 ในผนัง (Wired Backhaul เต็มสปีด)</li>
                  <li>ไม่เดินสาย LAN ไปที่ตัวกล้อง (ใช้ Wi-Fi 2.4GHz + ปลั๊กไฟ 220V ใต้ฝ้า)</li>
                  <li>จัดโควตา H500 ลงตัว: บันทึก 24/7 จำนวน 4 ตัว + Motion 2 ตัว</li>
                </ul>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1">
                <div className="font-bold text-amber-900 dark:text-amber-300">⚡ งานท่อ & ปลั๊กที่ต้องแจ้งช่างไฟบ้าน</div>
                <ul className="text-[11px] text-amber-800 dark:text-amber-200 list-disc list-inside space-y-0.5">
                  <li>ท่อ uPVC เปล่า 1&quot; ร้อยสาย Fiber จากหน้าบ้านเข้าห้องทำงาน</li>
                  <li>สาย LAN CAT6 เส้นที่ 1: ห้องทำงาน ➔ ผนังทีวีห้องนอนใหญ่ (H=0.50 ม.)</li>
                  <li>สาย LAN CAT6 เส้นที่ 2: ห้องทำงาน ➔ ผนังทีวีห้องนั่งเล่น (H=0.50 ม.)</li>
                  <li>ปลั๊กกันน้ำ 220V (WP) + กล่องเก็บอะแดปเตอร์ใต้ฝ้าชายคา 5 จุด + ฝ้าโถง 1 จุด</li>
                </ul>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="ตารางสรุปอุปกรณ์ระบบกล้องวงจรปิดและอินเทอร์เน็ต"
              className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-800"
              data-no-tab-swipe="true"
            >
              <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                <thead className="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="p-2.5 font-bold">รายการอุปกรณ์</th>
                    <th scope="col" className="p-2.5 font-bold text-center whitespace-nowrap">จำนวน</th>
                    <th scope="col" className="p-2.5 font-bold">ตำแหน่งติดตั้งและหน้าที่</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
                  {CCTV_EQUIPMENT_LIST.map((row, idx) => (
                    <tr key={idx} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/50">
                      <th scope="row" className={`p-2.5 font-bold ${row.color} bg-white dark:bg-stone-900 sticky left-0`}>
                        {row.item}
                      </th>
                      <td className="p-2.5 text-center font-black whitespace-nowrap">{row.qty}</td>
                      <td className="p-2.5 text-stone-600 dark:text-stone-300">{row.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Panel 2: Contractor Spec */}
        <div role="tabpanel" aria-labelledby="cctv-subtab-spec" hidden={summaryTab !== 'spec'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-1.5">
              <div className="font-black text-sky-900 dark:text-sky-300">
                1. สเปกเดินท่อและสาย LAN CAT6 (ทองแดงแท้ Pure Copper 100%)
              </div>
              <ul className="list-disc list-inside text-[11px] text-sky-900 dark:text-sky-200 space-y-1 leading-relaxed">
                <li>
                  <strong>ท่อเปล่าสายไฟเบอร์เข้าบ้าน (1 เส้น):</strong> ท่อ uPVC 1 นิ้ว จากชายคาหน้าบ้านฝั่งตะวันตก มารอที่มุมวาง Router ในห้องทำงาน
                </li>
                <li>
                  <strong>สาย LAN เส้นที่ 1 (จำเป็น):</strong> ต้นทางผนังห้องทำงาน ➔ ปลายทางผนังทีวีห้องนอนใหญ่ (<strong>H=0.50 ม.</strong>) เสียบ Mesh Wi-Fi 6 + Smart TV
                </li>
                <li>
                  <strong>สาย LAN เส้นที่ 2 (แนะนำ):</strong> ต้นทางผนังห้องทำงาน ➔ ปลายทางผนังทีวีห้องนั่งเล่นฝั่งติดโรงรถ (<strong>H=0.50 ม.</strong>)
                </li>
              </ul>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1.5">
              <div className="font-black text-amber-900 dark:text-amber-300">
                2. สเปกปลั๊กไฟ 220V สำหรับกล้อง & อุปกรณ์เครือข่าย
              </div>
              <ul className="list-disc list-inside text-[11px] text-amber-900 dark:text-amber-200 space-y-1 leading-relaxed">
                <li>
                  <strong>ใต้ฝ้าชายคาภายนอก (5 จุด — C1 ถึง C5):</strong> ปลั๊กกันน้ำ 220V (WP) ระดับท้องชายคา <strong>H=3.60 ม.</strong> พร้อมกล่องเก็บอะแดปเตอร์ แยกเบรกเกอร์ลูกย่อย CCTV ที่ตู้ MDB
                </li>
                <li>
                  <strong>ฝ้าเพดานโถงกลาง (1 จุด — C6):</strong> ปลั๊กไฟ 220V สำหรับกล้องในบ้าน Tapo C230
                </li>
                <li>
                  <strong>ห้องทำงาน & ห้องนอนใหญ่:</strong> ปลั๊กคู่ H=0.50 ม. (เสียบ UPS/Router/H500) และปลั๊กคู่ผนังทีวีห้องนอนใหญ่ H=1.20 ม. คู่กับเต้ารับ LAN (H=0.50 ม.)
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Panel 3: ISP Packages */}
        <div role="tabpanel" aria-labelledby="cctv-subtab-isp" hidden={summaryTab !== 'isp'}>
          <div className="space-y-2.5">
            <div
              tabIndex={0}
              role="region"
              aria-label="ตารางเปรียบเทียบแพ็กเกจอินเทอร์เน็ตบ้านพร้อม Mesh Wi-Fi"
              className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-800"
              data-no-tab-swipe="true"
            >
              <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                <thead className="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 sticky top-0">
                  <tr>
                    <th scope="col" className="p-2.5 font-bold">ค่าย / แพ็กเกจ</th>
                    <th scope="col" className="p-2.5 font-bold text-center">ความเร็ว</th>
                    <th scope="col" className="p-2.5 font-bold text-center">ราคา/เดือน*</th>
                    <th scope="col" className="p-2.5 font-bold">อุปกรณ์ที่ได้รับ (รวม 2 ตัว)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
                  {ISP_PACKAGES.map((pkg, idx) => (
                    <tr
                      key={idx}
                      className={pkg.highlight ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}
                    >
                      <th scope="row" className="p-2.5 font-bold text-stone-800 dark:text-stone-100">
                        {pkg.provider}{' '}
                        {pkg.badge && (
                          <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-600 text-white">
                            {pkg.badge}
                          </span>
                        )}
                      </th>
                      <td className="p-2.5 text-center font-semibold whitespace-nowrap">{pkg.speed}</td>
                      <td className="p-2.5 text-center font-black text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        {pkg.price}
                      </td>
                      <td className="p-2.5 text-stone-600 dark:text-stone-300">{pkg.gear}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-950 p-2.5 rounded-2xl border border-stone-200 dark:border-stone-800">
              💡 <strong>ทริควันติดตั้ง:</strong> แจ้งช่างค่ายเน็ตให้เสียบสาย LAN CAT6 จากเต้ารับผนังห้องนอนใหญ่เข้าช่อง WAN/LAN ของตัวลูก Mesh เพื่อทำ <strong>Wired Backhaul</strong> ให้สัญญาณสวน 10 ม. และกล้องหลังบ้านเต็มสปีด 100%
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
