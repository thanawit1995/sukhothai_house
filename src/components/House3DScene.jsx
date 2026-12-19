import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Focus } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  SOLID_WALLS,
  GLASS_DOORS,
  MODEL_SPECS,
  computeOccludedFOVPoints,
  getDetectingCameras
} from '../data/housePlanData';

function createProceduralTexture(type, maxAniso = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (type === 'wood') {
    ctx.fillStyle = '#dec096';
    ctx.fillRect(0, 0, 512, 512);
    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 160;
      const tone = ((row * 17) % 15) - 7;
      ctx.fillStyle = `rgb(${222 + tone}, ${191 + tone}, ${149 + tone})`;
      ctx.fillRect(0, y, 512, plankH);
      for (let g = 0; g < 16; g++) {
        ctx.strokeStyle = g % 3 === 0 ? 'rgba(130, 92, 52, 0.10)' : 'rgba(255, 240, 215, 0.08)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y + 3 + g * 3.8);
        ctx.bezierCurveTo(170, y + 1 + g * 3.8, 340, y + 5 + g * 3.8, 512, y + 3 + g * 3.8);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(115, 80, 46, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((offset + 256) % 512, y);
      ctx.lineTo((offset + 256) % 512, y + plankH);
      ctx.stroke();
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(195, 182, 162, 0.20)' : 'rgba(220, 210, 195, 0.24)';
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo((i * 41) % 512, 0);
      ctx.bezierCurveTo((i * 73) % 512, 160, (i * 29 + 180) % 512, 340, (i * 53 + 90) % 512, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(182, 172, 158, 0.30)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  } else if (type === 'stucco') {
    ctx.fillStyle = '#fbf9f4';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      const sx = (i * 97) % 512;
      const sy = (i * 193) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 200, 185, 0.14)' : 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else if (type === 'paver') {
    ctx.fillStyle = '#dad4ca';
    ctx.fillRect(0, 0, 512, 512);
    const bh = 32;
    const bw = 64;
    for (let r = 0; r < 16; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c < 9; c++) {
        const shade = ((r * 7 + c * 13) % 13) - 6;
        ctx.fillStyle = `rgb(${216 + shade}, ${210 + shade}, ${200 + shade})`;
        ctx.fillRect(c * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
      }
    }
  } else if (type === 'grass') {
    ctx.fillStyle = '#89b86c';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4500; i++) {
      const gx = (i * 73) % 512;
      const gy = (i * 137) % 512;
      const mod = i % 3;
      ctx.fillStyle =
        mod === 0
          ? 'rgba(105, 160, 78, 0.34)'
          : mod === 1
          ? 'rgba(170, 210, 128, 0.28)'
          : 'rgba(78, 125, 58, 0.22)';
      ctx.fillRect(gx, gy, 3, 7);
    }
  } else if (type === 'roof') {
    ctx.fillStyle = '#474e57';
    ctx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 24) {
      const grad = ctx.createLinearGradient(x, 0, x + 24, 0);
      grad.addColorStop(0, 'rgba(18, 22, 28, 0.32)');
      grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.14)');
      grad.addColorStop(0.7, 'rgba(30, 36, 44, 0.15)');
      grad.addColorStop(1, 'rgba(15, 18, 24, 0.36)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 24, 512);
    }
    for (let y = 0; y < 512; y += 48) {
      ctx.fillStyle = 'rgba(12, 16, 22, 0.28)';
      ctx.fillRect(0, y, 512, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(0, y + 4, 512, 2);
    }
  } else if (type === 'tile_bath') {
    ctx.fillStyle = '#e7ecee';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(160, 174, 184, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 85) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// Build an exact 4-slope rectangular Hip Roof with proper world-scaled UVs
function buildHipRoofGeometry(xMin, xMax, zMin, zMax, yEaves, yRidge) {
  const zMid = (zMin + zMax) / 2;
  const halfD = (zMax - zMin) / 2;
  const xR1 = xMin + halfD;
  const xR2 = xMax - halfD;

  const positions = [];
  const uvs = [];

  const pushTri = (a, b, c, uvA, uvB, uvC) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...uvA, ...uvB, ...uvC);
  };

  const nw = [xMin, yEaves, zMin];
  const ne = [xMax, yEaves, zMin];
  const se = [xMax, yEaves, zMax];
  const sw = [xMin, yEaves, zMax];
  const rW = [xR1, yRidge, zMid];
  const rE = [xR2, yRidge, zMid];

  const slopeLen = Math.hypot(halfD, yRidge - yEaves);
  const uScale = 0.35;
  const vScale = 0.35;

  // North slope
  pushTri(
    nw, rW, ne,
    [xMin * uScale, 0], [xR1 * uScale, slopeLen * vScale], [xMax * uScale, 0]
  );
  pushTri(
    ne, rW, rE,
    [xMax * uScale, 0], [xR1 * uScale, slopeLen * vScale], [xR2 * uScale, slopeLen * vScale]
  );

  // South slope
  pushTri(
    se, rE, sw,
    [xMax * uScale, 0], [xR2 * uScale, slopeLen * vScale], [xMin * uScale, 0]
  );
  pushTri(
    sw, rE, rW,
    [xMin * uScale, 0], [xR2 * uScale, slopeLen * vScale], [xR1 * uScale, slopeLen * vScale]
  );

  // West slope
  pushTri(
    sw, rW, nw,
    [zMax * uScale, 0], [zMid * uScale, slopeLen * vScale], [zMin * uScale, 0]
  );

  // East slope
  pushTri(
    ne, rE, se,
    [zMin * uScale, 0], [zMid * uScale, slopeLen * vScale], [zMax * uScale, 0]
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// Create an extruded curved Japandi archway header
function createArchHeaderGeometry(w, h, archR, depth) {
  const hw = w / 2;
  const r = Math.min(archR, hw - 0.05, h - 0.05);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, h);
  shape.lineTo(hw, h);
  shape.lineTo(hw, 0);
  shape.lineTo(r, 0);
  shape.absarc(0, 0, r, 0, Math.PI, false);
  shape.lineTo(-hw, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 24
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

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
  const dialogRef = useRef(null);
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const camera3DRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const roofRef = useRef(null);
  const roofMatRef = useRef(null);
  const wallsGroupRef = useRef(null);
  const dynamicGroupRef = useRef(null);
  const rafRef = useRef(null);
  const usedNativeFsRef = useRef(false);
  const isFullscreenRef = useRef(false);
  const prevLandscapeRef = useRef(
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : true
  );

  const [roofOverride, setRoofOverride] = useState(null);
  const localShowRoof = roofOverride ?? showRoof;
  const [showWalls, setShowWalls] = useState(true);
  const [dragMode, setDragMode] = useState('orbit'); // 'orbit' | 'pan'
  const [isFullscreen, setIsFullscreen] = useState(false);

  const povRef = useRef(povMode);
  useEffect(() => {
    povRef.current = povMode;
  }, [povMode]);

  const fitCameraToViewport = useCallback((cw, ch) => {
    const cam3D = camera3DRef.current;
    const controls = controlsRef.current;
    if (!cam3D || !controls || cw <= 0 || ch <= 0) return;

    const R = 9.8;
    const vFovRad = THREE.MathUtils.degToRad(44);
    const aspect = Math.max(0.35, cw / ch);
    const dV = R / Math.sin(vFovRad / 2);
    const hFovHalf = Math.atan(Math.tan(vFovRad / 2) * aspect);
    const dH = R / Math.sin(hFovHalf);
    const fitDist = THREE.MathUtils.clamp(Math.max(dV, dH) * 1.04, 18, 56);

    const viewDir = new THREE.Vector3(0.457, 0.524, -0.719).normalize();
    controls.target.set(10.5, 1.0, 7.0);
    cam3D.aspect = cw / ch;
    cam3D.updateProjectionMatrix();
    cam3D.position.copy(controls.target).addScaledVector(viewDir, fitDist);
    controls.update();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdcebf7);
    scene.fog = new THREE.FogExp2(0xdcebf7, 0.0055);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const cam3D = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
    camera3DRef.current = cam3D;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Image-Based Lighting (PMREM RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;

    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 8;
    const woodTex = createProceduralTexture('wood', maxAniso);
    woodTex.repeat.set(3, 3);
    const marbleTex = createProceduralTexture('marble', maxAniso);
    marbleTex.repeat.set(3, 5);
    const stuccoTex = createProceduralTexture('stucco', maxAniso);
    stuccoTex.repeat.set(4, 2);
    const paverTex = createProceduralTexture('paver', maxAniso);
    paverTex.repeat.set(4, 4);
    const grassTex = createProceduralTexture('grass', maxAniso);
    grassTex.repeat.set(7, 9);
    const roofTex = createProceduralTexture('roof', maxAniso);
    const bathTileTex = createProceduralTexture('tile_bath', maxAniso);
    bathTileTex.repeat.set(2, 3);

    // Architectural Daylight Lighting
    scene.add(new THREE.HemisphereLight(0xf0f7ff, 0xc7bea9, 0.95));

    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.85);
    sunLight.position.set(24, 32, -16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fillLight.position.set(-16, 18, 22);
    scene.add(fillLight);

    const livingLight = new THREE.PointLight(0xffe7ba, 2.2, 12, 1.6);
    livingLight.position.set(8.0, 2.75, 6.2);
    scene.add(livingLight);
    const masterLight = new THREE.PointLight(0xffe7ba, 1.6, 10, 1.6);
    masterLight.position.set(12.2, 2.75, 9.8);
    scene.add(masterLight);

    const wallsGroup = new THREE.Group();
    scene.add(wallsGroup);
    wallsGroupRef.current = wallsGroup;

    const addBox = (parent, x, y, z, bw, bh, bd, col, opts = {}) => {
      const mat = opts.physical
        ? new THREE.MeshPhysicalMaterial({
            color: col,
            map: opts.map ?? null,
            roughness: opts.roughness ?? 0.35,
            metalness: opts.metalness ?? 0.05,
            clearcoat: opts.clearcoat ?? 0.3,
            transparent: opts.transparent ?? false,
            opacity: opts.opacity ?? 1
          })
        : new THREE.MeshStandardMaterial({
            color: col,
            map: opts.map ?? null,
            roughness: opts.roughness ?? 0.78,
            metalness: opts.metalness ?? 0.04,
            transparent: opts.transparent ?? false,
            opacity: opts.opacity ?? 1,
            ...(opts.emissive ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 0.4 } : {})
          });
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      if (opts.rotY) m.rotation.y = opts.rotY;
      m.castShadow = opts.castShadow ?? false;
      m.receiveShadow = opts.receiveShadow ?? true;
      parent.add(m);
      return m;
    };

    // ===================== 1. SITE, ROAD, PAVERS & LANDSCAPING =====================
    const surround = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({ color: 0xd4dfca, roughness: 0.96 })
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.set(13, -0.06, 7);
    surround.receiveShadow = true;
    scene.add(surround);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 7.2),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(13.1, -0.02, -3.7);
    road.receiveShadow = true;
    scene.add(road);
    addBox(scene, 13.1, 0.03, -0.1, 26.5, 0.12, 0.22, 0xd6d3cd);
    for (let rx = -4; rx <= 30; rx += 3.4) {
      addBox(scene, rx, -0.01, -3.7, 1.7, 0.01, 0.14, 0xfef3c7, { roughness: 0.7 });
    }

    const gravel = new THREE.Mesh(
      new THREE.PlaneGeometry(16.0, 14.52),
      new THREE.MeshStandardMaterial({ color: 0xe4dfd6, roughness: 0.92 })
    );
    gravel.rotation.x = -Math.PI / 2;
    gravel.position.set(8.0, 0.0, 7.26);
    gravel.receiveShadow = true;
    scene.add(gravel);

    addBox(scene, 13.0, 0.02, 1.0, 6.0, 0.04, 2.0, 0xffffff, { map: paverTex, roughness: 0.85 });

    const garden = new THREE.Mesh(
      new THREE.PlaneGeometry(10.22, 14.45),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })
    );
    garden.rotation.x = -Math.PI / 2;
    garden.position.set(21.11, 0.01, 7.22);
    garden.receiveShadow = true;
    scene.add(garden);

    addBox(scene, 17.35, 0.07, 9.6, 2.2, 0.12, 3.6, 0xc79a6b, { map: woodTex, roughness: 0.75, castShadow: true });
    addBox(scene, 17.5, 0.42, 9.6, 0.55, 0.08, 1.6, 0xb88655, { castShadow: true });
    addBox(scene, 17.5, 0.22, 9.0, 0.45, 0.34, 0.08, 0x3f3f46);
    addBox(scene, 17.5, 0.22, 10.2, 0.45, 0.34, 0.08, 0x3f3f46);
    for (let i = 0; i < 6; i++) {
      addBox(scene, 18.8 + i * 0.95, 0.025, 8.8 - i * 0.42, 0.68, 0.04, 0.48, 0xe7e2d8, { roughness: 0.82 });
    }

    const addTree = (tx, tz, scale = 1) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.10 * scale, 0.17 * scale, 2.0 * scale, 20),
        new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.92 })
      );
      trunk.position.set(tx, 1.0 * scale, tz);
      trunk.castShadow = true;
      scene.add(trunk);

      const leafCols = [0x5d9349, 0x6ea657, 0x7eb664];
      [
        [0, 2.45, 0, 1.05, 0],
        [-0.6, 2.05, 0.4, 0.82, 1],
        [0.62, 2.1, -0.35, 0.86, 2],
        [0.15, 2.85, 0.25, 0.72, 1],
        [-0.35, 2.25, -0.5, 0.74, 0]
      ].forEach(([ox, oy, oz, r, ci]) => {
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(r * scale, 24, 18),
          new THREE.MeshStandardMaterial({ color: leafCols[ci], roughness: 0.84 })
        );
        crown.position.set(tx + ox * scale, oy * scale, tz + oz * scale);
        crown.castShadow = true;
        crown.receiveShadow = true;
        scene.add(crown);
      });
    };
    addTree(23.8, 2.8, 1.15);
    addTree(24.4, 7.6, 1.0);
    addTree(23.6, 11.9, 1.25);
    addTree(18.5, 12.8, 0.88);

    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x5c8f4b, roughness: 0.88 });
    [
      [16.6, 6.8], [16.6, 7.5], [16.6, 11.7], [16.6, 12.2],
      [19.2, 0.65], [20.1, 0.65], [21.0, 0.65], [21.9, 0.65],
      [3.0, 0.65], [4.0, 0.65], [5.0, 0.65]
    ].forEach(([bx, bz], i) => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.36 + (i % 2) * 0.08, 16, 12), shrubMat);
      sh.scale.set(1.2, 0.8, 1.1);
      sh.position.set(bx, 0.26, bz);
      sh.castShadow = true;
      scene.add(sh);
    });

    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, map: stuccoTex, roughness: 0.82 });
    const addSolidFence = (x, z, len, rotY) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.85, 0.16), fenceMat);
      m.position.set(x, 0.925, z);
      m.rotation.y = rotY;
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    };
    addSolidFence(0, 7.26, 14.52, Math.PI / 2);
    addSolidFence(26.22, 7.22, 14.45, Math.PI / 2);
    addSolidFence(13.11, 14.48, 26.22, 0);

    addBox(scene, 5.0, 0.28, 0, 10.0, 0.56, 0.18, 0xf4f0e8, { map: stuccoTex, castShadow: true });
    addBox(scene, 21.11, 0.28, 0, 10.22, 0.56, 0.18, 0xf4f0e8, { map: stuccoTex, castShadow: true });
    for (let sx = 0.35; sx <= 9.65; sx += 0.34) {
      addBox(scene, sx, 1.06, 0, 0.07, 0.96, 0.05, 0xc49562, { castShadow: true });
    }
    for (let sx = 16.35; sx <= 25.85; sx += 0.34) {
      addBox(scene, sx, 1.06, 0, 0.07, 0.96, 0.05, 0xc49562, { castShadow: true });
    }
    [0.08, 5.0, 9.92, 16.08, 21.1, 26.14].forEach((px) => {
      addBox(scene, px, 0.85, 0, 0.36, 1.72, 0.36, 0xf4f0e8, { castShadow: true });
      addBox(scene, px, 1.73, 0, 0.42, 0.06, 0.42, 0x78716c);
      addBox(scene, px, 1.32, -0.2, 0.1, 0.22, 0.06, 0x27272a);
      addBox(scene, px, 1.32, -0.22, 0.06, 0.14, 0.03, 0xfef08a, { emissive: 0xfde047, emissiveIntensity: 1.0 });
    });

    addBox(scene, 13.0, 0.04, -0.15, 6.2, 0.04, 0.12, 0x52525b);
    addBox(scene, 13.0, 1.52, -0.15, 5.95, 0.08, 0.08, 0x27272a);
    addBox(scene, 13.0, 0.14, -0.15, 5.95, 0.08, 0.08, 0x27272a);
    addBox(scene, 10.05, 0.83, -0.15, 0.08, 1.46, 0.08, 0x27272a);
    addBox(scene, 15.95, 0.83, -0.15, 0.08, 1.46, 0.08, 0x27272a);
    for (let gx = 10.22; gx <= 15.8; gx += 0.22) {
      addBox(scene, gx, 0.83, -0.15, 0.10, 1.32, 0.04, 0xb88652, { castShadow: true });
    }

    // ===================== 2. HOUSE SLAB, PLINTH & ROOM FLOORS =====================
    addBox(scene, 9.0, 0.12, 7.1, 14.08, 0.24, 10.28, 0xd1ccc2, { receiveShadow: true });
    addBox(scene, 9.0, 0.32, 7.1, 13.98, 0.18, 10.18, 0xf6f2ea, { receiveShadow: true });
    addBox(scene, 13.0, 0.14, 4.85, 6.02, 0.24, 5.72, 0xffffff, { map: paverTex, roughness: 0.85, receiveShadow: true });
    addBox(scene, 8.0, 0.34, 2.65, 4.0, 0.18, 1.3, 0xeae1d3, { roughness: 0.72 });
    addBox(scene, 8.0, 0.21, 1.88, 2.4, 0.12, 0.30, 0xd8c9b4);
    addBox(scene, 8.0, 0.09, 1.58, 2.4, 0.12, 0.30, 0xd8c9b4);

    const fy = 0.415;
    addBox(scene, 4.0, fy, 5.25, 3.92, 0.02, 3.84, 0xffffff, { map: woodTex, roughness: 0.65 });
    addBox(scene, 4.0, fy, 10.45, 3.92, 0.02, 3.44, 0xffffff, { map: woodTex, roughness: 0.65 });
    addBox(scene, 12.15, fy, 9.95, 4.24, 0.02, 4.44, 0xffffff, { map: woodTex, roughness: 0.65 });
    addBox(scene, 15.15, fy, 8.45, 1.66, 0.02, 1.46, 0xffffff, { map: woodTex, roughness: 0.65 });
    addBox(scene, 8.0, fy, 6.25, 3.92, 0.02, 5.84, 0xffffff, {
      map: marbleTex,
      physical: true,
      roughness: 0.28,
      clearcoat: 0.45
    });
    addBox(scene, 8.0, fy - 0.01, 10.7, 3.92, 0.02, 2.94, 0xffffff, { map: bathTileTex, roughness: 0.7 });
    addBox(scene, 3.4, fy - 0.01, 7.95, 2.74, 0.02, 1.44, 0xffffff, { map: bathTileTex, roughness: 0.65 });
    addBox(scene, 15.15, fy - 0.01, 10.7, 1.64, 0.02, 2.94, 0xffffff, { map: bathTileTex, roughness: 0.65 });

    // Rear Original Laundry Apron (4.0 x 1.3m) + Back Door Concrete Step
    addBox(scene, 8.0, 0.08, 12.85, 4.0, 0.14, 1.3, 0xded9cf, { roughness: 0.85, receiveShadow: true });
    addBox(scene, 9.45, 0.24, 12.42, 1.15, 0.16, 0.38, 0xd1ccc2);

    // Permanent Wall-Footprint Strips (visible even when walls are hidden)
    SOLID_WALLS.forEach((wall) => {
      const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
      const cx = (wall.x1 + wall.x2) / 2;
      const cz = (wall.y1 + wall.y2) / 2;
      const ang = Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1);
      addBox(scene, cx, fy + 0.02, cz, len, 0.04, 0.15, 0xc7bfb2, { rotY: -ang });
    });

    // ===================== 3. WALLS, DOORS (INCL. BACK DOOR), WINDOWS & ARCHES =====================
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfcfaf5, map: stuccoTex, roughness: 0.86 });
    const wallH = 3.0;
    const wallBaseY = 0.42;

    const addWallSegment = (x1, z1, x2, z2, h = wallH, baseY = wallBaseY) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.02) return;
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const ang = Math.atan2(z2 - z1, x2 - x1);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.16), wallMat);
      m.position.set(cx, baseY + h / 2, cz);
      m.rotation.y = -ang;
      m.castShadow = true;
      m.receiveShadow = true;
      wallsGroup.add(m);
    };

    SOLID_WALLS.forEach((wSeg) => {
      if (wSeg.y1 === 3.3 && wSeg.y2 === 3.3 && wSeg.x1 === 6.0 && wSeg.x2 === 10.0) {
        addWallSegment(6.0, 3.3, 7.2, 3.3);
        addWallSegment(8.8, 3.3, 10.0, 3.3);
        addWallSegment(7.2, 3.3, 8.8, 3.3, 0.6, wallBaseY + 2.4);
        return;
      }
      if (wSeg.y1 === 12.2 && wSeg.y2 === 12.2 && wSeg.x1 === 2.0 && wSeg.x2 === 16.0) {
        addWallSegment(2.0, 12.2, 9.0, 12.2);
        addWallSegment(9.9, 12.2, 16.0, 12.2);
        addWallSegment(9.0, 12.2, 9.9, 12.2, 0.85, wallBaseY + 2.15);
        return;
      }
      addWallSegment(wSeg.x1, wSeg.y1, wSeg.x2, wSeg.y2);
    });

    addWallSegment(10.0, 7.95, 10.0, 8.75, 0.9, wallBaseY + 2.1);
    addWallSegment(14.5, 9.2, 15.25, 9.2, 0.9, wallBaseY + 2.1);
    addWallSegment(4.8, 7.85, 4.8, 8.55, 0.9, wallBaseY + 2.1);
    addWallSegment(4.95, 8.7, 5.75, 8.7, 0.9, wallBaseY + 2.1);

    const archHallGeo = createArchHeaderGeometry(1.5, 0.95, 0.7, 0.16);
    const archHall = new THREE.Mesh(archHallGeo, wallMat);
    archHall.rotation.y = Math.PI / 2;
    archHall.position.set(6.0, wallBaseY + 2.05, 7.95);
    archHall.castShadow = true;
    wallsGroup.add(archHall);

    // Main Front Entrance Door (Double Oak Door)
    addBox(wallsGroup, 8.0, wallBaseY + 2.4, 3.3, 1.66, 0.08, 0.20, 0x6b4423);
    addBox(wallsGroup, 7.2, wallBaseY + 1.2, 3.3, 0.07, 2.4, 0.20, 0x6b4423);
    addBox(wallsGroup, 8.8, wallBaseY + 1.2, 3.3, 0.07, 2.4, 0.20, 0x6b4423);
    addBox(wallsGroup, 7.62, wallBaseY + 1.18, 3.3, 0.76, 2.34, 0.07, 0x9c6635, { castShadow: true });
    addBox(wallsGroup, 8.38, wallBaseY + 1.18, 3.3, 0.76, 2.34, 0.07, 0x9c6635, { castShadow: true });
    addBox(wallsGroup, 7.92, wallBaseY + 1.12, 3.22, 0.03, 0.75, 0.04, 0x18181b);
    addBox(wallsGroup, 8.08, wallBaseY + 1.12, 3.22, 0.03, 0.75, 0.04, 0x18181b);

    // Back Door (ประตูหลังบ้าน ประตู 5 จากห้องครัวออกลานซักล้าง at x=9.45, z=12.2)
    const backDoorX = 9.45;
    const backDoorZ = 12.2;
    addBox(wallsGroup, backDoorX, wallBaseY + 2.15, backDoorZ, 0.94, 0.06, 0.20, 0xe7e5e4);
    addBox(wallsGroup, backDoorX - 0.45, wallBaseY + 1.075, backDoorZ, 0.06, 2.15, 0.20, 0xe7e5e4);
    addBox(wallsGroup, backDoorX + 0.45, wallBaseY + 1.075, backDoorZ, 0.06, 2.15, 0.20, 0xe7e5e4);
    addBox(wallsGroup, backDoorX, wallBaseY + 1.06, backDoorZ, 0.84, 2.10, 0.06, 0xfafaf9, { castShadow: true });
    addBox(wallsGroup, backDoorX, wallBaseY + 1.55, backDoorZ, 0.52, 0.62, 0.08, 0xdbeafe, {
      physical: true,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55
    });
    addBox(wallsGroup, backDoorX - 0.30, wallBaseY + 0.98, backDoorZ + 0.06, 0.12, 0.03, 0.05, 0x94a3b8, { metalness: 0.8, roughness: 0.2 });
    addBox(wallsGroup, backDoorX - 0.30, wallBaseY + 0.98, backDoorZ - 0.06, 0.12, 0.03, 0.05, 0x94a3b8, { metalness: 0.8, roughness: 0.2 });
    addBox(wallsGroup, backDoorX + 0.65, wallBaseY + 2.05, backDoorZ + 0.11, 0.10, 0.24, 0.08, 0x27272a);
    addBox(wallsGroup, backDoorX + 0.65, wallBaseY + 2.05, backDoorZ + 0.15, 0.06, 0.16, 0.03, 0xfef08a, {
      emissive: 0xfde047,
      emissiveIntensity: 1.0
    });

    // Interior Swinging Doors
    const addInteriorDoor = (x, z, dw, rotY) => {
      const dg = new THREE.Group();
      dg.position.set(x, wallBaseY, z);
      dg.rotation.y = rotY;
      addBox(dg, dw / 2, 1.04, 0, dw, 2.08, 0.05, 0xc79a6b, { castShadow: true });
      addBox(dg, dw - 0.12, 0.96, 0.04, 0.1, 0.03, 0.04, 0x52525b, { metalness: 0.7, roughness: 0.25 });
      wallsGroup.add(dg);
    };
    addInteriorDoor(10.0, 7.95, 0.78, -Math.PI / 2 + 0.35);
    addInteriorDoor(14.5, 9.2, 0.72, -0.3);
    addInteriorDoor(4.8, 7.85, 0.68, Math.PI / 2 + 0.25);
    addInteriorDoor(4.95, 8.7, 0.76, -0.3);

    // Exterior Windows
    const glassPhysicalMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8f3ff,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.65,
      transparent: true,
      opacity: 0.48,
      reflectivity: 0.9
    });
    const addWindow = (wx, wy, wz, ww, wh, rotY = 0, frameCol = 0xb88652, arched = false) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.08, wh - 0.08, 0.04), glassPhysicalMat);
      wg.add(glass);
      addBox(wg, 0, -wh / 2, 0, ww + 0.04, 0.07, 0.22, frameCol);
      addBox(wg, -ww / 2, 0, 0, 0.07, wh, 0.22, frameCol);
      addBox(wg, ww / 2, 0, 0, 0.07, wh, 0.22, frameCol);
      if (arched) {
        const archCap = new THREE.Mesh(
          new THREE.TorusGeometry(ww / 2, 0.045, 10, 20, Math.PI),
          new THREE.MeshStandardMaterial({ color: frameCol, roughness: 0.65 })
        );
        archCap.position.set(0, wh / 2 - 0.02, 0);
        wg.add(archCap);
      } else {
        addBox(wg, 0, wh / 2, 0, ww + 0.04, 0.07, 0.22, frameCol);
      }
      addBox(wg, 0, 0, 0, 0.03, wh - 0.08, 0.08, frameCol);
      wallsGroup.add(wg);
    };

    [3.0, 4.0, 5.0].forEach((wx) => addWindow(wx, wallBaseY + 1.35, 3.3, 0.70, 2.15, 0, 0xb88652, true));
    addWindow(16.0, wallBaseY + 1.45, 8.45, 1.25, 1.75, Math.PI / 2, 0xb88652, false);
    addWindow(3.9, wallBaseY + 1.45, 12.2, 1.60, 1.55, 0, 0x27272a, false);
    addWindow(7.35, wallBaseY + 1.55, 12.2, 1.20, 1.15, 0, 0x27272a, false);
    addWindow(2.0, wallBaseY + 1.85, 7.95, 0.55, 0.95, Math.PI / 2, 0x27272a, false);
    addWindow(16.0, wallBaseY + 1.85, 10.9, 0.55, 0.95, Math.PI / 2, 0x27272a, false);
    addWindow(10.55, wallBaseY + 1.55, 12.2, 0.50, 1.55, 0, 0x27272a, false);
    addWindow(13.10, wallBaseY + 1.55, 12.2, 0.50, 1.55, 0, 0x27272a, false);

    // Glass Sliding Doors (Home Office 4-Panel + Kitchen 2-Panel)
    GLASS_DOORS.forEach((g, idx) => {
      const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
      const cx = (g.x1 + g.x2) / 2;
      const cz = (g.y1 + g.y2) / 2;
      const ang = Math.atan2(g.y2 - g.y1, g.x2 - g.x1);
      const frameCol = idx === 0 ? 0xb88652 : 0x27272a;
      const panels = idx === 0 ? 4 : 2;
      const dg = new THREE.Group();
      dg.position.set(cx, wallBaseY, cz);
      dg.rotation.y = -ang;

      const glass = new THREE.Mesh(new THREE.BoxGeometry(len, 2.32, 0.04), glassPhysicalMat);
      glass.position.y = 1.18;
      dg.add(glass);

      addBox(dg, 0, 2.38, 0, len + 0.06, 0.10, 0.12, frameCol);
      for (let p = 0; p <= panels; p++) {
        const px = -len / 2 + (len / panels) * p;
        addBox(dg, px, 1.18, 0, 0.05, 2.36, 0.08, frameCol);
      }
      wallsGroup.add(dg);
    });

    // Living Room Wood Slat Accent Wall & TVs
    for (let sz = 4.15; sz <= 6.75; sz += 0.14) {
      addBox(wallsGroup, 9.88, wallBaseY + 1.48, sz, 0.04, 2.92, 0.06, 0xc79560, { castShadow: true });
    }
    addBox(wallsGroup, 9.83, wallBaseY + 1.52, 5.45, 0.05, 0.95, 1.68, 0x111827, {
      physical: true,
      roughness: 0.12,
      metalness: 0.35,
      clearcoat: 0.8
    });
    addBox(wallsGroup, 11.95, wallBaseY + 1.48, 7.81, 1.45, 0.82, 0.05, 0x111827, {
      physical: true,
      roughness: 0.12,
      metalness: 0.35,
      clearcoat: 0.8
    });

    // Open Porch & Carport Arched Columns + Warm Wood Soffit + Sconces
    [
      [6.0, 2.0],
      [10.0, 2.0],
      [16.0, 2.0],
      [16.0, 4.85]
    ].forEach(([cx, cz]) => {
      addBox(wallsGroup, cx, 1.78, cz, 0.28, 3.55, 0.28, 0xfcfaf5, { map: stuccoTex, castShadow: true });
      if (cz === 2.0) {
        addBox(wallsGroup, cx, 2.15, cz - 0.16, 0.10, 0.26, 0.07, 0x27272a);
        addBox(wallsGroup, cx, 2.15, cz - 0.19, 0.07, 0.18, 0.02, 0xfef08a, {
          emissive: 0xfde047,
          emissiveIntensity: 1.1
        });
      }
    });
    const porchArch = new THREE.Mesh(createArchHeaderGeometry(3.76, 0.85, 0.45, 0.26), wallMat);
    porchArch.position.set(8.0, 2.7, 2.0);
    porchArch.castShadow = true;
    wallsGroup.add(porchArch);

    const garageArch = new THREE.Mesh(createArchHeaderGeometry(5.76, 0.85, 0.45, 0.26), wallMat);
    garageArch.position.set(13.0, 2.7, 2.0);
    garageArch.castShadow = true;
    wallsGroup.add(garageArch);

    const sideGarageArch = new THREE.Mesh(createArchHeaderGeometry(5.46, 0.85, 0.45, 0.26), wallMat);
    sideGarageArch.rotation.y = Math.PI / 2;
    sideGarageArch.position.set(16.0, 2.7, 4.85);
    sideGarageArch.castShadow = true;
    wallsGroup.add(sideGarageArch);

    addBox(wallsGroup, 8.0, 3.42, 2.65, 4.0, 0.08, 1.32, 0xd4a373, { map: woodTex });
    addBox(wallsGroup, 13.0, 3.42, 4.85, 6.0, 0.08, 5.72, 0xd4a373, { map: woodTex });
    [
      [7.2, 2.65], [8.8, 2.65], [11.6, 3.6], [14.4, 3.6], [11.6, 6.0], [14.4, 6.0]
    ].forEach(([lx, lz]) => {
      const led = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16),
        new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.2 })
      );
      led.position.set(lx, 3.37, lz);
      wallsGroup.add(led);
    });

    // ===================== 4. REALISTIC INTERIOR FURNITURE & CARS =====================
    const fl = wallBaseY;

    // Living Room
    addBox(scene, 7.8, fl + 0.015, 5.4, 2.45, 0.02, 2.75, 0xe8e0d2);
    addBox(scene, 7.12, fl + 0.22, 5.4, 0.92, 0.38, 2.35, 0xf2ece1, { castShadow: true });
    addBox(scene, 6.76, fl + 0.50, 5.4, 0.24, 0.58, 2.35, 0xe6ddd0, { castShadow: true });
    addBox(scene, 7.12, fl + 0.36, 4.28, 0.92, 0.32, 0.16, 0xe6ddd0);
    addBox(scene, 7.12, fl + 0.36, 6.52, 0.92, 0.32, 0.16, 0xe6ddd0);
    [4.68, 5.4, 6.12].forEach((pz, i) =>
      addBox(scene, 6.96, fl + 0.54, pz, 0.16, 0.30, 0.38, i === 1 ? 0xc79560 : 0xd9cbb8)
    );
    const coffeeTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.05, 32),
      new THREE.MeshPhysicalMaterial({ color: 0xfaf7f2, map: marbleTex, roughness: 0.2, clearcoat: 0.6 })
    );
    coffeeTop.position.set(8.22, fl + 0.38, 5.4);
    coffeeTop.castShadow = true;
    scene.add(coffeeTop);
    const coffeeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.36, 20),
      new THREE.MeshStandardMaterial({ color: 0xb88652, roughness: 0.7 })
    );
    coffeeBase.position.set(8.22, fl + 0.18, 5.4);
    scene.add(coffeeBase);
    addBox(scene, 9.56, fl + 0.26, 5.45, 0.42, 0.44, 2.45, 0xc79560, { map: woodTex, castShadow: true });
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.35, 18),
      new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.5 })
    );
    pot.position.set(9.45, fl + 0.18, 3.85);
    scene.add(pot);
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x528844, roughness: 0.8 })
    );
    foliage.position.set(9.45, fl + 0.72, 3.85);
    scene.add(foliage);

    // Dining Room (shifted slightly North for moved kitchen wall z=9.2)
    addBox(scene, 8.05, fl + 0.74, 7.75, 1.68, 0.06, 0.94, 0xd4a373, { map: woodTex, castShadow: true });
    [
      [7.35, 7.38], [8.75, 7.38], [7.35, 8.12], [8.75, 8.12]
    ].forEach(([lx, lz]) => addBox(scene, lx, fl + 0.36, lz, 0.07, 0.72, 0.07, 0xb88652));
    [7.52, 8.05, 8.58].forEach((cx) => {
      addBox(scene, cx, fl + 0.44, 7.02, 0.42, 0.08, 0.40, 0xefe9dd, { castShadow: true });
      addBox(scene, cx, fl + 0.68, 6.85, 0.42, 0.42, 0.07, 0xe7dfd1);
      addBox(scene, cx, fl + 0.22, 7.02, 0.34, 0.42, 0.34, 0xb88652);
      addBox(scene, cx, fl + 0.44, 8.48, 0.42, 0.08, 0.40, 0xefe9dd, { castShadow: true });
      addBox(scene, cx, fl + 0.68, 8.65, 0.42, 0.42, 0.07, 0xe7dfd1);
      addBox(scene, cx, fl + 0.22, 8.48, 0.34, 0.42, 0.34, 0xb88652);
    });
    [7.68, 8.42].forEach((lx) => {
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.20, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: 0xc79560, emissive: 0xfef08a, emissiveIntensity: 0.3 })
      );
      shade.position.set(lx, fl + 1.98, 7.75);
      scene.add(shade);
    });

    // Kitchen 4x3m (fridge moved to NW head of counter, washing machine moved to old fridge spot beside D5)
    addBox(scene, 6.42, fl + 0.43, 11.11, 0.64, 0.86, 2.02, 0xfaf7f2, { castShadow: true });
    addBox(scene, 7.05, fl + 0.43, 11.82, 1.90, 0.86, 0.64, 0xfaf7f2, { castShadow: true });
    addBox(scene, 6.42, fl + 0.88, 11.11, 0.68, 0.05, 2.06, 0xd8d3c9, { physical: true, roughness: 0.25 });
    addBox(scene, 7.05, fl + 0.88, 11.82, 1.94, 0.05, 0.68, 0xd8d3c9, { physical: true, roughness: 0.25 });
    addBox(scene, 6.42, fl + 0.92, 11.15, 0.46, 0.03, 0.68, 0x18181b, { physical: true, roughness: 0.1, clearcoat: 0.9 });
    addBox(scene, 7.38, fl + 0.91, 11.82, 0.84, 0.04, 0.44, 0x94a3b8, { metalness: 0.7, roughness: 0.25 });
    addBox(scene, 6.42, fl + 2.02, 11.15, 0.52, 0.34, 0.78, 0xcbd5e1, { metalness: 0.55, roughness: 0.25 });
    addBox(scene, 6.32, fl + 2.52, 11.15, 0.28, 0.68, 0.32, 0xcbd5e1, { metalness: 0.55, roughness: 0.25 });
    addBox(scene, 6.46, fl + 0.92, 9.68, 0.72, 1.84, 0.72, 0xe2e8f0, {
      physical: true,
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 0.5,
      castShadow: true
    });
    // Washing Machine (moved from Storage to old fridge spot beside D5)
    addBox(scene, 8.50, fl + 0.45, 11.74, 0.72, 0.88, 0.68, 0xfafaf9, { physical: true, roughness: 0.25, castShadow: true });
    const washerDoor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.4 })
    );
    washerDoor.rotation.x = Math.PI / 2;
    washerDoor.position.set(8.50, fl + 0.48, 11.39);
    scene.add(washerDoor);
    // Coffee Bar Cabinet (East wall inside kitchen)
    addBox(scene, 9.70, fl + 0.43, 10.65, 0.44, 0.86, 1.20, 0xf3ede2, { castShadow: true });
    addBox(scene, 9.70, fl + 0.88, 10.65, 0.48, 0.05, 1.24, 0xd4a373, { map: woodTex, castShadow: true });
    addBox(scene, 9.72, fl + 1.07, 10.42, 0.28, 0.34, 0.26, 0x27272a, { metalness: 0.45, roughness: 0.25 });

    // Bathrooms 1 & 2
    addBox(scene, 15.15, fl + 1.05, 10.65, 1.52, 2.1, 0.04, 0xd8f3ff, { physical: true, transparent: true, opacity: 0.38, roughness: 0.08 });
    addBox(scene, 14.72, fl + 0.55, 9.52, 0.74, 0.48, 0.46, 0xc79560, { map: woodTex, castShadow: true });
    addBox(scene, 14.72, fl + 0.82, 9.52, 0.44, 0.10, 0.34, 0xffffff, { physical: true, roughness: 0.15 });
    addBox(scene, 15.52, fl + 0.26, 9.65, 0.38, 0.42, 0.56, 0xffffff, { physical: true, roughness: 0.15 });
    addBox(scene, 15.52, fl + 0.58, 9.40, 0.38, 0.36, 0.18, 0xffffff, { physical: true, roughness: 0.15 });

    addBox(scene, 3.05, fl + 1.05, 7.95, 0.04, 2.1, 1.38, 0xd8f3ff, { physical: true, transparent: true, opacity: 0.38, roughness: 0.08 });
    addBox(scene, 3.85, fl + 0.55, 7.48, 0.74, 0.48, 0.42, 0xc79560, { map: woodTex, castShadow: true });
    addBox(scene, 3.85, fl + 0.82, 7.48, 0.42, 0.10, 0.32, 0xffffff, { physical: true, roughness: 0.15 });
    addBox(scene, 4.35, fl + 0.26, 8.32, 0.40, 0.42, 0.54, 0xffffff, { physical: true, roughness: 0.15 });

    // Master Bedroom
    addBox(scene, 11.85, fl + 0.015, 10.6, 2.8, 0.02, 2.6, 0xeae4d8);
    addBox(scene, 11.85, fl + 0.22, 10.95, 2.04, 0.40, 2.14, 0xfaf7f2, { castShadow: true });
    addBox(scene, 11.85, fl + 0.56, 11.98, 2.65, 1.05, 0.14, 0xd4a373, { map: woodTex, castShadow: true });
    addBox(scene, 10.62, fl + 0.24, 11.72, 0.45, 0.44, 0.42, 0xc79560);
    addBox(scene, 13.08, fl + 0.24, 11.72, 0.45, 0.44, 0.42, 0xc79560);
    addBox(scene, 11.42, fl + 0.48, 11.68, 0.68, 0.14, 0.40, 0xffffff);
    addBox(scene, 12.28, fl + 0.48, 11.68, 0.68, 0.14, 0.40, 0xffffff);
    addBox(scene, 11.85, fl + 0.26, 10.52, 2.08, 0.42, 1.28, 0xa8a29e);
    addBox(scene, 11.85, fl + 0.24, 9.55, 1.55, 0.40, 0.44, 0xf3ede2, { castShadow: true });
    // Small Wardrobe 1.00 m (North) + Main Wardrobe 2.00 m (South) along Bath 1 West Wall
    addBox(scene, 13.88, fl + 1.32, 9.70, 0.66, 2.62, 0.96, 0xd4a373, { map: woodTex, castShadow: true });
    addBox(scene, 13.88, fl + 1.32, 11.18, 0.66, 2.62, 1.96, 0xc79560, { map: woodTex, castShadow: true });
    // Dressing Table + Mirror + Stool in Bath 1 Alcove (East Wall)
    addBox(scene, 15.68, fl + 0.37, 8.32, 0.52, 0.74, 0.92, 0xede0c8, { map: woodTex, castShadow: true });
    addBox(scene, 15.92, fl + 1.25, 8.32, 0.04, 0.95, 0.72, 0xd8f3ff, { physical: true, roughness: 0.05 });
    addBox(scene, 15.16, fl + 0.22, 8.32, 0.36, 0.44, 0.36, 0x78716c);
    addBox(scene, 11.95, fl + 0.28, 7.98, 1.85, 0.52, 0.36, 0xc79560, { map: woodTex, castShadow: true });

    // Home Office: 2 Parallel Back-to-Back Desks Facing North-South
    addBox(scene, 4.25, fl + 0.72, 4.90, 1.60, 0.06, 0.70, 0xd4a373, { map: woodTex, castShadow: true });
    addBox(scene, 4.25, fl + 0.72, 5.60, 1.60, 0.06, 0.70, 0xd4a373, { map: woodTex, castShadow: true });
    addBox(scene, 3.52, fl + 0.36, 5.25, 0.08, 0.70, 1.36, 0x52525b);
    addBox(scene, 4.98, fl + 0.36, 5.25, 0.08, 0.70, 1.36, 0x52525b);
    addBox(scene, 4.25, fl + 0.98, 5.10, 0.80, 0.38, 0.04, 0x111827, { physical: true, roughness: 0.15 });
    addBox(scene, 4.25, fl + 0.98, 5.40, 0.80, 0.38, 0.04, 0x111827, { physical: true, roughness: 0.15 });
    // North Desk Chair (facing South)
    addBox(scene, 4.25, fl + 0.42, 4.25, 0.52, 0.10, 0.50, 0x78716c);
    addBox(scene, 4.25, fl + 0.78, 4.02, 0.48, 0.68, 0.08, 0x78716c);
    // South Desk Chair (facing North)
    addBox(scene, 4.25, fl + 0.42, 6.25, 0.52, 0.10, 0.50, 0x78716c);
    addBox(scene, 4.25, fl + 0.78, 6.48, 0.48, 0.68, 0.08, 0x78716c);
    addBox(scene, 2.30, fl + 1.32, 5.25, 0.45, 2.62, 3.65, 0xc79560, { map: woodTex, castShadow: true });

    // Storage Room (washer moved to kitchen)
    addBox(scene, 2.38, fl + 1.05, 10.75, 0.48, 2.08, 2.00, 0xd8cfc2, { map: woodTex, castShadow: true });

    // 2 Cars in Garage
    const addCar = (cx, cz, bodyCol) => {
      const carY = 0.26;
      addBox(scene, cx, carY + 0.44, cz, 1.84, 0.52, 4.22, bodyCol, {
        physical: true,
        roughness: 0.16,
        metalness: 0.45,
        clearcoat: 1.0,
        castShadow: true
      });
      addBox(scene, cx, carY + 0.88, cz + 0.22, 1.52, 0.46, 2.15, bodyCol, {
        physical: true,
        roughness: 0.16,
        metalness: 0.45,
        clearcoat: 1.0,
        castShadow: true
      });
      addBox(scene, cx, carY + 0.88, cz + 0.22, 1.56, 0.34, 1.92, 0x1e293b, {
        physical: true,
        roughness: 0.08,
        metalness: 0.4,
        clearcoat: 1.0
      });
      [-0.65, 0.65].forEach((ox) => {
        addBox(scene, cx + ox, carY + 0.48, cz - 2.12, 0.34, 0.13, 0.04, 0xfef9c3, {
          emissive: 0xfef08a,
          emissiveIntensity: 0.9
        });
        addBox(scene, cx + ox, carY + 0.50, cz + 2.12, 0.36, 0.12, 0.04, 0xef4444, {
          emissive: 0xdc2626,
          emissiveIntensity: 0.7
        });
      });
      [
        [cx - 0.88, cz - 1.32],
        [cx + 0.88, cz - 1.32],
        [cx - 0.88, cz + 1.32],
        [cx + 0.88, cz + 1.32]
      ].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.30, 0.30, 0.20, 28),
          new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 })
        );
        tire.rotation.z = Math.PI / 2;
        tire.position.set(wx, carY + 0.30, wz);
        scene.add(tire);
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.22, 20),
          new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.2 })
        );
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, carY + 0.30, wz);
        scene.add(rim);
      });
    };
    addCar(11.6, 4.85, 0xf8fafc);
    addCar(14.35, 4.90, 0xcbd5e1);

    // SW Water Tank & Pump
    addBox(scene, 1.05, 0.06, 13.6, 1.65, 0.12, 1.45, 0xd4cfc5);
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.38, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.28, clearcoat: 0.5 })
    );
    tank.position.set(0.78, 0.80, 13.62);
    tank.castShadow = true;
    scene.add(tank);
    addBox(scene, 1.52, 0.34, 13.64, 0.42, 0.44, 0.42, 0xf59e0b, { castShadow: true });

    // ===================== 5. EXACT 4-SLOPE HIP ROOF + EAVES SOFFIT & FASCIA =====================
    const roofGroup = new THREE.Group();
    const xMin = 1.15, xMax = 16.85, zMin = 1.15, zMax = 13.05;
    const yEaves = 3.55, yRidge = 6.18;

    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex,
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: false,
      opacity: 1
    });
    roofMatRef.current = roofMat;

    const hipGeo = buildHipRoofGeometry(xMin, xMax, zMin, zMax, yEaves, yRidge);
    const hipMesh = new THREE.Mesh(hipGeo, roofMat);
    hipMesh.castShadow = true;
    hipMesh.receiveShadow = true;
    roofGroup.add(hipMesh);

    addBox(roofGroup, 9.0, yEaves - 0.04, 7.1, xMax - xMin - 0.1, 0.08, zMax - zMin - 0.1, 0xd4a373, { map: woodTex });
    const fasciaH = 0.20;
    addBox(roofGroup, 9.0, yEaves - 0.05, zMin, xMax - xMin + 0.08, fasciaH, 0.08, 0xffffff);
    addBox(roofGroup, 9.0, yEaves - 0.05, zMax, xMax - xMin + 0.08, fasciaH, 0.08, 0xffffff);
    addBox(roofGroup, xMin, yEaves - 0.05, 7.1, 0.08, fasciaH, zMax - zMin + 0.08, 0xffffff);
    addBox(roofGroup, xMax, yEaves - 0.05, 7.1, 0.08, fasciaH, zMax - zMin + 0.08, 0xffffff);
    addBox(roofGroup, 9.0, yRidge + 0.02, 7.1, 3.9, 0.12, 0.18, 0x374151);

    scene.add(roofGroup);
    roofRef.current = roofGroup;

    // ===================== 6. DYNAMIC OVERLAYS GROUP =====================
    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    // Initial Camera & OrbitControls (Smooth Rotate + Ground-Plane Pan + Deep Zoom)
    const dom = renderer.domElement;
    dom.style.touchAction = 'none';

    cam3D.position.set(21.5, 13.5, -10.5);
    const controls = new OrbitControls(cam3D, dom);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = false;
    controls.enablePan = true;
    controls.panSpeed = 1.15;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.1;
    controls.minDistance = 2.0;
    controls.maxDistance = 68;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controlsRef.current = controls;
    fitCameraToViewport(w, h);
    prevLandscapeRef.current = w > h;

    const onControlsChange = () => {
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -6, 32);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 8);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -10, 24);
    };
    controls.addEventListener('change', onControlsChange);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !camera3DRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        camera3DRef.current.aspect = cw / ch;
        camera3DRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
        const isLandscapeNow = cw > ch;
        if (isFullscreenRef.current && isLandscapeNow !== prevLandscapeRef.current) {
          fitCameraToViewport(cw, ch);
        }
        prevLandscapeRef.current = isLandscapeNow;
      }
    });
    resizeObserver.observe(container);

    const renderLoop = () => {
      rafRef.current = requestAnimationFrame(renderLoop);
      if (!povRef.current && controlsRef.current) {
        controlsRef.current.update();
      }
      if (rendererRef.current && sceneRef.current && camera3DRef.current) {
        rendererRef.current.render(sceneRef.current, camera3DRef.current);
      }
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafRef.current);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      controlsRef.current = null;
      envTex.dispose();
      pmremGenerator.dispose();
      woodTex.dispose();
      marbleTex.dispose();
      stuccoTex.dispose();
      paverTex.dispose();
      grassTex.dispose();
      roofTex.dispose();
      bathTileTex.dispose();
      renderer.dispose();
      sceneRef.current = null;
    };
  }, [fitCameraToViewport]);

  // Sync native Fullscreen API exit (e.g., Esc key) back to <dialog>
  useEffect(() => {
    const onFsChange = () => {
      if (usedNativeFsRef.current && !document.fullscreenElement) {
        usedNativeFsRef.current = false;
        if (dialogRef.current?.open) {
          dialogRef.current.close();
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Sync OrbitControls Drag Mode (Rotate vs Pan) & POV Mode
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.enabled = !povMode;
    if (dragMode === 'pan') {
      controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
      controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    } else {
      controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
      controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    }
  }, [dragMode, povMode]);

  // Sync Dynamic Props (Roof, Walls, Mesh, Conduits, Cameras, FOV, People, POV)
  useEffect(() => {
    const dyn = dynamicGroupRef.current;
    const cam3D = camera3DRef.current;
    if (!dyn || !cam3D) return;

    if (roofRef.current) roofRef.current.visible = localShowRoof;
    if (wallsGroupRef.current) wallsGroupRef.current.visible = showWalls;

    if (roofMatRef.current) {
      const wantsTranslucent = cameras.length > 0 && showFOV && !povMode;
      roofMatRef.current.transparent = wantsTranslucent;
      roofMatRef.current.opacity = wantsTranslucent ? 0.34 : 1.0;
      roofMatRef.current.needsUpdate = true;
    }

    while (dyn.children.length > 0) {
      const child = dyn.children[0];
      dyn.remove(child);
    }

    // 1. Router & Mesh Nodes + CAT6 Conduit
    meshNodes.forEach((node) => {
      const nodeColor = node.role === 'main' ? 0x4f46e5 : 0x7c3aed;
      const g = new THREE.Group();
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.34, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: nodeColor, emissiveIntensity: 0.4 })
      );
      cyl.position.y = node.role === 'main' ? 1.15 : 1.55;
      g.add(cyl);

      if (showMesh) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(5.8, 6.2, 64),
          new THREE.MeshBasicMaterial({
            color: nodeColor,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.46;
        g.add(ring);
      }
      g.position.set(node.x, 0, node.y);
      dyn.add(g);
    });

    if (showConduits && meshNodes.length >= 2) {
      const pts = [
        new THREE.Vector3(meshNodes[0].x, 1.2, meshNodes[0].y),
        new THREE.Vector3(meshNodes[0].x, 3.1, meshNodes[0].y),
        new THREE.Vector3(6.2, 3.1, 7.55),
        new THREE.Vector3(meshNodes[1].x, 3.1, meshNodes[1].y),
        new THREE.Vector3(meshNodes[1].x, 1.55, meshNodes[1].y)
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x2563eb }));
      dyn.add(line);
    }

    // 2. Cameras, WP Boxes & FOV Cones
    cameras.forEach((cam) => {
      const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
      const mountY = spec.zone === 'interior' ? 3.15 : 3.55;
      const colHex = parseInt(spec.color.replace('#', '0x'), 16);

      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 20, 20),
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
          const floorLocalY = -(mountY - 0.46);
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
          new THREE.CylinderGeometry(0.22, 0.22, 1.35, 20),
          new THREE.MeshStandardMaterial({ color: detected ? 0x10b981 : 0xef4444 })
        );
        body.position.y = 0.75;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 20, 20),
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
      const mountY = spec.zone === 'interior' ? 3.05 : 3.45;
      const rad = (cam.angle * Math.PI) / 180;
      cam3D.fov = Math.min(95, spec.fov * 0.78);
      cam3D.updateProjectionMatrix();
      cam3D.position.set(cam.x, mountY, cam.y);
      cam3D.lookAt(cam.x + 10 * Math.cos(rad), 1.1, cam.y + 10 * Math.sin(rad));
    } else if (controlsRef.current) {
      cam3D.fov = 44;
      cam3D.updateProjectionMatrix();
      controlsRef.current.update();
    }
  }, [
    cameras,
    meshNodes,
    people,
    selectedCamId,
    povMode,
    localShowRoof,
    showWalls,
    showFOV,
    showMesh,
    showConduits,
    showPower,
    showPeople
  ]);

  const handleZoom = (scaleFactor) => {
    const cam3D = camera3DRef.current;
    const controls = controlsRef.current;
    if (povMode || !cam3D || !controls) return;
    const offset = cam3D.position.clone().sub(controls.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * scaleFactor, 2.0, 68);
    offset.setLength(nextDist);
    cam3D.position.copy(controls.target).add(offset);
    controls.update();
  };

  const handleResetOrbit = () => {
    const container = containerRef.current;
    if (!container) return;
    setDragMode('orbit');
    fitCameraToViewport(container.clientWidth || 640, container.clientHeight || 420);
  };

  const syncSizeAndFit = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const container = containerRef.current;
        if (!container || !rendererRef.current) return;
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        if (cw > 0 && ch > 0) {
          rendererRef.current.setSize(cw, ch);
          prevLandscapeRef.current = cw > ch;
          fitCameraToViewport(cw, ch);
        }
      });
    });
  }, [fitCameraToViewport]);

  const enterFullscreen = () => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }
    setIsFullscreen(true);
    isFullscreenRef.current = true;
    const req = dlg.requestFullscreen?.();
    if (req && typeof req.then === 'function') {
      req
        .then(() => {
          usedNativeFsRef.current = true;
        })
        .catch(() => {});
    }
    syncSizeAndFit();
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement === dialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  const handleDialogClose = () => {
    setIsFullscreen(false);
    isFullscreenRef.current = false;
    if (document.fullscreenElement === dialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
    syncSizeAndFit();
  };

  return (
    <dialog
      ref={dialogRef}
      className="fs-dialog"
      onClose={handleDialogClose}
      aria-label="โมเดลบ้าน 3D"
    >
      <div
        className={`relative w-full ${
          isFullscreen ? 'flex-1 h-full bg-[#DCEBF7] flex flex-col' : ''
        }`}
        data-no-tab-swipe="true"
      >
        <div
          ref={containerRef}
          className={`w-full ${
            isFullscreen ? 'flex-1 h-full rounded-none' : `${heightClass} rounded-2xl`
          } overflow-hidden bg-[#DCEBF7] ${
            dragMode === 'pan' ? 'cursor-move' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Top Fullscreen Bar / Inline Fullscreen Trigger */}
        {isFullscreen ? (
          <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between gap-2 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pointer-events-none">
            <span className="px-3 py-1.5 rounded-xl bg-stone-900/75 text-white text-xs font-bold backdrop-blur-xs shadow-sm pointer-events-auto">
              Model 3D • 1 นิ้วหมุน • 2 นิ้วซูม/เลื่อน
            </span>
            <button
              type="button"
              onClick={exitFullscreen}
              className="px-3 py-1.5 rounded-xl bg-stone-900/85 hover:bg-stone-900 text-white text-xs font-bold backdrop-blur-xs shadow-md flex items-center gap-1.5 cursor-pointer pointer-events-auto"
              aria-label="ปิดเต็มจอ"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>ปิดเต็มจอ</span>
            </button>
          </div>
        ) : (
          !povMode && (
            <button
              type="button"
              onClick={enterFullscreen}
              className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1.5 rounded-xl bg-stone-900/75 hover:bg-stone-900 text-white text-[11px] font-bold backdrop-blur-xs shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
              aria-label="เปิดเต็มจอ"
              title="ดูโมเดล 3D เต็มจอ"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>เต็มจอ</span>
            </button>
          )
        )}

        {!povMode && (
          <div
            className={`absolute right-2.5 left-2.5 sm:left-auto flex flex-wrap items-center justify-end gap-1 bg-stone-900/75 text-white px-2 py-1.5 rounded-xl backdrop-blur-xs text-[11px] font-bold ${
              isFullscreen
                ? 'bottom-[max(0.75rem,env(safe-area-inset-bottom))] mr-[env(safe-area-inset-right,0px)] ml-[env(safe-area-inset-left,0px)]'
                : 'bottom-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => setDragMode((prev) => (prev === 'orbit' ? 'pan' : 'orbit'))}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                dragMode === 'pan' ? 'bg-amber-500 text-stone-950' : 'hover:bg-white/20 text-white'
              }`}
              title={
                dragMode === 'orbit'
                  ? 'สลับเป็นโหมดเลื่อนฉากด้วย 1 นิ้ว (หรือคลิกขวา/2 นิ้วเพื่อเลื่อน)'
                  : 'สลับกลับเป็นโหมดหมุนกล้อง'
              }
            >
              {dragMode === 'orbit' ? '🔄 หมุน' : '✋ เลื่อน'}
            </button>
            <button
              type="button"
              onClick={() => setRoofOverride((prev) => !(prev ?? showRoof))}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                localShowRoof ? 'hover:bg-white/20 text-white' : 'bg-amber-500 text-stone-950'
              }`}
              title={localShowRoof ? 'ปิดหลังคาเพื่อดูผังภายใน' : 'เปิดหลังคา'}
            >
              {localShowRoof ? '🏠 หลังคา' : '🏠 เปิดหลังคา'}
            </button>
            <button
              type="button"
              onClick={() => setShowWalls((prev) => !prev)}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                showWalls ? 'hover:bg-white/20 text-white' : 'bg-amber-500 text-stone-950'
              }`}
              title={showWalls ? 'ซ่อนผนังทั้งหมดเพื่อดูเฟอร์นิเจอร์และผังพื้น' : 'แสดงผนัง'}
            >
              {showWalls ? '🧱 ผนัง' : '🧱 แสดงผนัง'}
            </button>
            <span className="opacity-30 hidden sm:inline">|</span>
            <button
              type="button"
              onClick={() => handleZoom(0.82)}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 cursor-pointer"
              title="ซูมเข้า"
              aria-label="ซูมเข้า"
            >
              ＋
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.22)}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 cursor-pointer"
              title="ซูมออก"
              aria-label="ซูมออก"
            >
              －
            </button>
            <button
              type="button"
              onClick={handleResetOrbit}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 text-amber-300 inline-flex items-center gap-1 cursor-pointer"
              title="ปรับมุมกล้องให้พอดีหน้าจอ"
            >
              <Focus className="w-3 h-3" />
              <span>พอดีจอ</span>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
