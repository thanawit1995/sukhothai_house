import * as THREE from 'three';
import {
  buildHipRoofGeometry,
  createPortalArchHeaderGeometry,
  createSemiArchHeaderGeometry,
  createCarProfileGeometry,
  createRidgeCapMesh
} from './texturesAndGeometry';

// Exact 2D -> 3D Coordinate Mapping:
// 2D SVG: 100 units = 1.00 m, (0,0) at House NW (grid E', 5)
// 3D Scene: meters, (0,0) at Land Plot NW -> x3D = 2.0 + x2D/100, z3D = 2.0 + y2D/100
export const HOUSE_CONSTANTS = {
  wallBaseY: 0.50,
  wallH: 3.00, // ceiling height inside main rooms = +3.50 (3.00 m clear)
  wetFloorY: 0.40,
  carportFloorY: 0.14,
  ceilingPorchGarageY: 3.26, // underside 3.22, slab 3.22..3.30
  yEaves: 3.62,
  yRidge: 6.18
};

export function buildHouseModel(scene, textures) {
  const { wallBaseY, wallH, wetFloorY, carportFloorY, ceilingPorchGarageY, yEaves, yRidge } = HOUSE_CONSTANTS;

  const wallsGroup = new THREE.Group();
  wallsGroup.name = 'house-walls';
  scene.add(wallsGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'house-roof-and-ceilings';
  scene.add(roofGroup);

  const roofTranslucentMats = [];
  const emissiveLights = [];

  // ==================== SHARED PBR MATERIALS ====================
  const mats = {
    stucco: new THREE.MeshStandardMaterial({
      color: 0xfbf8f2,
      map: textures.stucco,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.015,
      roughness: 0.88,
      metalness: 0.02
    }),
    plinth: new THREE.MeshStandardMaterial({
      color: 0xc9c2b6,
      map: textures.concrete,
      bumpMap: textures.concreteBump,
      bumpScale: 0.012,
      roughness: 0.9
    }),
    trimWhite: new THREE.MeshStandardMaterial({
      color: 0xfaf8f5,
      roughness: 0.72,
      metalness: 0.02
    }),
    grooveDark: new THREE.MeshStandardMaterial({
      color: 0x8d8579,
      roughness: 0.85
    }),
    woodOak: new THREE.MeshStandardMaterial({
      color: 0xf2e2c9,
      map: textures.wood,
      bumpMap: textures.woodBump,
      bumpScale: 0.014,
      roughness: 0.62,
      metalness: 0.02
    }),
    woodOakFlat: new THREE.MeshStandardMaterial({
      color: 0xcfa370,
      map: textures.wood,
      roughness: 0.64,
      metalness: 0.02
    }),
    soffitWood: new THREE.MeshStandardMaterial({
      color: 0xd9a774,
      map: textures.wood,
      bumpMap: textures.woodBump,
      bumpScale: 0.012,
      roughness: 0.68,
      metalness: 0.02,
      transparent: false,
      opacity: 1
    }),
    teak: new THREE.MeshStandardMaterial({
      color: 0xd49b65,
      map: textures.teak,
      bumpMap: textures.teakBump,
      bumpScale: 0.02,
      roughness: 0.54,
      metalness: 0.04
    }),
    teakDark: new THREE.MeshStandardMaterial({
      color: 0x6b3f1c,
      map: textures.teak,
      roughness: 0.58,
      metalness: 0.04
    }),
    aluWood: new THREE.MeshStandardMaterial({
      color: 0xb9824f,
      map: textures.teak,
      roughness: 0.45,
      metalness: 0.18
    }),
    aluBlack: new THREE.MeshStandardMaterial({
      color: 0x26292e,
      roughness: 0.36,
      metalness: 0.55
    }),
    upvcWhite: new THREE.MeshStandardMaterial({
      color: 0xf4f4f1,
      roughness: 0.42,
      metalness: 0.04
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdce1e6,
      roughness: 0.18,
      metalness: 0.88
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4b06a,
      roughness: 0.28,
      metalness: 0.78
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xd6eef8,
      roughness: 0.06,
      metalness: 0.04,
      transmission: 0.62,
      transparent: true,
      opacity: 0.46,
      reflectivity: 0.9,
      ior: 1.5,
      side: THREE.DoubleSide
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      color: 0xe2eef2,
      roughness: 0.45,
      metalness: 0.02,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide
    }),
    glassShower: new THREE.MeshPhysicalMaterial({
      color: 0xcbeaf5,
      roughness: 0.08,
      transparent: true,
      opacity: 0.36,
      clearcoat: 0.7
    }),
    tileKitchen: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.tileKitchen,
      roughness: 0.32,
      clearcoat: 0.28
    }),
    tileBath: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tileBath,
      roughness: 0.58
    }),
    subwayTile: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.subwayTile,
      roughness: 0.22,
      clearcoat: 0.5
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.concrete,
      bumpMap: textures.concreteBump,
      bumpScale: 0.014,
      roughness: 0.88
    }),
    paver: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.paver,
      roughness: 0.86
    }),
    grass: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.grass,
      roughness: 0.95
    }),
    roofTile: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.roof,
      bumpMap: textures.roofBump,
      bumpScale: 0.055,
      roughness: 0.56,
      metalness: 0.12,
      side: THREE.DoubleSide,
      transparent: false,
      opacity: 1
    }),
    roofRidge: new THREE.MeshStandardMaterial({
      color: 0x353c45,
      roughness: 0.5,
      metalness: 0.18,
      transparent: false,
      opacity: 1
    }),
    gutterDark: new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      roughness: 0.42,
      metalness: 0.5,
      transparent: false,
      opacity: 1
    }),
    linen: new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.92 }),
    linenAccent: new THREE.MeshStandardMaterial({ color: 0xc9b59d, roughness: 0.9 }),
    olivePillow: new THREE.MeshStandardMaterial({ color: 0x8d977d, roughness: 0.9 }),
    rug: new THREE.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.96 }),
    marble: new THREE.MeshPhysicalMaterial({
      color: 0xf8f5ef,
      map: textures.tileKitchen,
      roughness: 0.18,
      clearcoat: 0.65
    }),
    tvScreen: new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.35,
      clearcoat: 0.95
    }),
    ceramicWhite: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      clearcoat: 0.75
    }),
    counterStone: new THREE.MeshPhysicalMaterial({
      color: 0xe0dad0,
      roughness: 0.22,
      clearcoat: 0.4
    }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x3f434a, roughness: 0.45, metalness: 0.6 }),
    stainless: new THREE.MeshPhysicalMaterial({
      color: 0xdbe2e8,
      roughness: 0.22,
      metalness: 0.72,
      clearcoat: 0.3
    }),
    carGlass: new THREE.MeshPhysicalMaterial({
      color: 0x162030,
      roughness: 0.08,
      metalness: 0.5,
      clearcoat: 1.0
    }),
    tire: new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.85 }),
    alloy: new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.22, metalness: 0.88 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x705136, roughness: 0.94 }),
    leaf1: new THREE.MeshStandardMaterial({ color: 0x4f8440, roughness: 0.86 }),
    leaf2: new THREE.MeshStandardMaterial({ color: 0x62984d, roughness: 0.84 }),
    leaf3: new THREE.MeshStandardMaterial({ color: 0x79ae5f, roughness: 0.82 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x6d5844, roughness: 0.95 }),
    footprint: new THREE.MeshStandardMaterial({ color: 0xc2b9aa, roughness: 0.9 }),
    sconceGlow: new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xffcf70,
      emissiveIntensity: 0.95,
      roughness: 0.25
    }),
    downlightGlow: new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffe094,
      emissiveIntensity: 1.05,
      roughness: 0.2
    }),
    headlightGlow: new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: 0xfef08a,
      emissiveIntensity: 0.75
    }),
    taillightGlow: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.8
    }),
    acWhite: new THREE.MeshPhysicalMaterial({ color: 0xf8f9fa, roughness: 0.28, clearcoat: 0.35 })
  };

  emissiveLights.push(mats.sconceGlow, mats.downlightGlow);
  roofTranslucentMats.push(mats.roofTile, mats.roofRidge, mats.gutterDark, mats.soffitWood);

  const addBox = (parent, x, y, z, w, h, d, mat, opts = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (opts.rotY) m.rotation.y = opts.rotY;
    if (opts.rotX) m.rotation.x = opts.rotX;
    if (opts.rotZ) m.rotation.z = opts.rotZ;
    m.castShadow = opts.castShadow ?? false;
    m.receiveShadow = opts.receiveShadow ?? true;
    parent.add(m);
    return m;
  };

  const addSconce = (parent, x, y, z, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    addBox(g, 0, 0, 0, 0.08, 0.24, 0.06, mats.aluBlack, { castShadow: true });
    addBox(g, 0, 0.125, 0.015, 0.068, 0.02, 0.05, mats.sconceGlow);
    addBox(g, 0, -0.125, 0.015, 0.068, 0.02, 0.05, mats.sconceGlow);
    parent.add(g);
  };

  // ==================== 1. SITE, ROAD, PAVERS & LANDSCAPING ====================
  const surround = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({ color: 0xcad6be, roughness: 0.98 })
  );
  surround.rotation.x = -Math.PI / 2;
  surround.position.set(13, -0.06, 7);
  surround.receiveShadow = true;
  scene.add(surround);

  // North Road (8.00 m wide)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x6f757e, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(13.1, -0.02, -4.15);
  road.receiveShadow = true;
  scene.add(road);
  addBox(scene, 13.1, 0.04, -0.1, 26.8, 0.12, 0.22, mats.plinth);
  for (let rx = -10; rx <= 36; rx += 3.6) {
    addBox(scene, rx, -0.012, -4.15, 1.8, 0.01, 0.14, mats.linen, { receiveShadow: true });
  }

  // Main Plot Gravel Base (West & South setbacks)
  const gravel = new THREE.Mesh(
    new THREE.PlaneGeometry(16.0, 14.52),
    new THREE.MeshStandardMaterial({ color: 0xe3ddd3, roughness: 0.94 })
  );
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.set(8.0, 0.0, 7.26);
  gravel.receiveShadow = true;
  scene.add(gravel);

  // Driveway apron connecting gate to carport
  addBox(scene, 13.0, 0.02, 1.0, 6.0, 0.04, 2.0, mats.paver);
  // Stepping stones leading from gate/driveway to front porch steps
  for (let i = 0; i < 3; i++) {
    addBox(scene, 8.0 + (i === 0 ? 0.8 : i === 1 ? 0.35 : 0), 0.02, 0.35 + i * 0.42, 0.85, 0.04, 0.36, mats.plinth);
  }

  // East Garden (10.03 x 14.45 m)
  const garden = new THREE.Mesh(
    new THREE.PlaneGeometry(10.22, 14.45),
    mats.grass
  );
  garden.rotation.x = -Math.PI / 2;
  garden.position.set(21.11, 0.01, 7.22);
  garden.receiveShadow = true;
  scene.add(garden);

  // Timber Garden Deck + Bench + Curved Stepping Stones
  addBox(scene, 17.55, 0.07, 9.6, 2.4, 0.14, 3.8, mats.teak, { castShadow: true });
  addBox(scene, 17.85, 0.44, 9.6, 0.56, 0.07, 1.65, mats.woodOak, { castShadow: true });
  addBox(scene, 17.85, 0.24, 9.0, 0.48, 0.36, 0.08, mats.aluBlack);
  addBox(scene, 17.85, 0.24, 10.2, 0.48, 0.36, 0.08, mats.aluBlack);
  [
    [19.25, 9.1], [20.05, 8.55], [20.85, 7.95], [21.55, 7.2],
    [21.9, 6.2], [21.8, 5.1], [21.3, 4.1]
  ].forEach(([sx, sz], i) => {
    addBox(scene, sx, 0.028, sz, 0.72, 0.045, 0.46, mats.plinth, { rotY: (i - 3) * 0.18 });
  });

  // Subtle Warm Garden Bollard Lights
  [
    [18.85, 8.2], [20.6, 6.9], [16.95, 6.4], [16.95, 11.9]
  ].forEach(([bx, bz]) => {
    addBox(scene, bx, 0.28, bz, 0.1, 0.56, 0.1, mats.aluBlack, { castShadow: true });
    addBox(scene, bx, 0.5, bz, 0.08, 0.1, 0.08, mats.sconceGlow);
  });

  // Branching Realistic Trees
  const addTree = (tx, tz, scale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09 * scale, 0.19 * scale, 2.2 * scale, 14),
      mats.trunk
    );
    trunk.position.y = 1.1 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tg.add(trunk);

    // Angled primary branches
    [
      [0.35, 1.8, 0.15, -0.5, 0.3],
      [-0.38, 1.9, -0.2, 0.55, -0.25],
      [0.05, 2.0, -0.32, 0.1, -0.52]
    ].forEach(([bx, by, bz, rz, rx]) => {
      const br = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035 * scale, 0.075 * scale, 1.1 * scale, 10),
        mats.trunk
      );
      br.position.set(bx * scale, by * scale, bz * scale);
      br.rotation.set(rx, 0, rz);
      br.castShadow = true;
      tg.add(br);
    });

    // Clustered organic canopy puffs
    const leafMats = [mats.leaf1, mats.leaf2, mats.leaf3];
    [
      [0, 2.85, 0, 1.02, 0],
      [-0.68, 2.38, 0.35, 0.78, 1],
      [0.72, 2.42, -0.28, 0.84, 2],
      [0.18, 3.25, 0.25, 0.72, 2],
      [-0.4, 2.6, -0.58, 0.76, 0],
      [0.42, 2.28, 0.62, 0.68, 1],
      [-0.12, 2.95, 0.68, 0.62, 2]
    ].forEach(([ox, oy, oz, r, mi]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 2), leafMats[mi]);
      puff.scale.set(1.12, 0.78, 1.08);
      puff.position.set(ox * scale, oy * scale, oz * scale);
      puff.castShadow = true;
      puff.receiveShadow = true;
      tg.add(puff);
    });

    scene.add(tg);
  };
  addTree(23.8, 2.6, 1.18);
  addTree(24.3, 7.6, 1.06);
  addTree(23.6, 11.9, 1.25);
  addTree(18.6, 12.85, 0.92);

  // Layered Shrubs / Hedges along fences & house corners
  const shrubClusters = [
    [16.55, 6.7], [16.55, 7.35], [16.55, 11.75], [16.55, 12.3],
    [17.6, 0.6], [18.5, 0.6], [19.4, 0.6], [20.3, 0.6], [21.2, 0.6], [22.1, 0.6],
    [2.7, 0.62], [3.6, 0.62], [4.5, 0.62], [5.4, 0.62],
    [25.55, 4.2], [25.55, 5.2], [25.55, 6.2], [25.55, 9.6], [25.55, 10.6]
  ];
  shrubClusters.forEach(([bx, bz], i) => {
    const m = i % 3 === 0 ? mats.leaf1 : i % 3 === 1 ? mats.leaf2 : mats.leaf3;
    const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38 + (i % 2) * 0.08, 2), m);
    sh.scale.set(1.25, 0.72, 1.05);
    sh.position.set(bx, 0.25, bz);
    sh.castShadow = true;
    sh.receiveShadow = true;
    scene.add(sh);
  });

  // Perimeter Fences (A-808 Grooved Solid 2.10m on West/East/South)
  const addSolidFence = (x, z, len, rotY) => {
    const fg = new THREE.Group();
    fg.position.set(x, 0, z);
    fg.rotation.y = rotY;
    addBox(fg, 0, 1.05, 0, len, 2.10, 0.16, mats.stucco, { castShadow: true });
    addBox(fg, 0, 2.12, 0, len + 0.04, 0.06, 0.22, mats.plinth);
    // Decorative horizontal grooves
    [0.55, 1.05, 1.55].forEach((gy) => addBox(fg, 0, gy, 0, len, 0.025, 0.18, mats.grooveDark));
    scene.add(fg);
  };
  addSolidFence(0.0, 7.26, 14.52, Math.PI / 2);
  addSolidFence(26.22, 7.22, 14.45, Math.PI / 2);
  addSolidFence(13.11, 14.48, 26.22, 0);

  // Front Semi-Open Fence (A-806) with plaster base, slats, pillars & cap sconces
  addBox(scene, 5.0, 0.28, 0.0, 10.0, 0.56, 0.18, mats.stucco, { castShadow: true });
  addBox(scene, 21.11, 0.28, 0.0, 10.22, 0.56, 0.18, mats.stucco, { castShadow: true });
  addBox(scene, 5.0, 0.57, 0.0, 10.0, 0.04, 0.22, mats.plinth);
  addBox(scene, 21.11, 0.57, 0.0, 10.22, 0.04, 0.22, mats.plinth);
  // Top & bottom rail for vertical slats
  [0.64, 1.54].forEach((ry) => {
    addBox(scene, 5.0, ry, 0.0, 9.8, 0.04, 0.06, mats.aluBlack);
    addBox(scene, 21.11, ry, 0.0, 10.0, 0.04, 0.06, mats.aluBlack);
  });
  for (let sx = 0.35; sx <= 9.65; sx += 0.24) {
    addBox(scene, sx, 1.09, 0.0, 0.06, 0.88, 0.04, mats.teak, { castShadow: true });
  }
  for (let sx = 16.35; sx <= 25.85; sx += 0.24) {
    addBox(scene, sx, 1.09, 0.0, 0.06, 0.88, 0.04, mats.teak, { castShadow: true });
  }
  // Trash bin niche near West front pillar (per A-806)
  addBox(scene, 9.3, 0.85, 0.28, 0.72, 1.05, 0.45, mats.plinth, { castShadow: true });
  [0.08, 5.0, 9.92, 16.08, 21.1, 26.14].forEach((px) => {
    addBox(scene, px, 0.86, 0.0, 0.38, 1.72, 0.38, mats.stucco, { castShadow: true });
    addBox(scene, px, 1.75, 0.0, 0.44, 0.07, 0.44, mats.plinth);
    addSconce(scene, px, 1.28, -0.21, Math.PI);
  });

  // Single 6.00 m Sliding Gate (slides East along x=10..16, z=-0.12)
  addBox(scene, 13.0, 0.03, -0.14, 12.2, 0.04, 0.1, mats.steelDark);
  addBox(scene, 13.0, 1.54, -0.14, 5.96, 0.08, 0.08, mats.aluBlack);
  addBox(scene, 13.0, 0.16, -0.14, 5.96, 0.08, 0.08, mats.aluBlack);
  addBox(scene, 10.06, 0.85, -0.14, 0.08, 1.46, 0.08, mats.aluBlack);
  addBox(scene, 15.94, 0.85, -0.14, 0.08, 1.46, 0.08, mats.aluBlack);
  for (let gx = 10.22; gx <= 15.78; gx += 0.18) {
    addBox(scene, gx, 0.85, -0.14, 0.085, 1.32, 0.035, mats.teak, { castShadow: true });
  }

  // ==================== 2. SLAB, PLINTH & EXACT ROOM FLOORS ====================
  // Lower structural plinth (top at 0.38, never z-fights with wet floor 0.40 or main floor 0.50)
  // Main house footprint (excluding Carport x=10..16, z=2.0..7.7)
  addBox(scene, 6.0, 0.19, 7.75, 8.08, 0.38, 8.98, mats.plinth);     // West & Center x=2..10, z=3.3..12.2
  addBox(scene, 13.0, 0.19, 9.95, 6.08, 0.38, 4.58, mats.plinth);    // Master + Bath1 x=10..16, z=7.7..12.2
  addBox(scene, 8.0, 0.19, 2.65, 4.04, 0.38, 1.32, mats.plinth);     // Porch foundation x=6..10, z=2.0..3.3

  // Stepped white skirt ring from 0.38 to 0.49 under main +0.50 interior zones
  addBox(scene, 4.0, 0.435, 5.25, 4.02, 0.11, 3.92, mats.stucco);    // Office
  addBox(scene, 5.4, 0.435, 7.95, 1.22, 0.11, 1.52, mats.stucco);    // Alcove
  addBox(scene, 4.0, 0.435, 10.45, 4.02, 0.11, 3.52, mats.stucco);   // Storage
  addBox(scene, 8.0, 0.435, 6.25, 4.02, 0.11, 5.92, mats.stucco);    // Living & Dining
  addBox(scene, 12.15, 0.435, 9.95, 4.32, 0.11, 4.52, mats.stucco);  // Master
  addBox(scene, 15.15, 0.435, 8.45, 1.72, 0.11, 1.52, mats.stucco);  // Master Dressing Alcove

  // Carport concrete slab (+0.14)
  addBox(scene, 13.0, carportFloorY / 2, 4.85, 6.04, carportFloorY, 5.74, mats.concrete);
  // Subtle concrete apron edge strip
  addBox(scene, 13.0, carportFloorY + 0.005, 2.02, 6.04, 0.015, 0.12, mats.plinth);

  // Rear Laundry Apron (4.00 x 1.30 m, +0.14) + Back Door Step at D5 (x=8.9..10.0, z=12.2..12.6)
  addBox(scene, 8.0, carportFloorY / 2, 12.85, 4.02, carportFloorY, 1.32, mats.concrete);
  addBox(scene, 9.45, 0.24, 12.40, 1.12, 0.20, 0.42, mats.plinth, { castShadow: true });

  // Front Porch (+0.40, 60x60 Cream Anti-slip Granitoid) + 2 Steps (width 2.20m: x=6.9..9.1)
  addBox(scene, 8.0, 0.39, 2.65, 4.02, 0.02, 1.32, mats.tileKitchen);
  addBox(scene, 8.0, 0.20, 1.88, 2.24, 0.20, 0.28, mats.tileKitchen, { castShadow: true });
  addBox(scene, 8.0, 0.09, 1.60, 2.24, 0.18, 0.28, mats.tileKitchen, { castShadow: true });

  // Wet Floors (+0.40): Closed Kitchen (4x3m), Bath 1 (1.7x3.0m), Bath 2 (2.8x1.5m)
  addBox(scene, 8.0, wetFloorY - 0.01, 10.70, 3.96, 0.02, 2.96, mats.tileKitchen);
  addBox(scene, 15.15, wetFloorY - 0.01, 10.70, 1.66, 0.02, 2.96, mats.tileBath);
  addBox(scene, 3.40, wetFloorY - 0.01, 7.95, 2.76, 0.02, 1.46, mats.tileBath);

  // Main Interior SPC Light Oak Floors (+0.50) — matches House2DFloorPlan.jsx exactly!
  addBox(scene, 4.0, wallBaseY - 0.01, 5.25, 3.96, 0.02, 3.86, mats.woodOak);     // Home Office
  addBox(scene, 5.4, wallBaseY - 0.01, 7.95, 1.18, 0.02, 1.48, mats.woodOak);     // Alcove Hallway
  addBox(scene, 4.0, wallBaseY - 0.01, 10.45, 3.96, 0.02, 3.46, mats.woodOak);    // Storage Room
  addBox(scene, 8.0, wallBaseY - 0.01, 6.25, 3.96, 0.02, 5.86, mats.woodOak);     // Living & Dining (SPC!)
  addBox(scene, 12.15, wallBaseY - 0.01, 9.95, 4.26, 0.02, 4.46, mats.woodOak);   // Master Bedroom
  addBox(scene, 15.15, wallBaseY - 0.01, 8.45, 1.68, 0.02, 1.48, mats.woodOak);   // Master Dressing Alcove

  // ==================== 3. WALLS WITH REAL OPENINGS & FOOTPRINTS ====================
  const wallT = 0.16;

  // Openings are specified along wall axis s ∈ [0, len]: { s1, s2, sillH, headH, arched }
  // sillH & headH are relative to wallBaseY (0.50)
  const addWallWithOpenings = (x1, z1, x2, z2, openings = [], opts = {}) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.02) return;
    const ang = Math.atan2(dz, dx);
    const h = opts.height ?? wallH;
    const baseY = opts.baseY ?? wallBaseY;
    const mat = opts.mat ?? mats.stucco;

    const wg = new THREE.Group();
    wg.position.set(x1, baseY, z1);
    wg.rotation.y = -ang;
    wallsGroup.add(wg);

    // Permanent footprint group directly on scene (visible even when walls are hidden!)
    const fg = new THREE.Group();
    fg.position.set(x1, wallBaseY + 0.02, z1);
    fg.rotation.y = -ang;
    scene.add(fg);

    const sorted = [...openings].sort((a, b) => a.s1 - b.s1);
    let cursor = 0;

    const pushSolidPier = (a, b) => {
      const segLen = b - a;
      if (segLen < 0.01) return;
      addBox(wg, a + segLen / 2, h / 2, 0, segLen, h, wallT, mat, { castShadow: true });
      addBox(fg, a + segLen / 2, 0, 0, segLen, 0.04, wallT - 0.01, mats.footprint);
    };

    sorted.forEach((op) => {
      if (op.s1 > cursor) pushSolidPier(cursor, op.s1);
      const opW = op.s2 - op.s1;
      const opMid = op.s1 + opW / 2;

      // Sill wall below window (if sillH > 0)
      if (op.sillH > 0.02) {
        addBox(wg, opMid, op.sillH / 2, 0, opW, op.sillH, wallT, mat, { castShadow: true });
        addBox(fg, opMid, 0, 0, opW, 0.04, wallT - 0.01, mats.footprint);
      }

      // Header / Lintel above opening (with true semicircular arch when arched: true)
      if (op.arched) {
        const r = opW / 2;
        const springY = Math.max(op.sillH, op.headH - r);
        const headerTotalH = Math.max(0.08, h - springY);
        const geo = createSemiArchHeaderGeometry(opW, headerTotalH, wallT);
        const archMesh = new THREE.Mesh(geo, mat);
        archMesh.position.set(opMid, springY, 0);
        archMesh.castShadow = true;
        archMesh.receiveShadow = true;
        wg.add(archMesh);
      } else {
        const lintelH = h - op.headH;
        if (lintelH > 0.02) {
          addBox(wg, opMid, op.headH + lintelH / 2, 0, opW, lintelH, wallT, mat, { castShadow: true });
        }
      }

      cursor = op.s2;
    });

    if (cursor < len) pushSolidPier(cursor, len);
  };

  // --- Window & Door Detail Builders ---
  const addWindowDetail = (x, z, w, sillH, headH, rotY, frameMat, opts = {}) => {
    const h = headH - sillH;
    const wg = new THREE.Group();
    wg.position.set(x, wallBaseY + sillH, z);
    wg.rotation.y = rotY;
    const fT = 0.055;
    const frameD = wallT + 0.04;
    const glassMat = opts.frosted ? mats.glassFrosted : mats.glassClear;

    if (opts.arched) {
      const r = w / 2;
      const straightH = Math.max(0.2, h - r);
      // Lower rectangular glazing + frame
      addBox(wg, 0, straightH / 2, 0, w - 0.08, straightH - 0.02, 0.03, glassMat);
      addBox(wg, 0, 0, 0, w + 0.06, 0.06, frameD + 0.02, frameMat);
      addBox(wg, -w / 2 + fT / 2, straightH / 2, 0, fT, straightH, frameD, frameMat);
      addBox(wg, w / 2 - fT / 2, straightH / 2, 0, fT, straightH, frameD, frameMat);
      // Transom rail separating casement from arch
      addBox(wg, 0, straightH, 0, w, 0.055, frameD, frameMat);
      if (opts.mullion) {
        addBox(wg, 0, straightH / 2, 0, 0.035, straightH, 0.06, frameMat);
      }
      // Curved upper transom glass + arch ring frame
      const halfDisc = new THREE.Mesh(
        new THREE.CircleGeometry(r - 0.02, 24, 0, Math.PI),
        glassMat
      );
      halfDisc.position.set(0, straightH, 0);
      wg.add(halfDisc);
      const archFrame = new THREE.Mesh(
        new THREE.TorusGeometry(r - 0.015, 0.045, 10, 24, Math.PI),
        frameMat
      );
      archFrame.position.set(0, straightH, 0);
      wg.add(archFrame);
      if (opts.extTrim) {
        // Exterior plaster arch surround moulding (A-301)
        const trim = new THREE.Mesh(
          new THREE.TorusGeometry(r + 0.03, 0.055, 8, 24, Math.PI),
          mats.trimWhite
        );
        trim.position.set(0, straightH, -0.09);
        wg.add(trim);
        addBox(wg, 0, -0.05, -0.09, w + 0.16, 0.08, 0.1, mats.trimWhite);
      }
    } else {
      addBox(wg, 0, h / 2, 0, w - 0.08, h - 0.08, 0.03, glassMat);
      addBox(wg, 0, 0, 0, w + 0.04, fT, frameD, frameMat);
      addBox(wg, 0, h, 0, w + 0.04, fT, frameD, frameMat);
      addBox(wg, -w / 2 + fT / 2, h / 2, 0, fT, h, frameD, frameMat);
      addBox(wg, w / 2 - fT / 2, h / 2, 0, fT, h, frameD, frameMat);
      if (opts.sliding) {
        addBox(wg, 0, h / 2, 0.015, 0.04, h - 0.08, 0.06, frameMat);
        addBox(wg, -w / 2 + 0.09, h * 0.45, 0.04, 0.02, 0.16, 0.03, mats.aluBlack);
        addBox(wg, w / 2 - 0.09, h * 0.45, -0.04, 0.02, 0.16, 0.03, mats.aluBlack);
      } else if (opts.awning) {
        addBox(wg, 0, h * 0.55, 0, w - 0.08, 0.035, 0.06, frameMat);
      }
      if (opts.extTrimZ) {
        // Exterior concrete hood/sill trim บัว ค.ส.ล. per A-302
        addBox(wg, 0, h + 0.07, opts.extTrimZ, w + 0.24, 0.09, 0.12, mats.trimWhite);
        addBox(wg, 0, -0.05, opts.extTrimZ, w + 0.20, 0.07, 0.1, mats.trimWhite);
      }
    }

    wallsGroup.add(wg);
  };

  const addSwingingDoor = (hingeX, hingeZ, width, height, baseRotY, ajarRad, mat, opts = {}) => {
    // Fixed outer frame
    const fg = new THREE.Group();
    fg.position.set(hingeX, wallBaseY, hingeZ);
    fg.rotation.y = baseRotY;
    const fD = wallT + 0.03;
    addBox(fg, 0, height / 2, 0, 0.055, height, fD, opts.frameMat ?? mats.teakDark);
    addBox(fg, width, height / 2, 0, 0.055, height, fD, opts.frameMat ?? mats.teakDark);
    addBox(fg, width / 2, height, 0, width + 0.08, 0.06, fD, opts.frameMat ?? mats.teakDark);
    wallsGroup.add(fg);

    // Moving leaf
    const dg = new THREE.Group();
    dg.position.set(hingeX, wallBaseY, hingeZ);
    dg.rotation.y = baseRotY + ajarRad;
    addBox(dg, width / 2, height / 2, 0, width - 0.05, height - 0.04, 0.05, mat, { castShadow: true });

    if (opts.louver) {
      // Ventilation louver slats for bathroom U-PVC doors
      for (let ly = 0.22; ly <= 0.56; ly += 0.065) {
        addBox(dg, width / 2, ly, 0, width * 0.62, 0.025, 0.062, mats.grooveDark);
      }
    }
    if (opts.glassTop) {
      // Frosted upper pane for back exterior door D5
      addBox(dg, width / 2, height * 0.72, 0, width * 0.58, height * 0.28, 0.062, mats.glassFrosted);
      addBox(dg, width / 2, height * 0.72, 0, width * 0.62, 0.035, 0.072, opts.frameMat ?? mats.upvcWhite);
    }
    // Lever handles on both sides
    addBox(dg, width - 0.11, 0.98, 0.045, 0.11, 0.028, 0.035, mats.chrome);
    addBox(dg, width - 0.11, 0.98, -0.045, 0.11, 0.028, 0.035, mats.chrome);
    wallsGroup.add(dg);
  };

  const addSlidingDoor = (x, z, width, height, rotY, panels, frameMat) => {
    const dg = new THREE.Group();
    dg.position.set(x, wallBaseY, z);
    dg.rotation.y = rotY;
    const trackD = wallT + 0.02;

    addBox(dg, 0, height, 0, width + 0.08, 0.08, trackD, frameMat);
    addBox(dg, 0, 0.02, 0, width + 0.08, 0.04, trackD, frameMat);
    addBox(dg, -width / 2, height / 2, 0, 0.06, height, trackD, frameMat);
    addBox(dg, width / 2, height / 2, 0, 0.06, height, trackD, frameMat);

    const pW = width / panels;
    for (let i = 0; i < panels; i++) {
      const px = -width / 2 + pW * i + pW / 2;
      const zOff = panels === 4 ? (i === 1 || i === 2 ? 0.028 : -0.028) : i === 0 ? 0.028 : -0.028;
      addBox(dg, px, height / 2, zOff, pW - 0.04, height - 0.1, 0.03, mats.glassClear);
      addBox(dg, px - pW / 2 + 0.025, height / 2, zOff, 0.045, height - 0.06, 0.048, frameMat);
      addBox(dg, px + pW / 2 - 0.025, height / 2, zOff, 0.045, height - 0.06, 0.048, frameMat);
      addBox(dg, px, height - 0.07, zOff, pW, 0.055, 0.048, frameMat);
      addBox(dg, px, 0.07, zOff, pW, 0.055, 0.048, frameMat);
    }
    // Minimalist bar pulls on inner panels
    if (panels === 4) {
      addBox(dg, -0.08, 1.05, 0.068, 0.025, 0.45, 0.03, mats.aluBlack);
      addBox(dg, 0.08, 1.05, 0.068, 0.025, 0.45, 0.03, mats.aluBlack);
    } else {
      addBox(dg, 0.06, 1.05, 0.068, 0.025, 0.42, 0.03, mats.aluBlack);
      addBox(dg, -0.06, 1.05, -0.068, 0.025, 0.42, 0.03, mats.aluBlack);
    }

    wallsGroup.add(dg);
  };

  // --- ALL 14 WALL SEGMENTS EXACTLY MATCHING House2DFloorPlan.jsx ---

  // 1. North Home Office Wall (z=3.30, x=2.0..6.0) with W4 x 3 arched windows
  addWallWithOpenings(2.0, 3.3, 6.0, 3.3, [
    { s1: 0.65, s2: 1.35, sillH: 0.30, headH: 2.75, arched: true },
    { s1: 1.65, s2: 2.35, sillH: 0.30, headH: 2.75, arched: true },
    { s1: 2.65, s2: 3.35, sillH: 0.30, headH: 2.75, arched: true }
  ]);
  [3.0, 4.0, 5.0].forEach((wx) =>
    addWindowDetail(wx, 3.3, 0.70, 0.30, 2.75, 0, mats.aluWood, { arched: true, extTrim: true })
  );

  // 2. North Living Entrance Wall (z=3.30, x=6.0..10.0) with D1 double teak door (1.80 x 2.20 m)
  addWallWithOpenings(6.0, 3.3, 10.0, 3.3, [
    { s1: 1.10, s2: 2.90, sillH: 0, headH: 2.20 }
  ]);
  // Double Solid Teak Entrance Door D1 (0.90 m per leaf) with recessed panel molding & bar pulls
  addBox(wallsGroup, 8.0, wallBaseY + 2.22, 3.3, 1.94, 0.08, 0.22, mats.teakDark);
  addBox(wallsGroup, 7.06, wallBaseY + 1.12, 3.3, 0.08, 2.24, 0.22, mats.teakDark);
  addBox(wallsGroup, 8.94, wallBaseY + 1.12, 3.3, 0.08, 2.24, 0.22, mats.teakDark);
  addBox(wallsGroup, 8.0, wallBaseY + 0.015, 3.3, 1.84, 0.03, 0.22, mats.plinth);
  [7.55, 8.45].forEach((lx, idx) => {
    addBox(wallsGroup, lx, wallBaseY + 1.10, 3.3, 0.892, 2.18, 0.065, mats.teak, { castShadow: true });
    // Japandi vertical timber plank trim accents on exterior & interior faces
    [-0.24, 0, 0.24].forEach((ox) => {
      addBox(wallsGroup, lx + ox, wallBaseY + 1.10, 3.26, 0.02, 1.94, 0.018, mats.teakDark);
      addBox(wallsGroup, lx + ox, wallBaseY + 1.10, 3.34, 0.02, 1.94, 0.018, mats.teakDark);
    });
    // Vertical matte-black pull bar handles (outer & inner)
    const hx = idx === 0 ? 7.91 : 8.09;
    addBox(wallsGroup, hx, wallBaseY + 1.06, 3.20, 0.028, 0.68, 0.032, mats.aluBlack);
    addBox(wallsGroup, hx, wallBaseY + 1.06, 3.40, 0.028, 0.68, 0.032, mats.aluBlack);
  });

  // 3. West Exterior Wall (x=2.0, z=3.3..12.2) — Office section 100% SOLID, W8-B2, W5-3
  addWallWithOpenings(2.0, 3.3, 2.0, 12.2, [
    { s1: 4.40, s2: 4.90, sillH: 0.80, headH: 2.75 }, // W8-B2 z=7.70..8.20
    { s1: 5.75, s2: 6.25, sillH: 0.80, headH: 2.75 }  // W5-3  z=9.05..9.55
  ]);
  addWindowDetail(2.0, 7.95, 0.50, 0.80, 2.75, Math.PI / 2, mats.aluBlack, { frosted: true, awning: true, extTrimZ: -0.09 });
  addWindowDetail(2.0, 9.30, 0.50, 0.80, 2.75, Math.PI / 2, mats.aluBlack, { extTrimZ: -0.09 });

  // 4. Office / Living / Storage Partition (x=6.0, z=3.3..12.2) — D-OF 4-panel glass + ARCH 1.50m
  addWallWithOpenings(6.0, 3.3, 6.0, 12.2, [
    { s1: 0.40, s2: 3.50, sillH: 0, headH: 2.40 },             // D-OF z=3.70..6.80
    { s1: 3.90, s2: 5.40, sillH: 0, headH: 2.65, arched: true } // ARCH z=7.20..8.70
  ]);
  addSlidingDoor(6.0, 5.25, 3.10, 2.40, Math.PI / 2, 4, mats.aluWood);

  // 5. Office South Wall (z=7.2, x=2.0..6.0) — 100% SOLID
  addWallWithOpenings(2.0, 7.2, 6.0, 7.2);

  // 6. Bath 2 East Wall (x=4.8, z=7.2..8.7) — D4-B2
  addWallWithOpenings(4.8, 7.2, 4.8, 8.7, [
    { s1: 0.65, s2: 1.45, sillH: 0, headH: 2.05 } // z=7.85..8.65
  ]);
  addSwingingDoor(4.8, 8.65, 0.80, 2.05, Math.PI / 2, 0.32, mats.upvcWhite, { louver: true, frameMat: mats.upvcWhite });

  // 7. Storage North / Bath 2 South Wall (z=8.7, x=2.0..6.0) — D3-ST
  addWallWithOpenings(2.0, 8.7, 6.0, 8.7, [
    { s1: 2.95, s2: 3.85, sillH: 0, headH: 2.05 } // x=4.95..5.85
  ]);
  addSwingingDoor(5.85, 8.7, 0.90, 2.05, Math.PI, 0.32, mats.woodOakFlat, { frameMat: mats.teakDark });

  // 8. Kitchen North Partition (z=9.2, x=6.0..10.0 — moved 1.00 m North!) — D2 black 2-panel glass
  addWallWithOpenings(6.0, 9.2, 10.0, 9.2, [
    { s1: 2.10, s2: 3.95, sillH: 0, headH: 2.20 } // x=8.10..9.95
  ]);
  addSlidingDoor(9.025, 9.2, 1.85, 2.20, 0, 2, mats.aluBlack);

  // 9. Living / Carport & Living / Master Partition (x=10.0, z=3.3..12.2) — W1-A, W1-B & D3-MB
  addWallWithOpenings(10.0, 3.3, 10.0, 12.2, [
    { s1: 0.55, s2: 1.05, sillH: 0.80, headH: 2.75 }, // W1-A z=3.85..4.35
    { s1: 3.35, s2: 3.85, sillH: 0.80, headH: 2.75 }, // W1-B z=6.65..7.15 (leaves exact 2.30m TV wall)
    { s1: 4.60, s2: 5.50, sillH: 0, headH: 2.05 }     // D3-MB z=7.90..8.80
  ]);
  addWindowDetail(10.0, 4.10, 0.50, 0.80, 2.75, Math.PI / 2, mats.aluWood);
  addWindowDetail(10.0, 6.90, 0.50, 0.80, 2.75, Math.PI / 2, mats.aluWood);
  addSwingingDoor(10.0, 7.90, 0.90, 2.05, -Math.PI / 2, 0.35, mats.woodOakFlat, { frameMat: mats.teakDark });

  // 10. Master Bedroom North Wall (z=7.7, x=10.0..16.0) — W2 arched & W3 2-panel sliding (FIXED location!)
  addWallWithOpenings(10.0, 7.7, 16.0, 7.7, [
    { s1: 0.35, s2: 1.25, sillH: 0.30, headH: 2.55, arched: true }, // W2 x=10.35..11.25
    { s1: 4.15, s2: 5.60, sillH: 0.30, headH: 2.55 }                // W3 x=14.15..15.60
  ]);
  addWindowDetail(10.80, 7.7, 0.90, 0.30, 2.55, 0, mats.aluWood, { arched: true, extTrim: true });
  addWindowDetail(14.875, 7.7, 1.45, 0.30, 2.55, 0, mats.aluWood, { sliding: true });

  // 11. East Exterior Wall (x=16.0, z=7.7..12.2) — Dressing Alcove SOLID, W8-B1 above Master Bath toilet
  addWallWithOpenings(16.0, 7.7, 16.0, 12.2, [
    { s1: 2.60, s2: 3.10, sillH: 0.80, headH: 2.75 } // W8-B1 z=10.30..10.80
  ]);
  addWindowDetail(16.0, 10.55, 0.50, 0.80, 2.75, Math.PI / 2, mats.aluBlack, { frosted: true, awning: true, extTrimZ: 0.09 });

  // 12. Bath 1 West Wall (x=14.3, z=9.2..12.2) — 100% SOLID
  addWallWithOpenings(14.3, 9.2, 14.3, 12.2);

  // 13. Bath 1 North Wall (z=9.2, x=14.3..16.0) — D4-B1
  addWallWithOpenings(14.3, 9.2, 16.0, 9.2, [
    { s1: 0.15, s2: 0.95, sillH: 0, headH: 2.05 } // x=14.45..15.25
  ]);
  addSwingingDoor(14.45, 9.2, 0.80, 2.05, 0, -0.32, mats.upvcWhite, { louver: true, frameMat: mats.upvcWhite });

  // 14. South Rear Exterior Wall (z=12.2, x=2.0..16.0) — W6, W7, D5, W5-4, W5-5
  addWallWithOpenings(2.0, 12.2, 16.0, 12.2, [
    { s1: 1.10, s2: 2.70, sillH: 0.80, headH: 2.75 }, // W6   x=3.10..4.70
    { s1: 4.75, s2: 5.95, sillH: 1.05, headH: 2.75 }, // W7   x=6.75..7.95 (above kitchen sink)
    { s1: 7.00, s2: 7.90, sillH: 0, headH: 2.15 },    // D5   x=9.00..9.90
    { s1: 8.30, s2: 8.80, sillH: 0.80, headH: 2.75 }, // W5-4 x=10.30..10.80
    { s1: 10.85, s2: 11.35, sillH: 0.80, headH: 2.75 } // W5-5 x=12.85..13.35
  ]);
  addWindowDetail(3.90, 12.2, 1.60, 0.80, 2.75, 0, mats.aluBlack, { sliding: true, extTrimZ: 0.09 });
  addWindowDetail(7.35, 12.2, 1.20, 1.05, 2.75, 0, mats.aluBlack, { sliding: true, extTrimZ: 0.09 });
  addSwingingDoor(9.90, 12.2, 0.90, 2.15, Math.PI, 0.25, mats.upvcWhite, { glassTop: true, frameMat: mats.upvcWhite });
  addSconce(wallsGroup, 10.12, wallBaseY + 1.95, 12.31, 0);
  addWindowDetail(10.55, 12.2, 0.50, 0.80, 2.75, 0, mats.aluBlack, { extTrimZ: 0.09 });
  addWindowDetail(13.10, 12.2, 0.50, 0.80, 2.75, 0, mats.aluBlack, { extTrimZ: 0.09 });

  // Interior Bathroom Tiled Wall Linings (Bath 1 & Bath 2, subtle inset)
  addBox(wallsGroup, 15.91, wetFloorY + 1.25, 10.70, 0.02, 2.5, 2.86, mats.tileBath);
  addBox(wallsGroup, 14.39, wetFloorY + 1.25, 10.70, 0.02, 2.5, 2.86, mats.tileBath);
  addBox(wallsGroup, 15.15, wetFloorY + 1.25, 12.11, 0.02, 2.5, 1.56, mats.tileBath, { rotY: Math.PI / 2 });
  addBox(wallsGroup, 3.40, wetFloorY + 1.25, 7.29, 2.66, 2.5, 0.02, mats.tileBath);
  addBox(wallsGroup, 2.09, wetFloorY + 1.25, 7.95, 0.02, 2.5, 1.38, mats.tileBath);

  // Kitchen White Subway Tile Backsplash (on wallsGroup so hides with walls)
  addBox(wallsGroup, 6.09, wetFloorY + 1.22, 11.12, 0.02, 0.72, 2.02, mats.subwayTile);
  addBox(wallsGroup, 7.05, wetFloorY + 1.22, 12.11, 1.92, 0.72, 0.02, mats.subwayTile);

  // MDB Electrical Panel on Kitchen North Wall (moved clear of fridge NW)
  addBox(wallsGroup, 7.35, wetFloorY + 1.80, 9.31, 0.42, 0.52, 0.06, mats.upvcWhite);
  addBox(wallsGroup, 7.35, wetFloorY + 1.80, 9.345, 0.34, 0.42, 0.02, mats.steelDark);

  // Living Room Wood Slat Accent Wall (strictly z=4.45..6.55 clear of W1-A & W1-B!) + 65" OLED TV
  for (let sz = 4.48; sz <= 6.54; sz += 0.12) {
    addBox(wallsGroup, 9.90, wallBaseY + 1.50, sz, 0.035, 2.94, 0.055, mats.teak, { castShadow: true });
  }
  addBox(wallsGroup, 9.85, wallBaseY + 1.48, 5.50, 0.05, 0.88, 1.54, mats.tvScreen, { castShadow: true });

  // Exterior Decorative U-PVC Reveal Groove & Crown Moulding Band (A-301 / A-302)
  addBox(wallsGroup, 9.0, 3.55, 12.29, 14.08, 0.12, 0.06, mats.trimWhite);
  addBox(wallsGroup, 1.91, 3.55, 7.75, 0.06, 0.12, 8.98, mats.trimWhite);
  addBox(wallsGroup, 16.09, 3.55, 9.95, 0.06, 0.12, 4.58, mats.trimWhite);
  addBox(wallsGroup, 4.0, 3.55, 3.21, 4.04, 0.12, 0.06, mats.trimWhite);
  // Subtle accent vertical fluted WPC panel on front corner beside W4-1 (Japandi render echo!)
  for (let sx = 2.08; sx <= 2.52; sx += 0.08) {
    addBox(wallsGroup, sx, wallBaseY + 1.45, 3.20, 0.04, 2.90, 0.04, mats.teak, { castShadow: true });
  }
  // Stepped corner pilasters (ผนังพอกย่อมุม A-801)
  [
    [2.0, 3.3], [2.0, 12.2], [16.0, 12.2], [16.0, 7.7]
  ].forEach(([cx, cz]) => {
    addBox(wallsGroup, cx, wallBaseY + 1.50, cz, 0.30, 3.04, 0.30, mats.stucco, { castShadow: true });
  });

  // ==================== 3.2 PORCH & CARPORT COLUMNS + WIDE PORTAL ARCHES (R=0.35 m) ====================
  const colPositions = [
    [6.0, 2.0, true],
    [10.0, 2.0, true],
    [16.0, 2.0, true],
    [16.0, 4.85, false]
  ];
  colPositions.forEach(([cx, cz, hasSconce]) => {
    // Grounded column shaft from 0.0 to 3.58 with stepped plinth base & capital
    addBox(wallsGroup, cx, 1.79, cz, 0.32, 3.58, 0.32, mats.stucco, { castShadow: true });
    addBox(wallsGroup, cx, 0.18, cz, 0.40, 0.36, 0.40, mats.plinth);
    addBox(wallsGroup, cx, 3.52, cz, 0.38, 0.12, 0.38, mats.trimWhite);
    if (hasSconce) {
      addSconce(wallsGroup, cx, 2.15, cz - 0.185, Math.PI);
    }
  });

  // True Wide Japandi Portal Arches per A-301 (clear height 3.10 m, R=0.35 m corner fillets, top meets 3.58 m)
  const porchArch = new THREE.Mesh(createPortalArchHeaderGeometry(3.72, 0.78, 0.35, 0.28), mats.stucco);
  porchArch.position.set(8.0, 2.80, 2.0);
  porchArch.castShadow = true;
  porchArch.receiveShadow = true;
  wallsGroup.add(porchArch);

  const garageArch = new THREE.Mesh(createPortalArchHeaderGeometry(5.72, 0.78, 0.35, 0.28), mats.stucco);
  garageArch.position.set(13.0, 2.80, 2.0);
  garageArch.castShadow = true;
  garageArch.receiveShadow = true;
  wallsGroup.add(garageArch);

  const sideGarageArch = new THREE.Mesh(createPortalArchHeaderGeometry(5.42, 0.78, 0.35, 0.28), mats.stucco);
  sideGarageArch.rotation.y = Math.PI / 2;
  sideGarageArch.position.set(16.0, 2.80, 4.85);
  sideGarageArch.castShadow = true;
  sideGarageArch.receiveShadow = true;
  wallsGroup.add(sideGarageArch);

  // ==================== 4. REALISTIC INTERIOR FURNITURE, APPLIANCES & 2 CARS ====================
  const fl = wallBaseY;     // +0.50
  const fw = wetFloorY;     // +0.40

  // --- Home Office ---
  // Bookshelf: 0.60 x 3.00 x 2.00 m (clear ~0.78 m on North side)
  const bsX = 2.42;
  const bsZ = 5.58;
  addBox(scene, bsX - 0.27, fl + 1.00, bsZ, 0.04, 2.00, 3.00, mats.woodOakFlat, { castShadow: true }); // back
  [0.02, 0.48, 0.96, 1.44, 1.98].forEach((sy) =>
    addBox(scene, bsX, fl + sy, bsZ, 0.58, 0.04, 3.00, mats.woodOak, { castShadow: true })
  );
  [-1.48, -0.74, 0, 0.74, 1.48].forEach((dz) =>
    addBox(scene, bsX, fl + 1.00, bsZ + dz, 0.58, 2.00, 0.04, mats.woodOakFlat)
  );
  // Decorative book rows on shelves (cached materials)
  const bookMats = [0xd9cbb8, 0x8d977d, 0xb88652, 0x64748b, 0xf1ece3, 0x78716c].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })
  );
  [0.52, 1.00, 1.48].forEach((sy, ri) => {
    for (let bi = 0; bi < 7; bi++) {
      const bz = bsZ - 1.15 + bi * 0.36 + (ri % 2) * 0.06;
      const bh = 0.26 + ((bi + ri) % 3) * 0.05;
      addBox(scene, bsX + 0.05, fl + sy + bh / 2, bz, 0.26, bh, 0.08 + (bi % 2) * 0.04,
        bookMats[(bi + ri) % bookMats.length]
      );
    }
  });

  // 2 Parallel Back-to-Back Desks (1.60 x 0.70 m each) facing North-South
  [4.90, 5.60].forEach((dz) => {
    addBox(scene, 4.25, fl + 0.73, dz, 1.60, 0.05, 0.70, mats.woodOak, { castShadow: true });
    addBox(scene, 3.50, fl + 0.36, dz, 0.05, 0.72, 0.64, mats.steelDark);
    addBox(scene, 5.00, fl + 0.36, dz, 0.05, 0.72, 0.64, mats.steelDark);
  });
  // Dual Monitors facing North & South
  [5.08, 5.42].forEach((mz, idx) => {
    addBox(scene, 4.25, fl + 0.99, mz, 0.72, 0.38, 0.035, mats.tvScreen, { castShadow: true });
    addBox(scene, 4.25, fl + 0.81, mz + (idx === 0 ? -0.04 : 0.04), 0.16, 0.12, 0.06, mats.steelDark);
    // Keyboard
    addBox(scene, 4.25, fl + 0.765, idx === 0 ? 4.78 : 5.72, 0.42, 0.015, 0.14, mats.aluBlack);
  });
  // 2 Ergonomic Chairs
  [
    [4.25, 4.22, 3.98],
    [4.25, 6.28, 6.52]
  ].forEach(([cx, cz, backZ]) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.40, 12), mats.steelDark);
    base.position.set(cx, fl + 0.21, cz);
    scene.add(base);
    addBox(scene, cx, fl + 0.44, cz, 0.48, 0.08, 0.48, mats.linenAccent, { castShadow: true });
    addBox(scene, cx, fl + 0.78, backZ, 0.44, 0.56, 0.06, mats.steelDark, { castShadow: true });
    addBox(scene, cx, fl + 0.04, cz, 0.52, 0.04, 0.52, mats.steelDark);
  });
  // Compact Router / Tapo H500 / UPS Side Console near D-OF (x=5.32, z=6.65)
  addBox(scene, 5.32, fl + 0.30, 6.68, 0.52, 0.60, 0.38, mats.woodOakFlat, { castShadow: true });

  // AC Units (AIR-1 above D1, AIR-2 slim above W4, AIR-3 Storage, AIR-4 Master West Wall)
  const addAcUnit = (x, y, z, rotY = 0) => {
    const ag = new THREE.Group();
    ag.position.set(x, y, z);
    ag.rotation.y = rotY;
    addBox(ag, 0, 0, 0, 0.92, 0.26, 0.22, mats.acWhite, { castShadow: true });
    addBox(ag, 0, -0.09, 0.08, 0.84, 0.04, 0.08, mats.steelDark);
    wallsGroup.add(ag);
  };
  addAcUnit(8.0, wallBaseY + 2.62, 3.49, 0);                     // AIR-1 above double teak door D1
  addAcUnit(4.0, wallBaseY + 2.86, 3.49, 0);                     // AIR-2 slim above W4 windows
  addAcUnit(4.0, wallBaseY + 2.62, 12.01, Math.PI);              // AIR-3 Storage
  addAcUnit(10.19, wallBaseY + 2.58, 10.05, Math.PI / 2);        // AIR-4 Master West wall (relocated!)

  // --- Living & Dining Area ---
  addBox(scene, 7.82, fl + 0.012, 5.50, 2.52, 0.018, 2.75, mats.rug);
  // 3-seater Japandi linen sofa
  addBox(scene, 7.12, fl + 0.20, 5.50, 0.90, 0.28, 2.25, mats.woodOakFlat, { castShadow: true });
  [4.78, 5.50, 6.22].forEach((cz) => {
    addBox(scene, 7.16, fl + 0.38, cz, 0.80, 0.14, 0.69, mats.linen, { castShadow: true });
  });
  addBox(scene, 6.76, fl + 0.56, 5.50, 0.22, 0.50, 2.25, mats.linenAccent, { castShadow: true });
  addBox(scene, 7.12, fl + 0.44, 4.38, 0.90, 0.30, 0.16, mats.linenAccent);
  addBox(scene, 7.12, fl + 0.44, 6.62, 0.90, 0.30, 0.16, mats.linenAccent);
  [
    [6.96, 4.78, mats.olivePillow],
    [6.96, 5.50, mats.linen],
    [6.96, 6.22, mats.olivePillow]
  ].forEach(([px, pz, pMat]) => addBox(scene, px, fl + 0.58, pz, 0.15, 0.28, 0.36, pMat, { rotZ: 0.18 }));

  // Round travertine coffee table + ceramic vase
  const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 32), mats.marble);
  coffeeTop.position.set(8.22, fl + 0.38, 5.50);
  coffeeTop.castShadow = true;
  scene.add(coffeeTop);
  const coffeePed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.35, 24), mats.woodOakFlat);
  coffeePed.position.set(8.22, fl + 0.18, 5.50);
  scene.add(coffeePed);
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 18), mats.ceramicWhite);
  vase.position.set(8.22, fl + 0.51, 5.50);
  scene.add(vase);

  // Floating TV Console (strictly under W1-A..W1-B center section)
  addBox(scene, 9.70, fl + 0.28, 5.50, 0.40, 0.34, 2.02, mats.woodOak, { castShadow: true });
  // Corner indoor Olive/Fiddle plant
  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.36, 18), mats.ceramicWhite);
  potMesh.position.set(9.52, fl + 0.18, 3.68);
  potMesh.castShadow = true;
  scene.add(potMesh);
  const pStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 8), mats.trunk);
  pStem.position.set(9.52, fl + 0.55, 3.68);
  scene.add(pStem);
  const pLeaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 2), mats.leaf1);
  pLeaves.position.set(9.52, fl + 0.92, 3.68);
  scene.add(pLeaves);

  // 6-Seat Dining Table (x=8.075, z=7.80)
  addBox(scene, 8.075, fl + 0.74, 7.80, 1.65, 0.055, 0.90, mats.woodOak, { castShadow: true });
  [
    [7.36, 7.46], [8.79, 7.46], [7.36, 8.14], [8.79, 8.14]
  ].forEach(([lx, lz]) => addBox(scene, lx, fl + 0.36, lz, 0.065, 0.72, 0.065, mats.teak));
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.08, 20), mats.ceramicWhite);
  bowl.position.set(8.075, fl + 0.81, 7.80);
  scene.add(bowl);
  [7.55, 8.075, 8.60].forEach((cx) => {
    [
      [7.08, 6.92],
      [8.52, 8.68]
    ].forEach(([seatZ, backZ]) => {
      addBox(scene, cx, fl + 0.44, seatZ, 0.40, 0.06, 0.38, mats.linen, { castShadow: true });
      addBox(scene, cx, fl + 0.69, backZ, 0.40, 0.38, 0.05, mats.woodOakFlat, { castShadow: true });
      addBox(scene, cx - 0.15, fl + 0.22, seatZ - 0.14, 0.035, 0.42, 0.035, mats.teak);
      addBox(scene, cx + 0.15, fl + 0.22, seatZ - 0.14, 0.035, 0.42, 0.035, mats.teak);
      addBox(scene, cx - 0.15, fl + 0.22, seatZ + 0.14, 0.035, 0.42, 0.035, mats.teak);
      addBox(scene, cx + 0.15, fl + 0.22, seatZ + 0.14, 0.035, 0.42, 0.035, mats.teak);
    });
  });

  // --- Closed Kitchen (4.00 x 3.00 m, floor +0.40) ---
  // French-door stainless Refrigerator at NW head of counter (x=6.47, z=9.67)
  addBox(scene, 6.47, fw + 0.92, 9.67, 0.72, 1.84, 0.74, mats.stainless, { castShadow: true });
  addBox(scene, 6.84, fw + 1.18, 9.48, 0.02, 0.56, 0.02, mats.chrome);
  addBox(scene, 6.84, fw + 1.18, 9.86, 0.02, 0.56, 0.02, mats.chrome);
  addBox(scene, 6.835, fw + 0.92, 9.67, 0.015, 1.78, 0.02, mats.steelDark);

  // L-Shape Counter (West leg + South leg) + Stone Top
  addBox(scene, 6.40, fw + 0.43, 11.12, 0.60, 0.86, 1.96, mats.linen, { castShadow: true });
  addBox(scene, 7.05, fw + 0.43, 11.81, 1.90, 0.86, 0.60, mats.linen, { castShadow: true });
  addBox(scene, 6.40, fw + 0.88, 11.12, 0.64, 0.05, 2.00, mats.counterStone);
  addBox(scene, 7.05, fw + 0.88, 11.81, 1.94, 0.05, 0.64, mats.counterStone);

  // Gas/Induction 4-burner Hob + Chimney Range Hood (hood & flue on wallsGroup so they hide cleanly with walls)
  addBox(scene, 6.40, fw + 0.915, 10.95, 0.44, 0.03, 0.66, mats.tvScreen);
  addBox(wallsGroup, 6.42, fw + 2.02, 10.95, 0.52, 0.16, 0.76, mats.stainless, { castShadow: true });
  addBox(wallsGroup, 6.32, fw + 2.52, 10.95, 0.26, 0.84, 0.30, mats.stainless);

  // Recessed Double Sink & Gooseneck Faucet under W7 (x=7.35, z=11.81)
  addBox(scene, 7.35, fw + 0.905, 11.81, 0.96, 0.03, 0.44, mats.stainless);
  addBox(scene, 7.35, fw + 1.06, 12.00, 0.03, 0.28, 0.03, mats.chrome);
  addBox(scene, 7.35, fw + 1.19, 11.90, 0.03, 0.03, 0.18, mats.chrome);

  // Upper Wall Cabinets on West wall (clear of hood)
  addBox(wallsGroup, 6.28, fw + 2.15, 11.75, 0.34, 0.72, 0.65, mats.woodOak, { castShadow: true });

  // Front-Load Washing Machine beside D5 (x=8.50, z=11.74)
  addBox(scene, 8.50, fw + 0.44, 11.74, 0.72, 0.88, 0.68, mats.ceramicWhite, { castShadow: true });
  const washDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), mats.carGlass);
  washDoor.rotation.x = Math.PI / 2;
  washDoor.position.set(8.50, fw + 0.46, 11.39);
  scene.add(washDoor);
  const washRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 24), mats.chrome);
  washRing.position.set(8.50, fw + 0.46, 11.38);
  scene.add(washRing);

  // --- Bath 1 (Master Bath — Exact A-501 & 2D!) ---
  // Frameless shower screen at z=11.00
  addBox(scene, 15.15, fw + 1.02, 11.00, 1.48, 2.04, 0.025, mats.glassShower);
  addBox(scene, 15.15, fw + 2.04, 11.00, 1.50, 0.03, 0.04, mats.chrome);
  // Rain shower column on East wet wall
  addBox(scene, 15.72, fw + 1.45, 11.58, 0.04, 1.25, 0.04, mats.chrome);
  const rs1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), mats.chrome);
  rs1.position.set(15.54, fw + 2.06, 11.58);
  scene.add(rs1);
  // Vanity + Mirror + Vessel Sink on East Wall (x=15.62, z=9.69, facing West!)
  addBox(scene, 15.62, fw + 0.56, 9.69, 0.54, 0.48, 0.78, mats.woodOakFlat, { castShadow: true });
  addBox(scene, 15.62, fw + 0.82, 9.69, 0.56, 0.04, 0.80, mats.marble);
  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.10, 20), mats.ceramicWhite);
  s1.position.set(15.58, fw + 0.89, 9.69);
  scene.add(s1);
  addBox(wallsGroup, 15.89, fw + 1.45, 9.69, 0.03, 0.84, 0.66, mats.glassClear);
  // One-piece Toilet on East Wall right under W8-B1 (x=15.58, z=10.55, facing West!)
  addBox(scene, 15.76, fw + 0.56, 10.55, 0.22, 0.42, 0.36, mats.ceramicWhite);
  addBox(scene, 15.48, fw + 0.22, 10.55, 0.50, 0.40, 0.36, mats.ceramicWhite, { castShadow: true });

  // --- Bath 2 (Common Bath — Exact A-501 & 2D!) ---
  addBox(scene, 3.14, fw + 1.02, 7.95, 0.025, 2.04, 1.32, mats.glassShower);
  addBox(scene, 3.14, fw + 2.04, 7.95, 0.04, 0.03, 1.34, mats.chrome);
  addBox(scene, 2.18, fw + 1.45, 7.65, 0.04, 1.25, 0.04, mats.chrome);
  const rs2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), mats.chrome);
  rs2.position.set(2.36, fw + 2.06, 7.65);
  scene.add(rs2);
  // Toilet on North Wall (x=3.67, z=7.59, facing South!)
  addBox(scene, 3.67, fw + 0.56, 7.42, 0.36, 0.42, 0.22, mats.ceramicWhite);
  addBox(scene, 3.67, fw + 0.22, 7.68, 0.36, 0.40, 0.48, mats.ceramicWhite, { castShadow: true });
  // Vanity + Sink on North Wall (x=4.37, z=7.48, facing South!)
  addBox(scene, 4.37, fw + 0.56, 7.48, 0.58, 0.46, 0.40, mats.woodOakFlat, { castShadow: true });
  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.09, 20), mats.ceramicWhite);
  s2.position.set(4.37, fw + 0.84, 7.48);
  scene.add(s2);
  addBox(wallsGroup, 4.37, fw + 1.42, 7.31, 0.54, 0.72, 0.03, mats.glassClear);

  // --- Master Bedroom + Dressing Alcove ---
  addBox(scene, 11.825, fl + 0.012, 10.75, 2.85, 0.018, 2.65, mats.rug);
  // King Bed centered between W5-4 (10.55) and W5-5 (13.10)
  addBox(scene, 11.825, fl + 0.21, 11.01, 1.96, 0.34, 2.12, mats.woodOakFlat, { castShadow: true });
  addBox(scene, 11.825, fl + 0.32, 11.00, 1.88, 0.22, 2.02, mats.linen, { castShadow: true });
  addBox(scene, 11.825, fl + 0.36, 10.56, 1.92, 0.26, 1.18, mats.linenAccent);
  addBox(scene, 11.825, fl + 0.58, 12.04, 2.60, 1.12, 0.12, mats.teak, { castShadow: true });
  // 4 Layered Pillows
  [11.38, 12.27].forEach((px) => {
    addBox(scene, px, fl + 0.50, 11.74, 0.66, 0.16, 0.38, mats.ceramicWhite);
    addBox(scene, px, fl + 0.50, 11.46, 0.50, 0.14, 0.28, mats.olivePillow, { rotX: -0.25 });
  });
  // Nightstands + Warm Bedside Lamps
  [10.60, 13.05].forEach((nx) => {
    addBox(scene, nx, fl + 0.24, 11.75, 0.44, 0.44, 0.40, mats.woodOak, { castShadow: true });
    const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.18, 16), mats.sconceGlow);
    lShade.position.set(nx, fl + 0.62, 11.75);
    scene.add(lShade);
  });
  // End-of-bed bench
  addBox(scene, 11.825, fl + 0.22, 9.65, 1.48, 0.36, 0.42, mats.linen, { castShadow: true });

  // TV Console + 55" TV on North Wall (clear of W2!)
  addBox(scene, 12.05, fl + 0.26, 8.00, 1.80, 0.44, 0.36, mats.woodOak, { castShadow: true });
  addBox(wallsGroup, 12.05, fl + 1.45, 7.82, 1.32, 0.76, 0.05, mats.tvScreen, { castShadow: true });

  // Wardrobes along Bath 1 West Wall: Small 1.00m (North) + Main 2.00m (South)
  addBox(scene, 13.91, fl + 1.32, 9.70, 0.64, 2.64, 0.96, mats.woodOak, { castShadow: true });
  addBox(scene, 13.91, fl + 1.32, 11.18, 0.64, 2.64, 1.96, mats.woodOakFlat, { castShadow: true });
  // Wardrobe vertical brass handles & door seam grooves
  [9.46, 9.94, 10.68, 11.18, 11.68].forEach((hz) => {
    addBox(scene, 13.575, fl + 1.25, hz, 0.02, 0.42, 0.02, mats.brass);
    addBox(scene, 13.585, fl + 1.32, hz + 0.04, 0.015, 2.58, 0.015, mats.teakDark);
  });

  // Dressing Table + Backlit Mirror + Stool in Alcove (against solid East wall x=16.0!)
  addBox(scene, 15.68, fl + 0.37, 8.32, 0.50, 0.74, 0.92, mats.woodOak, { castShadow: true });
  addBox(wallsGroup, 15.89, fl + 1.26, 8.32, 0.03, 0.92, 0.70, mats.glassClear);
  addBox(wallsGroup, 15.90, fl + 1.26, 8.32, 0.02, 0.98, 0.76, mats.sconceGlow);
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.42, 18), mats.linenAccent);
  stool.position.set(15.16, fl + 0.21, 8.32);
  stool.castShadow = true;
  scene.add(stool);

  // --- 2 Realistic Cars in Carport (Pearl White SUV + Metallic Silver Sedan) ---
  const addRealisticCar = (cx, cz, bodyColor, suv = false) => {
    const cg = new THREE.Group();
    cg.position.set(cx, carportFloorY, cz);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      roughness: 0.18,
      metalness: suv ? 0.28 : 0.62,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    const length = suv ? 4.42 : 4.28;
    const bodyH = suv ? 0.66 : 0.52;
    const cabinH = suv ? 0.62 : 0.48;
    const width = suv ? 1.84 : 1.78;

    const bodyGeo = createCarProfileGeometry({ length, bodyH, cabinH, width, suv });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.22;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    cg.add(bodyMesh);

    // Tinted cabin glazing wrap (windshield, rear window, side windows)
    addBox(cg, 0, 0.22 + bodyH + cabinH * 0.44, suv ? 0.22 : 0.26, width - 0.14, cabinH * 0.72, suv ? 2.15 : 1.82, mats.carGlass);
    // Front grille
    addBox(cg, 0, 0.44, -length / 2 - 0.02, width * 0.48, 0.22, 0.04, mats.aluBlack);
    // LED DRL Headlights & Rear Tail Lightbar
    [-0.64, 0.64].forEach((ox) => {
      addBox(cg, ox, 0.22 + bodyH * 0.72, -length / 2 - 0.02, 0.34, 0.09, 0.04, mats.headlightGlow);
      addBox(cg, ox, 0.22 + bodyH * 0.80, length / 2 + 0.02, 0.38, 0.09, 0.04, mats.taillightGlow);
    });
    addBox(cg, 0, 0.22 + bodyH * 0.80, length / 2 + 0.02, width * 0.72, 0.04, 0.03, mats.taillightGlow);
    // Side mirrors
    [-width / 2 - 0.08, width / 2 + 0.08].forEach((mx) =>
      addBox(cg, mx, 0.22 + bodyH + 0.08, -0.58, 0.16, 0.1, 0.12, bodyMat)
    );
    // 4 Wheels + Alloy Rims
    const wheelR = suv ? 0.34 : 0.30;
    [
      [-width / 2 + 0.04, -1.32],
      [width / 2 - 0.04, -1.32],
      [-width / 2 + 0.04, 1.32],
      [width / 2 - 0.04, 1.32]
    ].forEach(([wx, wz]) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.22, 24), mats.tire);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, wheelR, wz);
      tire.castShadow = true;
      cg.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.62, wheelR * 0.62, 0.24, 16), mats.alloy);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, wheelR, wz);
      cg.add(rim);
    });

    scene.add(cg);
  };
  addRealisticCar(11.60, 4.85, 0xf7f8fa, true);  // Pearl White SUV
  addRealisticCar(14.35, 4.90, 0x9aa4b0, false); // Metallic Silver-Grey Sedan

  // --- SW Utility Pad: 1,500L Water Tank, Pump & Exterior AC Condensing Units (CDU-1..4) ---
  addBox(scene, 1.05, 0.06, 13.6, 1.65, 0.12, 1.45, mats.plinth);
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.42, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.28, clearcoat: 0.55 })
  );
  tank.position.set(0.76, 0.82, 13.60);
  tank.castShadow = true;
  scene.add(tank);
  addBox(scene, 1.52, 0.34, 13.62, 0.42, 0.42, 0.40, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));

  // 4 Exterior AC Condensing Units (CDU — grounded with neat support blocks on wallsGroup)
  [
    [1.62, 4.5, Math.PI / 2],    // CDU-2 West side (Office)
    [1.62, 10.6, Math.PI / 2],   // CDU-3 West side (Storage)
    [16.38, 11.4, Math.PI / 2],  // CDU-4 East rear (Master)
    [10.2, 12.56, 0]             // CDU-1 South side
  ].forEach(([cx, cz, ry]) => {
    const cdu = new THREE.Group();
    cdu.position.set(cx, 0.34, cz);
    cdu.rotation.y = ry;
    addBox(cdu, 0, 0, 0, 0.72, 0.52, 0.26, mats.acWhite, { castShadow: true });
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), mats.steelDark);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(-0.12, 0.02, 0.13);
    cdu.add(fan);
    wallsGroup.add(cdu);
  });

  // ==================== 5. ROOF, RIDGES, EAVES, PORCH CEILING & GARAGE CEILING ====================
  // ALL items below live inside roofGroup so hiding the roof hides:
  //   - Hip roof tiles, ridge cap, all 4 diagonal hip ridge caps
  //   - Stepped white fascia boards & dark grey gutters
  //   - Perimeter eaves wood soffit overhang (0.85 m)
  //   - Porch wood ceiling (ฝ้าเฉลียง) + 2 recessed LED downlights
  //   - Garage wood ceiling (ฝ้าโรงรถ) + 4 recessed LED downlights
  //   - 2 hanging dining pendant lamps
  const xMin = 1.15;
  const xMax = 16.85;
  const zMin = 1.15;
  const zMax = 13.05;
  const rW = xMax - xMin;
  const rD = zMax - zMin;
  const midX = (xMin + xMax) / 2;
  const midZ = (zMin + zMax) / 2;

  const { geometry: hipGeo, corners } = buildHipRoofGeometry(xMin, xMax, zMin, zMax, yEaves, yRidge);
  const hipMesh = new THREE.Mesh(hipGeo, mats.roofTile);
  hipMesh.castShadow = true;
  hipMesh.receiveShadow = true;
  roofGroup.add(hipMesh);

  // Top ridge cap + all 4 diagonal hip ridge caps (ครอบสันหลังคา & ครอบสันตะเข้)
  roofGroup.add(createRidgeCapMesh(corners.rW, corners.rE, 0.115, mats.roofRidge));
  roofGroup.add(createRidgeCapMesh(corners.nw, corners.rW, 0.095, mats.roofRidge));
  roofGroup.add(createRidgeCapMesh(corners.sw, corners.rW, 0.095, mats.roofRidge));
  roofGroup.add(createRidgeCapMesh(corners.ne, corners.rE, 0.095, mats.roofRidge));
  roofGroup.add(createRidgeCapMesh(corners.se, corners.rE, 0.095, mats.roofRidge));

  // Stepped 2-in-1 Fascia Boards (ไม้ปิดเชิงชาย) + Dark Grey Gutters
  const fH1 = 0.16;
  const fH2 = 0.10;
  [
    [midX, yEaves - 0.04, zMin, rW + 0.10, 0.08],
    [midX, yEaves - 0.04, zMax, rW + 0.10, 0.08],
    [xMin, yEaves - 0.04, midZ, 0.08, rD + 0.10],
    [xMax, yEaves - 0.04, midZ, 0.08, rD + 0.10]
  ].forEach(([fx, fy, fz, fw2, fd2]) => {
    addBox(roofGroup, fx, fy, fz, fw2, fH1, fd2, mats.trimWhite, { castShadow: true });
    addBox(roofGroup, fx, fy + 0.08, fz, fw2 + 0.08, fH2, fd2 + 0.08, mats.gutterDark);
  });

  // Perimeter Eaves Wood Soffit Strips (0.85 m outside house perimeter — leaves interior open!)
  const soffitY = yEaves - 0.10;
  const soffitT = 0.06;
  // North overhang strip (z=1.15..2.00)
  addBox(roofGroup, midX, soffitY, 1.575, rW - 0.08, soffitT, 0.85, mats.soffitWood);
  // North-West overhang infill over setback beside Office (x=2.0..6.0, z=2.0..3.3)
  addBox(roofGroup, 4.0, soffitY, 2.65, 4.0, soffitT, 1.30, mats.soffitWood);
  // South overhang strip (z=12.20..13.05)
  addBox(roofGroup, midX, soffitY, 12.625, rW - 0.08, soffitT, 0.85, mats.soffitWood);
  // West overhang strip (x=1.15..2.00)
  addBox(roofGroup, 1.575, soffitY, midZ, 0.85, soffitT, rD - 1.70, mats.soffitWood);
  // East overhang strip (x=16.00..16.85)
  addBox(roofGroup, 16.425, soffitY, midZ, 0.85, soffitT, rD - 1.70, mats.soffitWood);

  // Porch Wood Ceiling (ฝ้าเฉลียง: x=6..10, z=2.0..3.3) + 2 Recessed Downlights
  addBox(roofGroup, 8.0, ceilingPorchGarageY, 2.65, 4.0, 0.08, 1.34, mats.soffitWood, { castShadow: false });
  // Garage/Carport Wood Ceiling (ฝ้าโรงรถ: x=10..16, z=2.0..7.7) + 4 Recessed Downlights
  addBox(roofGroup, 13.0, ceilingPorchGarageY, 4.85, 6.0, 0.08, 5.74, mats.soffitWood, { castShadow: false });

  [
    [7.2, 2.65], [8.8, 2.65],
    [11.6, 3.6], [14.4, 3.6], [11.6, 6.0], [14.4, 6.0]
  ].forEach(([lx, lz]) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.025, 18), mats.aluBlack);
    ring.position.set(lx, ceilingPorchGarageY - 0.045, lz);
    roofGroup.add(ring);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.028, 18), mats.downlightGlow);
    bulb.position.set(lx, ceilingPorchGarageY - 0.048, lz);
    roofGroup.add(bulb);
  });

  // 2 Hanging Dining Pendant Lamps (inside roofGroup so they don't float when roof is hidden!)
  [7.68, 8.42].forEach((lx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.02, 8), mats.aluBlack);
    rod.position.set(lx, 2.99, 7.80);
    roofGroup.add(rod);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.14, 24), mats.teak);
    shade.position.set(lx, 2.48, 7.80);
    roofGroup.add(shade);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mats.downlightGlow);
    glow.position.set(lx, 2.43, 7.80);
    roofGroup.add(glow);
  });

  return {
    wallsGroup,
    roofGroup,
    roofTranslucentMats,
    emissiveLights
  };
}
