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
    cam3D.fov = 46;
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
    scene.background = new THREE.Color(0xeaf2f8);
    scene.fog = new THREE.FogExp2(0xeaf2f8, 0.008);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const cam3D = new THREE.PerspectiveCamera(46, w / h, 0.1, 140);
    camera3DRef.current = cam3D;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Bright Daylight Lighting Setup
    scene.add(new THREE.AmbientLight(0xfffdf8, 0.72));
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc7bfa8, 1.05));

    const sunLight = new THREE.DirectionalLight(0xfffaf0, 1.35);
    sunLight.position.set(22, 30, -12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.55);
    fillLight.position.set(-14, 16, 20);
    scene.add(fillLight);

    const addBox = (x, y, z, bw, bh, bd, col, opts = {}) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: opts.roughness ?? 0.75,
          metalness: opts.metalness ?? 0.05,
          ...(opts.emissive ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 0.4 } : {})
        })
      );
      m.position.set(x, y, z);
      if (opts.rotY) m.rotation.y = opts.rotY;
      m.castShadow = opts.castShadow ?? false;
      m.receiveShadow = opts.receiveShadow ?? true;
      scene.add(m);
      return m;
    };

    // Road, Sidewalk, Gravel & East 10m Garden
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 6.2),
      new THREE.MeshStandardMaterial({ color: 0xbdb9b1, roughness: 0.9 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(13.1, -0.02, -3.1);
    road.receiveShadow = true;
    scene.add(road);

    // Road dashed centerline
    for (let rx = -2; rx <= 28; rx += 3.2) {
      addBox(rx, -0.01, -3.1, 1.6, 0.01, 0.14, 0xfef3c7, { roughness: 0.8 });
    }

    const gravel = new THREE.Mesh(
      new THREE.PlaneGeometry(16.0, 14.5),
      new THREE.MeshStandardMaterial({ color: 0xe7e3da, roughness: 0.92 })
    );
    gravel.rotation.x = -Math.PI / 2;
    gravel.position.set(8.0, 0.0, 7.25);
    gravel.receiveShadow = true;
    scene.add(gravel);

    const garden = new THREE.Mesh(
      new THREE.PlaneGeometry(10.22, 14.45),
      new THREE.MeshStandardMaterial({ color: 0xa5cf8a, roughness: 0.9 })
    );
    garden.rotation.x = -Math.PI / 2;
    garden.position.set(21.11, 0.01, 7.22);
    garden.receiveShadow = true;
    scene.add(garden);

    // Garden Stepping Stones & Trees
    for (let i = 0; i < 6; i++) {
      addBox(17.2 + i * 0.95, 0.025, 8.8 - i * 0.35, 0.65, 0.03, 0.45, 0xe5dfd5, { roughness: 0.85 });
    }
    const addTree = (tx, tz, scale = 1) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 1.8 * scale, 10),
        new THREE.MeshStandardMaterial({ color: 0x8b6b4a, roughness: 0.9 })
      );
      trunk.position.set(tx, 0.9 * scale, tz);
      trunk.castShadow = true;
      scene.add(trunk);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x6ea85b, roughness: 0.85 });
      [
        [0, 2.2, 0, 1.1],
        [-0.55, 1.85, 0.35, 0.78],
        [0.55, 1.9, -0.3, 0.82]
      ].forEach(([ox, oy, oz, r]) => {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 14, 12), leafMat);
        crown.position.set(tx + ox * scale, oy * scale, tz + oz * scale);
        crown.castShadow = true;
        scene.add(crown);
      });
    };
    addTree(23.8, 3.2, 1.05);
    addTree(24.2, 11.4, 1.2);
    addTree(18.6, 12.6, 0.85);

    // Perimeter Fence & Single Sliding Gate
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf2eee7, roughness: 0.8 });
    const addFence = (x, z, len, rotY) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.65, 0.16), fenceMat);
      m.position.set(x, 0.825, z);
      m.rotation.y = rotY;
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    };
    addFence(0, 7.25, 14.5, Math.PI / 2);
    addFence(26.22, 7.22, 14.45, Math.PI / 2);
    addFence(13.11, 14.48, 26.22, 0);
    // Front semi-open fence (lower wall + white slats)
    addBox(5.0, 0.3, 0, 10.0, 0.6, 0.18, 0xf2eee7);
    addBox(21.11, 0.3, 0, 10.22, 0.6, 0.18, 0xf2eee7);
    for (let sx = 0.4; sx <= 9.6; sx += 0.45) {
      addBox(sx, 1.05, 0, 0.08, 0.9, 0.06, 0xd4a373);
    }
    for (let sx = 16.4; sx <= 25.8; sx += 0.45) {
      addBox(sx, 1.05, 0, 0.08, 0.9, 0.06, 0xd4a373);
    }

    // Sliding Gate 6.0m (Wood slat + dark frame)
    addBox(13.0, 0.78, -0.15, 5.95, 1.48, 0.08, 0x9c7853, { castShadow: true });
    addBox(13.0, 0.04, -0.15, 6.1, 0.04, 0.14, 0x78716c);

    // House Slab & Room-Specific Floor Finishes
    addBox(9.0, 0.075, 7.1, 14.0, 0.15, 10.2, 0xf7f3ec, { receiveShadow: true });
    // Carport & Porch floor (+0.10 / +0.40)
    addBox(13.0, 0.155, 4.85, 6.0, 0.02, 5.7, 0xd8d3c9); // Garage concrete
    addBox(8.0, 0.16, 2.65, 4.0, 0.02, 1.3, 0xe8e0d5);  // Front porch
    // SPC Light Oak Wood Floors (Office, Storage, Master Bedroom)
    addBox(4.0, 0.16, 5.25, 3.9, 0.02, 3.85, 0xdfc198);  // Home Office
    addBox(4.0, 0.16, 10.45, 3.9, 0.02, 3.4, 0xdfc198);  // Storage
    addBox(12.15, 0.16, 9.95, 4.2, 0.02, 4.4, 0xdfc198); // Master Bedroom
    // Living & Dining Cream Marble Granitile
    addBox(8.0, 0.16, 6.75, 3.9, 0.02, 6.8, 0xf4efe6);
    // Kitchen & Bathrooms Non-slip Tile
    addBox(8.0, 0.16, 11.2, 3.9, 0.02, 1.9, 0xe5e0d8);   // Kitchen
    addBox(3.4, 0.16, 7.95, 2.75, 0.02, 1.45, 0xe2e8f0); // Bath 2
    addBox(15.15, 0.16, 10.7, 1.65, 0.02, 2.9, 0xe2e8f0);// Bath 1
    // Laundry Apron
    addBox(8.0, 0.04, 12.85, 4.0, 0.08, 1.3, 0xe6e1d8);

    // Walls (Height 3.0m, bright warm white)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    SOLID_WALLS.forEach((wall) => {
      const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
      const cx = (wall.x1 + wall.x2) / 2;
      const cz = (wall.y1 + wall.y2) / 2;
      const ang = Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 3.0, 0.15), wallMat);
      mesh.position.set(cx, 1.65, cz);
      mesh.rotation.y = -ang;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });

    // Living Room Wood Slat Accent Wall (TV Wall)
    for (let sz = 4.2; sz <= 6.7; sz += 0.18) {
      addBox(9.88, 1.65, sz, 0.04, 2.8, 0.07, 0xc99c6b);
    }
    // TV Screens (Living & Master)
    addBox(9.84, 1.75, 5.45, 0.06, 0.95, 1.65, 0x1c1917, { roughness: 0.3, metalness: 0.4 });
    addBox(12.0, 1.65, 7.82, 1.45, 0.82, 0.06, 0x1c1917, { roughness: 0.3, metalness: 0.4 });

    // Glass Sliding Doors with Light Oak Frames
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.38,
      roughness: 0.15,
      metalness: 0.1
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
      // Top track header
      addBox(cx, 2.6, cz, len, 0.12, 0.1, 0xb88b58, { rotY: -ang });
    });

    // Detailed Furniture
    // Living Room: Cream Sofa + Cushions + Coffee Table + Rug
    addBox(7.7, 0.18, 5.4, 2.4, 0.02, 2.6, 0xeae4d7); // Rug
    addBox(7.15, 0.45, 5.4, 0.9, 0.42, 2.3, 0xf3ede2, { castShadow: true }); // Sofa base
    addBox(6.8, 0.72, 5.4, 0.22, 0.55, 2.3, 0xe7dfd1, { castShadow: true }); // Sofa back
    addBox(8.2, 0.36, 5.4, 0.75, 0.36, 1.15, 0xc99c6b, { castShadow: true }); // Coffee table
    addBox(9.6, 0.42, 5.45, 0.42, 0.5, 2.4, 0xc99c6b, { castShadow: true }); // TV Console

    // Dining Room: Light Oak Table + 6 Chairs + Pendant Lights
    addBox(8.05, 0.54, 7.9, 1.65, 0.06, 0.95, 0xd4a373, { castShadow: true }); // Table top
    addBox(7.45, 0.3, 7.55, 0.08, 0.48, 0.08, 0xb88b58);
    addBox(8.65, 0.3, 7.55, 0.08, 0.48, 0.08, 0xb88b58);
    addBox(7.45, 0.3, 8.25, 0.08, 0.48, 0.08, 0xb88b58);
    addBox(8.65, 0.3, 8.25, 0.08, 0.48, 0.08, 0xb88b58);
    [7.55, 8.05, 8.55].forEach((cx) => {
      addBox(cx, 0.42, 7.2, 0.4, 0.48, 0.38, 0xe7dfd1);
      addBox(cx, 0.42, 8.6, 0.4, 0.48, 0.38, 0xe7dfd1);
    });

    // Kitchen L-Counter + Hob + Sink
    addBox(6.45, 0.55, 11.2, 0.65, 0.85, 1.85, 0xfaf7f2, { castShadow: true });
    addBox(7.75, 0.55, 11.82, 2.0, 0.85, 0.65, 0xfaf7f2, { castShadow: true });
    addBox(6.45, 0.99, 11.2, 0.68, 0.05, 1.88, 0xd6d3cd);
    addBox(7.75, 0.99, 11.82, 2.04, 0.05, 0.68, 0xd6d3cd);
    addBox(6.45, 1.03, 11.0, 0.45, 0.04, 0.65, 0x27272a); // Stove

    // Master Bedroom: Bed + Headboard + Pillows + Wardrobe 2.85m
    addBox(11.85, 0.38, 10.95, 2.0, 0.42, 2.1, 0xfaf7f2, { castShadow: true });
    addBox(11.85, 0.72, 11.95, 2.1, 0.95, 0.14, 0xd4a373);
    addBox(11.4, 0.62, 11.65, 0.65, 0.14, 0.4, 0xffffff);
    addBox(12.3, 0.62, 11.65, 0.65, 0.14, 0.4, 0xffffff);
    addBox(11.85, 0.42, 10.55, 2.02, 0.44, 1.2, 0xa8a29e); // Blanket
    addBox(13.9, 1.35, 10.68, 0.7, 2.4, 2.85, 0xc49a6c, { castShadow: true }); // Wardrobe
    addBox(11.95, 0.42, 7.95, 1.8, 0.55, 0.35, 0xc49a6c); // Master TV Console

    // Home Office: Desk + Chair + Full-height Bookshelf
    addBox(4.15, 0.52, 5.05, 1.6, 0.75, 0.75, 0xd4a373, { castShadow: true });
    addBox(4.15, 0.98, 4.9, 0.65, 0.38, 0.04, 0x1e293b); // Monitor
    addBox(4.15, 0.52, 5.65, 0.55, 0.75, 0.55, 0x78716c); // Chair
    addBox(2.3, 1.35, 5.25, 0.45, 2.4, 3.6, 0xc49a6c, { castShadow: true }); // Bookshelf

    // Storage Room: Washing Machine + Rack
    addBox(5.48, 0.6, 11.58, 0.72, 0.9, 0.72, 0xffffff, { castShadow: true });
    addBox(2.4, 1.15, 10.4, 0.5, 2.0, 2.8, 0xd6cfc2, { castShadow: true });

    // 2 Parked Cars in Garage
    const addCar = (cx, cz, bodyCol) => {
      addBox(cx, 0.42, cz, 1.82, 0.55, 4.15, bodyCol, { roughness: 0.25, metalness: 0.35, castShadow: true });
      addBox(cx, 0.85, cz + 0.15, 1.55, 0.45, 2.1, bodyCol, { roughness: 0.25, metalness: 0.35, castShadow: true });
      addBox(cx, 0.86, cz + 0.15, 1.58, 0.34, 1.85, 0x334155, { roughness: 0.1, metalness: 0.5 }); // Windows
    };
    addCar(11.6, 4.65, 0xf8fafc); // White sedan
    addCar(14.3, 4.75, 0xcbd5e1); // Silver SUV

    // Open Porch & Garage Structural Columns + Warm Fascia Beams
    [
      [6.0, 2.0],
      [10.0, 2.0],
      [16.0, 2.0],
      [16.0, 3.3]
    ].forEach(([cx, cz]) => {
      addBox(cx, 1.75, cz, 0.26, 3.5, 0.26, 0xffffff, { castShadow: true });
    });
    // Porch & Garage Top Beams + Warm Wood Soffit Ceiling
    addBox(11.0, 3.45, 2.0, 10.26, 0.32, 0.26, 0xffffff);
    addBox(16.0, 3.45, 4.85, 0.26, 0.32, 5.7, 0xffffff);
    addBox(11.0, 3.32, 2.65, 10.0, 0.08, 1.3, 0xd4a373); // Warm wood porch ceiling

    // Solid Wooden Main Front Door
    addBox(8.0, 1.35, 3.3, 1.6, 2.4, 0.18, 0x9c6635, { castShadow: true });

    // SW Water Tank & Pump
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 1.35, 16),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
    );
    tank.position.set(0.78, 0.68, 13.62);
    tank.castShadow = true;
    scene.add(tank);
    addBox(1.54, 0.23, 13.64, 0.42, 0.45, 0.42, 0xf59e0b, { castShadow: true });

    // Semi-transparent Rectangular Hip Roof (Fits 14.0 x 10.2m house + 0.85m eaves)
    const roofGroup = new THREE.Group();
    const roofMesh = new THREE.Mesh(
      new THREE.ConeGeometry(10.6, 2.35, 4),
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        roughness: 0.6
      })
    );
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.scale.set(1.06, 1.0, 0.82);
    roofGroup.add(roofMesh);
    roofGroup.position.set(9.0, 4.65, 7.1);
    scene.add(roofGroup);
    roofRef.current = roofGroup;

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
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: nodeColor, emissiveIntensity: 0.4 })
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
        ring.position.y = 0.18;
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
          const floorLocalY = -(mountY - 0.18);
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
        className={`w-full ${heightClass} rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing bg-[#EAF2F8]`}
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
