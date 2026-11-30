import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  SOLID_WALLS,
  GLASS_DOORS,
  MODEL_SPECS,
  computeOccludedFOVPoints,
  getDetectingCameras
} from '../data/housePlanData';

export default function House3DScene({
  cameras = [],
  meshNodes = [],
  people = [],
  selectedCamId = null,
  povMode = false,
  showRoof = true,
  showFOV = true,
  showMesh = true,
  showConduits = true,
  showPower = true,
  showPeople = true,
  heightClass = 'h-[360px] sm:h-[500px]'
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const camera3DRef = useRef(null);
  const rendererRef = useRef(null);
  const roofRef = useRef(null);
  const dynamicGroupRef = useRef(null);
  const rafRef = useRef(null);

  const orbitRef = useRef({
    isDragging: false,
    button: 0,
    prevX: 0,
    prevY: 0,
    radius: 26.5,
    theta: 0.55,
    phi: 0.85,
    target: new THREE.Vector3(11.5, 0.5, 6.8)
  });

  const povRef = useRef(povMode);
  useEffect(() => {
    povRef.current = povMode;
  }, [povMode]);

  const updateOrbitCamera = () => {
    const cam3D = camera3DRef.current;
    if (!cam3D || povRef.current) return;
    const { radius, theta, phi, target } = orbitRef.current;
    cam3D.fov = 48;
    cam3D.updateProjectionMatrix();
    cam3D.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    cam3D.lookAt(target);
  };

  // Initialize static Three.js architecture once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xedeae2);
    scene.fog = new THREE.FogExp2(0xedeae2, 0.012);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const cam3D = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);
    camera3DRef.current = cam3D;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    scene.add(new THREE.HemisphereLight(0xfffdf8, 0x8d8477, 0.88));
    const dir = new THREE.DirectionalLight(0xfff8eb, 0.85);
    dir.position.set(18, 26, -10);
    scene.add(dir);

    // Road, Gravel & East 10m Garden
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 6),
      new THREE.MeshStandardMaterial({ color: 0xc8c4bc })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(13.1, -0.02, -3.0);
    scene.add(road);

    const gravel = new THREE.Mesh(
      new THREE.PlaneGeometry(16.0, 14.5),
      new THREE.MeshStandardMaterial({ color: 0xdfdbd2 })
    );
    gravel.rotation.x = -Math.PI / 2;
    gravel.position.set(8.0, 0.0, 7.25);
    scene.add(gravel);

    const garden = new THREE.Mesh(
      new THREE.PlaneGeometry(10.22, 14.45),
      new THREE.MeshStandardMaterial({ color: 0x9bb88c })
    );
    garden.rotation.x = -Math.PI / 2;
    garden.position.set(21.11, 0.01, 7.22);
    scene.add(garden);

    // Perimeter Fence & Single Sliding Gate
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xeae5dc });
    const addFence = (x, z, len, rotY) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.7, 0.15), fenceMat);
      m.position.set(x, 0.85, z);
      m.rotation.y = rotY;
      scene.add(m);
    };
    addFence(0, 7.25, 14.5, Math.PI / 2);
    addFence(26.22, 7.22, 14.45, Math.PI / 2);
    addFence(13.11, 14.48, 26.22, 0);
    addFence(5.0, 0, 10.0, 0);
    addFence(21.11, 0, 10.22, 0);

    const slideGate = new THREE.Mesh(
      new THREE.BoxGeometry(5.95, 1.5, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x8b6f4e })
    );
    slideGate.position.set(13.0, 0.75, -0.15);
    scene.add(slideGate);

    // House Slab + Laundry Apron
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(14.0, 0.15, 10.2),
      new THREE.MeshStandardMaterial({ color: 0xf5efe6 })
    );
    slab.position.set(9.0, 0.075, 7.1);
    scene.add(slab);

    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.08, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xe2ddd4 })
    );
    apron.position.set(8.0, 0.04, 12.85);
    scene.add(apron);

    // Walls (Height 3.0m)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2 });
    SOLID_WALLS.forEach((wall) => {
      const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
      const cx = (wall.x1 + wall.x2) / 2;
      const cz = (wall.y1 + wall.y2) / 2;
      const ang = Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 3.0, 0.15), wallMat);
      mesh.position.set(cx, 1.65, cz);
      mesh.rotation.y = -ang;
      scene.add(mesh);
    });

    // Glass Sliding Doors
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.35
    });
    GLASS_DOORS.forEach((g) => {
      const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
      const cx = (g.x1 + g.x2) / 2;
      const cz = (g.y1 + g.y2) / 2;
      const ang = Math.atan2(g.y2 - g.y1, g.x2 - g.x1);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 2.4, 0.06), glassMat);
      mesh.position.set(cx, 1.35, cz);
      mesh.rotation.y = -ang;
      scene.add(mesh);
    });

    // Furniture Blocks
    const addFurn = (x, z, fw, fh, fd, col) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(fw, fh, fd),
        new THREE.MeshStandardMaterial({ color: col })
      );
      m.position.set(x, 0.15 + fh / 2, z);
      scene.add(m);
    };
    addFurn(7.3, 5.4, 0.85, 0.75, 2.2, 0xd6cbb8); // Living Sofa
    addFurn(9.7, 5.45, 0.35, 0.65, 2.4, 0xc49a6c); // Living East TV Console
    addFurn(8.1, 7.9, 1.5, 0.75, 0.85, 0xc49a6c); // Dining Table
    addFurn(11.85, 10.95, 2.0, 0.55, 2.1, 0xe6dec8); // Master Bed
    addFurn(13.9, 10.68, 0.7, 2.4, 2.85, 0xb88b58); // Master Parallel Wardrobe 2.85m
    addFurn(11.95, 7.95, 1.8, 0.55, 0.35, 0xc49a6c); // Master TV Console
    addFurn(4.15, 5.05, 1.5, 0.75, 0.75, 0xc49a6c); // Home Office Desk
    addFurn(2.3, 5.25, 0.45, 2.4, 3.6, 0xb88b58); // Home Office Bookshelf
    addFurn(5.48, 11.58, 0.75, 0.9, 0.75, 0xffffff); // Storage Washing Machine
    addFurn(2.4, 10.4, 0.5, 2.0, 2.8, 0xc8bfb0); // Storage Rack

    // Open Porch & Garage Structural Columns
    const colMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2 });
    [
      [6.0, 2.0],
      [10.0, 2.0],
      [16.0, 2.0],
      [16.0, 3.3]
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), colMat);
      col.position.set(cx, 1.7, cz);
      scene.add(col);
    });

    // Solid Wooden Main Front Door
    const frontDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.4, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
    );
    frontDoor.position.set(8.0, 1.35, 3.3);
    scene.add(frontDoor);

    // SW Water Tank & Pump
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 1.35, 16),
      new THREE.MeshStandardMaterial({ color: 0x0284c7 })
    );
    tank.position.set(0.78, 0.68, 13.62);
    scene.add(tank);
    const pump = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.45, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    pump.position.set(1.54, 0.23, 13.64);
    scene.add(pump);

    // Semi-transparent Hip Roof
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(10.8, 2.2, 4),
      new THREE.MeshStandardMaterial({
        color: 0x57534e,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      })
    );
    roof.position.set(9.0, 4.7, 7.1);
    roof.rotation.y = Math.PI / 4;
    scene.add(roof);
    roofRef.current = roof;

    // Dynamic Overlays Group
    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    updateOrbitCamera();

    // Pointer & Wheel Controls (Works on Desktop Mouse + Mobile Touch!)
    const dom = renderer.domElement;
    dom.style.touchAction = 'none';

    const onContextMenu = (e) => e.preventDefault();
    const onPointerDown = (e) => {
      if (povRef.current) return;
      orbitRef.current.isDragging = true;
      orbitRef.current.button = e.button || 0;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
      dom.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
      if (!orbitRef.current.isDragging || povRef.current) return;
      const dx = e.clientX - orbitRef.current.prevX;
      const dy = e.clientY - orbitRef.current.prevY;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
      if (orbitRef.current.button === 2) {
        orbitRef.current.target.x -= dx * 0.025;
        orbitRef.current.target.z -= dy * 0.025;
      } else {
        orbitRef.current.theta -= dx * 0.008;
        orbitRef.current.phi = Math.max(0.2, Math.min(1.45, orbitRef.current.phi - dy * 0.008));
      }
      updateOrbitCamera();
    };
    const onPointerUp = (e) => {
      orbitRef.current.isDragging = false;
      dom.releasePointerCapture?.(e.pointerId);
    };
    const onWheel = (e) => {
      if (povRef.current) return;
      e.preventDefault();
      orbitRef.current.radius = Math.max(8, Math.min(48, orbitRef.current.radius + e.deltaY * 0.016));
      updateOrbitCamera();
    };

    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !camera3DRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        camera3DRef.current.aspect = cw / ch;
        camera3DRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
      }
    });
    resizeObserver.observe(container);

    const renderLoop = () => {
      rafRef.current = requestAnimationFrame(renderLoop);
      if (rendererRef.current && sceneRef.current && camera3DRef.current) {
        rendererRef.current.render(sceneRef.current, camera3DRef.current);
      }
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafRef.current);
      resizeObserver.disconnect();
      dom.removeEventListener('contextmenu', onContextMenu);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sync Dynamic Props (Roof, Mesh, Conduits, Cameras, FOV, People, POV)
  useEffect(() => {
    const dyn = dynamicGroupRef.current;
    const cam3D = camera3DRef.current;
    if (!dyn || !cam3D) return;

    if (roofRef.current) roofRef.current.visible = showRoof;

    // Clear previous dynamic children cleanly
    while (dyn.children.length > 0) {
      const child = dyn.children[0];
      dyn.remove(child);
    }

    // 1. Router & Mesh Nodes + CAT6 Conduit
    meshNodes.forEach((node) => {
      const nodeColor = node.role === 'main' ? 0x4f46e5 : 0x7c3aed;
      const g = new THREE.Group();
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.34, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: nodeColor, emissiveIntensity: 0.35 })
      );
      cyl.position.y = node.role === 'main' ? 0.95 : 1.35;
      g.add(cyl);

      if (showMesh) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(5.8, 6.2, 48),
          new THREE.MeshBasicMaterial({
            color: nodeColor,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.14;
        g.add(ring);
      }
      g.position.set(node.x, 0, node.y);
      dyn.add(g);
    });

    if (showConduits && meshNodes.length >= 2) {
      const pts = [
        new THREE.Vector3(meshNodes[0].x, 1.0, meshNodes[0].y),
        new THREE.Vector3(meshNodes[0].x, 2.85, meshNodes[0].y),
        new THREE.Vector3(6.2, 2.85, 7.55),
        new THREE.Vector3(meshNodes[1].x, 2.85, meshNodes[1].y),
        new THREE.Vector3(meshNodes[1].x, 1.35, meshNodes[1].y)
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x2563eb }));
      dyn.add(line);
    }

    // 2. Cameras, WP Boxes & FOV Cones
    cameras.forEach((cam) => {
      const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
      const mountY = spec.zone === 'interior' ? 2.95 : 3.55;
      const colHex = parseInt(spec.color.replace('#', '0x'), 16);

      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 14, 14),
        new THREE.MeshStandardMaterial({ color: colHex })
      );
      g.add(body);

      if (showPower) {
        const wpBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.14, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xeab308 })
        );
        wpBox.position.set(0.26, 0.05, 0);
        g.add(wpBox);
      }

      if (showFOV && !povMode) {
        const cones = [{ ang: cam.angle, fov: spec.fov, op: cam.id === selectedCamId ? 0.28 : 0.17 }];
        if (cam.model === 'C545D' && spec.ptzFov) {
          cones.push({ ang: cam.ptzAngle ?? 320, fov: spec.ptzFov, op: cam.id === selectedCamId ? 0.24 : 0.15 });
        }
        cones.forEach((cone) => {
          const hitPts = computeOccludedFOVPoints(cam, cone.ang, cone.fov);
          const vertices = [];
          const floorLocalY = -(mountY - 0.12);
          for (let i = 0; i < hitPts.length - 1; i++) {
            const p1 = hitPts[i];
            const p2 = hitPts[i + 1];
            vertices.push(
              0, 0, 0,
              p1.x - cam.x, floorLocalY, p1.y - cam.y,
              p2.x - cam.x, floorLocalY, p2.y - cam.y
            );
          }
          const fovGeo = new THREE.BufferGeometry();
          fovGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
          const fovMesh = new THREE.Mesh(
            fovGeo,
            new THREE.MeshBasicMaterial({
              color: colHex,
              transparent: true,
              opacity: cone.op,
              side: THREE.DoubleSide,
              depthWrite: false
            })
          );
          g.add(fovMesh);
        });
      }

      g.position.set(cam.x, mountY, cam.y);
      dyn.add(g);
    });

    // 3. Simulated People
    if (showPeople) {
      people.forEach((p) => {
        const detected = getDetectingCameras(p, cameras).length > 0;
        const pg = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 1.35, 12),
          new THREE.MeshStandardMaterial({ color: detected ? 0x10b981 : 0xef4444 })
        );
        body.position.y = 0.75;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xfde68a })
        );
        head.position.y = 1.62;
        pg.add(body, head);
        pg.position.set(p.x, 0, p.y);
        dyn.add(pg);
      });
    }

    // 4. Camera POV Mode vs Orbit Camera
    if (povMode && cameras.length > 0) {
      const cam = cameras.find((c) => c.id === selectedCamId) || cameras[0];
      const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
      const mountY = spec.zone === 'interior' ? 2.85 : 3.45;
      const rad = (cam.angle * Math.PI) / 180;
      cam3D.fov = Math.min(95, spec.fov * 0.78);
      cam3D.updateProjectionMatrix();
      cam3D.position.set(cam.x, mountY, cam.y);
      cam3D.lookAt(cam.x + 10 * Math.cos(rad), 1.1, cam.y + 10 * Math.sin(rad));
    } else {
      updateOrbitCamera();
    }
  }, [
    cameras,
    meshNodes,
    people,
    selectedCamId,
    povMode,
    showRoof,
    showFOV,
    showMesh,
    showConduits,
    showPower,
    showPeople
  ]);

  const handleZoom = (delta) => {
    if (povMode) return;
    orbitRef.current.radius = Math.max(8, Math.min(48, orbitRef.current.radius + delta));
    updateOrbitCamera();
  };

  const handleResetOrbit = () => {
    orbitRef.current.radius = 26.5;
    orbitRef.current.theta = 0.55;
    orbitRef.current.phi = 0.85;
    orbitRef.current.target.set(11.5, 0.5, 6.8);
    updateOrbitCamera();
  };

  return (
    <div className="relative w-full" data-no-tab-swipe="true">
      <div
        ref={containerRef}
        className={`w-full ${heightClass} rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing bg-[#EDEAE2]`}
      />
      {!povMode && (
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-stone-900/75 text-white px-2 py-1 rounded-xl backdrop-blur-xs text-[11px] font-bold">
          <button
            type="button"
            onClick={() => handleZoom(-3.5)}
            className="px-2 py-0.5 rounded-lg hover:bg-white/20"
            title="ซูมเข้า"
          >
            ＋
          </button>
          <button
            type="button"
            onClick={() => handleZoom(3.5)}
            className="px-2 py-0.5 rounded-lg hover:bg-white/20"
            title="ซูมออก"
          >
            －
          </button>
          <button
            type="button"
            onClick={handleResetOrbit}
            className="px-2 py-0.5 rounded-lg hover:bg-white/20 text-amber-300"
            title="รีเซ็ตมุมกล้อง 3D"
          >
            รีเซ็ตมุม
          </button>
        </div>
      )}
    </div>
  );
}
