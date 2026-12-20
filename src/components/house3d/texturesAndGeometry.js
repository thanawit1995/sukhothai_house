import * as THREE from 'three';

function createCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { color = true, maxAniso = 8, repeatX = 1, repeatY = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for repeatable procedural grain
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWoodPair({ baseRGB, grainDark, grainLight, plankCount = 8, seed = 11, maxAniso = 8 }) {
  const { canvas: cCol, ctx: ctxC } = createCanvas(512);
  const { canvas: cBmp, ctx: ctxB } = createCanvas(512);
  const rng = mulberry32(seed);
  const plankH = 512 / plankCount;

  ctxC.fillStyle = `rgb(${baseRGB[0]},${baseRGB[1]},${baseRGB[2]})`;
  ctxC.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, 512, 512);

  for (let row = 0; row < plankCount; row++) {
    const y = row * plankH;
    const shift = ((row * 197) % 512);
    const tone = Math.round((rng() - 0.5) * 18);
    const warm = Math.round((rng() - 0.5) * 8);
    ctxC.fillStyle = `rgb(${Math.min(255, Math.max(0, baseRGB[0] + tone + warm))},${Math.min(
      255,
      Math.max(0, baseRGB[1] + tone)
    )},${Math.min(255, Math.max(0, baseRGB[2] + tone - warm))})`;
    ctxC.fillRect(0, y, 512, plankH);

    const bmpShade = 135 + Math.round((rng() - 0.5) * 20);
    ctxB.fillStyle = `rgb(${bmpShade},${bmpShade},${bmpShade})`;
    ctxB.fillRect(0, y, 512, plankH);

    // Organic wood grain lines
    const lines = Math.round(14 + rng() * 10);
    for (let g = 0; g < lines; g++) {
      const gy = y + (g / lines) * plankH;
      const amp = (rng() - 0.5) * 5;
      const isDark = rng() > 0.35;
      ctxC.strokeStyle = isDark ? grainDark : grainLight;
      ctxC.lineWidth = 0.8 + rng() * 1.4;
      ctxC.beginPath();
      ctxC.moveTo(0, gy);
      ctxC.bezierCurveTo(170, gy + amp, 340, gy - amp, 512, gy);
      ctxC.stroke();

      ctxB.strokeStyle = isDark ? 'rgba(60,60,60,0.22)' : 'rgba(200,200,200,0.18)';
      ctxB.lineWidth = 1;
      ctxB.beginPath();
      ctxB.moveTo(0, gy);
      ctxB.bezierCurveTo(170, gy + amp, 340, gy - amp, 512, gy);
      ctxB.stroke();
    }

    // Subtle knot occasionally
    if (rng() > 0.72) {
      const kx = 40 + rng() * 432;
      const ky = y + plankH * (0.28 + rng() * 0.44);
      const grad = ctxC.createRadialGradient(kx, ky, 1, kx, ky, 10 + rng() * 8);
      grad.addColorStop(0, 'rgba(90,58,32,0.22)');
      grad.addColorStop(1, 'rgba(90,58,32,0)');
      ctxC.fillStyle = grad;
      ctxC.beginPath();
      ctxC.ellipse(kx, ky, 16, 6, 0, 0, Math.PI * 2);
      ctxC.fill();
    }

    // Crisp plank seam
    ctxC.strokeStyle = 'rgba(85,56,30,0.28)';
    ctxC.lineWidth = 1.6;
    ctxC.beginPath();
    ctxC.moveTo(0, y);
    ctxC.lineTo(512, y);
    ctxC.stroke();
    ctxC.beginPath();
    ctxC.moveTo(shift, y);
    ctxC.lineTo(shift, y + plankH);
    ctxC.stroke();

    ctxB.strokeStyle = '#303030';
    ctxB.lineWidth = 2;
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(512, y);
    ctxB.stroke();
    ctxB.beginPath();
    ctxB.moveTo(shift, y);
    ctxB.lineTo(shift, y + plankH);
    ctxB.stroke();
  }

  return {
    map: finalizeTexture(cCol, { color: true, maxAniso }),
    bumpMap: finalizeTexture(cBmp, { color: false, maxAniso })
  };
}

function buildStuccoPair(maxAniso = 8) {
  const { canvas: cCol, ctx: ctxC } = createCanvas(512);
  const { canvas: cBmp, ctx: ctxB } = createCanvas(512);
  const rng = mulberry32(42);

  ctxC.fillStyle = '#f7f3eb';
  ctxC.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, 512, 512);

  // Broad trowel mottling
  for (let i = 0; i < 65; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 35 + rng() * 65;
    const g = ctxC.createRadialGradient(x, y, 0, x, y, r);
    const warm = rng() > 0.5;
    g.addColorStop(0, warm ? 'rgba(232,223,208,0.16)' : 'rgba(255,253,249,0.22)');
    g.addColorStop(1, 'rgba(247,243,235,0)');
    ctxC.fillStyle = g;
    ctxC.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine mineral grain
  for (let i = 0; i < 7500; i++) {
    const sx = rng() * 512;
    const sy = rng() * 512;
    const s = 1 + rng() * 1.8;
    const light = rng() > 0.48;
    ctxC.fillStyle = light ? 'rgba(255,255,255,0.22)' : 'rgba(196,184,166,0.16)';
    ctxC.fillRect(sx, sy, s, s);
    ctxB.fillStyle = light ? 'rgba(175,175,175,0.35)' : 'rgba(95,95,95,0.32)';
    ctxB.fillRect(sx, sy, s, s);
  }

  return {
    map: finalizeTexture(cCol, { color: true, maxAniso, repeatX: 3, repeatY: 2 }),
    bumpMap: finalizeTexture(cBmp, { color: false, maxAniso, repeatX: 3, repeatY: 2 })
  };
}

function buildRoofTilePair(maxAniso = 8) {
  const { canvas: cCol, ctx: ctxC } = createCanvas(512);
  const { canvas: cBmp, ctx: ctxB } = createCanvas(512);
  const rng = mulberry32(77);

  ctxC.fillStyle = '#3e4650';
  ctxC.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = '#707070';
  ctxB.fillRect(0, 0, 512, 512);

  const waveW = 32; // 16 waves across 512
  const rowH = 64;  // 8 tile rows

  for (let r = 0; r < 8; r++) {
    const y0 = r * rowH;
    for (let x = 0; x < 512; x += waveW) {
      const shade = Math.round((rng() - 0.5) * 10);
      const gradC = ctxC.createLinearGradient(x, 0, x + waveW, 0);
      gradC.addColorStop(0.0, `rgb(${40 + shade},${45 + shade},${52 + shade})`);
      gradC.addColorStop(0.28, `rgb(${68 + shade},${76 + shade},${86 + shade})`);
      gradC.addColorStop(0.45, `rgb(${84 + shade},${92 + shade},${102 + shade})`);
      gradC.addColorStop(0.75, `rgb(${55 + shade},${62 + shade},${71 + shade})`);
      gradC.addColorStop(1.0, `rgb(${36 + shade},${41 + shade},${48 + shade})`);
      ctxC.fillStyle = gradC;
      ctxC.fillRect(x, y0, waveW, rowH);

      const gradB = ctxB.createLinearGradient(x, 0, x + waveW, 0);
      gradB.addColorStop(0.0, '#2c2c2c');
      gradB.addColorStop(0.45, '#e8e8e8');
      gradB.addColorStop(1.0, '#282828');
      ctxB.fillStyle = gradB;
      ctxB.fillRect(x, y0, waveW, rowH);
    }

    // Horizontal overlap shadow line
    const lipGrad = ctxC.createLinearGradient(0, y0, 0, y0 + 14);
    lipGrad.addColorStop(0, 'rgba(12,16,22,0.68)');
    lipGrad.addColorStop(0.4, 'rgba(18,22,28,0.22)');
    lipGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctxC.fillStyle = lipGrad;
    ctxC.fillRect(0, y0, 512, 14);

    // Subtle tile highlight near bottom edge of previous row
    ctxC.fillStyle = 'rgba(165,178,194,0.14)';
    ctxC.fillRect(0, y0 + rowH - 3, 512, 3);

    ctxB.fillStyle = '#181818';
    ctxB.fillRect(0, y0, 512, 5);
    ctxB.fillStyle = '#f0f0f0';
    ctxB.fillRect(0, y0 + rowH - 4, 512, 4);
  }

  return {
    map: finalizeTexture(cCol, { color: true, maxAniso }),
    bumpMap: finalizeTexture(cBmp, { color: false, maxAniso })
  };
}

function buildConcretePair(maxAniso = 8) {
  const { canvas: cCol, ctx: ctxC } = createCanvas(512);
  const { canvas: cBmp, ctx: ctxB } = createCanvas(512);
  const rng = mulberry32(99);

  ctxC.fillStyle = '#cfcac2';
  ctxC.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 40; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 40 + rng() * 80;
    const g = ctxC.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(182,176,166,0.22)' : 'rgba(226,222,214,0.22)');
    g.addColorStop(1, 'rgba(207,202,194,0)');
    ctxC.fillStyle = g;
    ctxC.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Brushed aggregate speckles
  for (let i = 0; i < 6000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const s = 1 + rng() * 2;
    ctxC.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(115,108,98,0.16)';
    ctxC.fillRect(x, y, s, s);
    ctxB.fillStyle = rng() > 0.5 ? 'rgba(165,165,165,0.3)' : 'rgba(95,95,95,0.3)';
    ctxB.fillRect(x, y, s, s);
  }

  // Expansion joint grid
  ctxC.strokeStyle = 'rgba(105,98,88,0.34)';
  ctxC.lineWidth = 2.5;
  ctxB.strokeStyle = '#303030';
  ctxB.lineWidth = 3;
  [0, 256].forEach((p) => {
    ctxC.beginPath();
    ctxC.moveTo(p, 0);
    ctxC.lineTo(p, 512);
    ctxC.moveTo(0, p);
    ctxC.lineTo(512, p);
    ctxC.stroke();
    ctxB.beginPath();
    ctxB.moveTo(p, 0);
    ctxB.lineTo(p, 512);
    ctxB.moveTo(0, p);
    ctxB.lineTo(512, p);
    ctxB.stroke();
  });

  return {
    map: finalizeTexture(cCol, { color: true, maxAniso, repeatX: 3, repeatY: 3 }),
    bumpMap: finalizeTexture(cBmp, { color: false, maxAniso, repeatX: 3, repeatY: 3 })
  };
}

function buildPaverTexture(maxAniso = 8) {
  const { canvas, ctx } = createCanvas(512);
  const rng = mulberry32(123);
  ctx.fillStyle = '#c9c3b8';
  ctx.fillRect(0, 0, 512, 512);

  const bh = 32;
  const bw = 64;
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * (bw / 2);
    for (let c = -1; c < 9; c++) {
      const shade = Math.round((rng() - 0.5) * 20);
      ctx.fillStyle = `rgb(${214 + shade},${208 + shade},${198 + shade})`;
      ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  return finalizeTexture(canvas, { color: true, maxAniso, repeatX: 4, repeatY: 2 });
}

function buildTileTexture({ baseHex, groutHex, cols, rows, veins = false, maxAniso = 8, repeatX = 1, repeatY = 1, brickOffset = false }) {
  const { canvas, ctx } = createCanvas(512);
  const rng = mulberry32(cols * 31 + rows * 17);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const tw = 512 / cols;
  const th = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const off = brickOffset && r % 2 === 1 ? tw / 2 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * tw + off;
      const y = r * th;
      const v = Math.round((rng() - 0.5) * 6);
      ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.015})` : `rgba(120,115,105,${-v * 0.012})`;
      ctx.fillRect(x, y, tw, th);
    }
  }

  if (veins) {
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(195,184,168,0.18)' : 'rgba(220,210,196,0.22)';
      ctx.lineWidth = 1.2 + (i % 3) * 0.8;
      ctx.beginPath();
      ctx.moveTo(rng() * 512, 0);
      ctx.bezierCurveTo(rng() * 512, 170, rng() * 512, 340, rng() * 512, 512);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 2.2;
  for (let r = 0; r <= rows; r++) {
    const y = r * th;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    if (brickOffset && r < rows) {
      const off = r % 2 === 1 ? tw / 2 : 0;
      for (let c = 0; c <= cols; c++) {
        const x = (c * tw + off) % 512;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + th);
        ctx.stroke();
      }
    }
  }
  if (!brickOffset) {
    for (let c = 0; c <= cols; c++) {
      const x = c * tw;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
  }

  return finalizeTexture(canvas, { color: true, maxAniso, repeatX, repeatY });
}

function buildGrassTexture(maxAniso = 8) {
  const { canvas, ctx } = createCanvas(512);
  const rng = mulberry32(2026);
  ctx.fillStyle = '#79a85d';
  ctx.fillRect(0, 0, 512, 512);

  // Soft lawn tone patches
  for (let i = 0; i < 55; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 30 + rng() * 75;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const mod = i % 3;
    g.addColorStop(
      0,
      mod === 0
        ? 'rgba(98,148,70,0.34)'
        : mod === 1
        ? 'rgba(156,196,108,0.28)'
        : 'rgba(72,116,52,0.24)'
    );
    g.addColorStop(1, 'rgba(121,168,93,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Individual grass blade flecks
  for (let i = 0; i < 6500; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const mod = i % 3;
    ctx.fillStyle =
      mod === 0
        ? 'rgba(84,132,58,0.36)'
        : mod === 1
        ? 'rgba(168,208,118,0.32)'
        : 'rgba(60,98,42,0.26)';
    ctx.fillRect(x, y, 2, 5 + rng() * 4);
  }

  return finalizeTexture(canvas, { color: true, maxAniso, repeatX: 6, repeatY: 8 });
}

export function buildSkyTexture(mood = 'day') {
  const { canvas, ctx } = createCanvas(512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (mood === 'golden') {
    grad.addColorStop(0.0, '#3a4f7a');
    grad.addColorStop(0.28, '#7c7696');
    grad.addColorStop(0.46, '#e89d72');
    grad.addColorStop(0.55, '#ffd7a8');
    grad.addColorStop(0.65, '#f4d9bd');
    grad.addColorStop(1.0, '#d8c8b6');
  } else {
    grad.addColorStop(0.0, '#4f86c6');
    grad.addColorStop(0.30, '#85b6e2');
    grad.addColorStop(0.48, '#cce3f6');
    grad.addColorStop(0.56, '#eef4f8');
    grad.addColorStop(1.0, '#dce5db');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createTextureSet(maxAniso = 8) {
  const woodPair = buildWoodPair({
    baseRGB: [217, 186, 143],
    grainDark: 'rgba(128,88,48,0.12)',
    grainLight: 'rgba(255,244,224,0.11)',
    plankCount: 8,
    seed: 11,
    maxAniso
  });
  woodPair.map.repeat.set(3, 3);
  woodPair.bumpMap.repeat.set(3, 3);

  const teakPair = buildWoodPair({
    baseRGB: [154, 91, 40],
    grainDark: 'rgba(72,38,14,0.22)',
    grainLight: 'rgba(220,158,92,0.14)',
    plankCount: 6,
    seed: 53,
    maxAniso
  });
  teakPair.map.repeat.set(2, 2);
  teakPair.bumpMap.repeat.set(2, 2);

  const stuccoPair = buildStuccoPair(maxAniso);
  const roofPair = buildRoofTilePair(maxAniso);
  const concretePair = buildConcretePair(maxAniso);
  const paver = buildPaverTexture(maxAniso);
  const tileKitchen = buildTileTexture({
    baseHex: '#f4efe6',
    groutHex: 'rgba(168,158,142,0.34)',
    cols: 4,
    rows: 4,
    veins: true,
    maxAniso,
    repeatX: 2,
    repeatY: 2
  });
  const tileBath = buildTileTexture({
    baseHex: '#e3e8e8',
    groutHex: 'rgba(148,162,166,0.38)',
    cols: 4,
    rows: 8,
    maxAniso,
    repeatX: 2,
    repeatY: 2
  });
  const subwayTile = buildTileTexture({
    baseHex: '#f8fafc',
    groutHex: 'rgba(182,190,198,0.45)',
    cols: 4,
    rows: 8,
    brickOffset: true,
    maxAniso,
    repeatX: 3,
    repeatY: 1
  });
  const grass = buildGrassTexture(maxAniso);
  const skyDay = buildSkyTexture('day');
  const skyGolden = buildSkyTexture('golden');

  const all = [
    woodPair.map,
    woodPair.bumpMap,
    teakPair.map,
    teakPair.bumpMap,
    stuccoPair.map,
    stuccoPair.bumpMap,
    roofPair.map,
    roofPair.bumpMap,
    concretePair.map,
    concretePair.bumpMap,
    paver,
    tileKitchen,
    tileBath,
    subwayTile,
    grass,
    skyDay,
    skyGolden
  ];

  return {
    wood: woodPair.map,
    woodBump: woodPair.bumpMap,
    teak: teakPair.map,
    teakBump: teakPair.bumpMap,
    stucco: stuccoPair.map,
    stuccoBump: stuccoPair.bumpMap,
    roof: roofPair.map,
    roofBump: roofPair.bumpMap,
    concrete: concretePair.map,
    concreteBump: concretePair.bumpMap,
    paver,
    tileKitchen,
    tileBath,
    subwayTile,
    grass,
    skyDay,
    skyGolden,
    dispose() {
      all.forEach((t) => t.dispose());
    }
  };
}

// Build exact 4-slope rectangular Hip Roof with world-scaled UVs and return edge coordinates
export function buildHipRoofGeometry(xMin, xMax, zMin, zMax, yEaves, yRidge) {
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
  const uScale = 0.42;
  const vScale = 0.48;

  // North slope (winding CCW facing outward/up)
  pushTri(nw, rW, ne, [xMin * uScale, 0], [xR1 * uScale, slopeLen * vScale], [xMax * uScale, 0]);
  pushTri(ne, rW, rE, [xMax * uScale, 0], [xR1 * uScale, slopeLen * vScale], [xR2 * uScale, slopeLen * vScale]);

  // South slope
  pushTri(se, rE, sw, [xMax * uScale, 0], [xR2 * uScale, slopeLen * vScale], [xMin * uScale, 0]);
  pushTri(sw, rE, rW, [xMin * uScale, 0], [xR2 * uScale, slopeLen * vScale], [xR1 * uScale, slopeLen * vScale]);

  // West slope
  pushTri(sw, rW, nw, [zMax * uScale, 0], [zMid * uScale, slopeLen * vScale], [zMin * uScale, 0]);

  // East slope
  pushTri(ne, rE, se, [zMin * uScale, 0], [zMid * uScale, slopeLen * vScale], [zMax * uScale, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();

  return {
    geometry: geo,
    corners: { nw, ne, se, sw, rW, rE }
  };
}

// Wide Japandi portal arch header matching A-301 (rounded corner fillets R=0.35 m, flat center soffit)
export function createPortalArchHeaderGeometry(width, totalHeight, cornerRadius, depth) {
  const hw = width / 2;
  const r = Math.min(cornerRadius, hw - 0.1, totalHeight - 0.08);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, totalHeight);
  shape.lineTo(hw, totalHeight);
  shape.lineTo(hw, 0);
  shape.absarc(hw - r, 0, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw + r, r);
  shape.absarc(-hw + r, 0, r, Math.PI / 2, Math.PI, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 18
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// Semicircular arched wall header for W4 (x3), W2, and hallway ARCH
// Opening radius = width/2; springline sits at y = 0 in local space, arch rises to y = r, top flat at y = totalHeight
export function createSemiArchHeaderGeometry(width, totalHeight, depth) {
  const hw = width / 2;
  const r = hw;
  const topH = Math.max(totalHeight, r + 0.04);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, topH);
  shape.lineTo(hw, topH);
  shape.lineTo(hw, 0);
  shape.absarc(0, 0, r, 0, Math.PI, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 24
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// Smooth extruded car body profile (oriented along Z axis: front at -Z, rear at +Z)
export function createCarProfileGeometry({ length = 4.3, bodyH = 0.54, cabinH = 0.52, width = 1.82, suv = false }) {
  const hl = length / 2;
  const shape = new THREE.Shape();
  // Local X = car Z (-hl = front nose, +hl = rear bumper); Local Y = height from chassis bottom
  shape.moveTo(-hl, 0.06);
  shape.quadraticCurveTo(-hl, bodyH * 0.65, -hl + 0.22, bodyH * 0.85);
  shape.lineTo(-hl + 0.95, bodyH);
  shape.lineTo(-hl + (suv ? 1.55 : 1.72), bodyH + cabinH);
  shape.lineTo(hl - (suv ? 0.35 : 0.95), bodyH + cabinH);
  if (suv) {
    shape.quadraticCurveTo(hl - 0.14, bodyH + cabinH, hl - 0.06, bodyH + 0.08);
  } else {
    shape.lineTo(hl - 0.35, bodyH);
    shape.lineTo(hl - 0.08, bodyH - 0.04);
  }
  shape.quadraticCurveTo(hl, bodyH * 0.5, hl - 0.04, 0.06);
  shape.closePath();

  const bevel = 0.09;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.2, width - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 16
  });
  geo.translate(0, 0, -(width - bevel * 2) / 2);
  // Rotate so car length lies along Z axis and front nose faces -Z (North, toward the gate)
  geo.rotateY(-Math.PI / 2);
  return geo;
}

// Create a cylindrical ridge cap beam connecting two 3D points
export function createRidgeCapMesh(p1, p2, radius, mat) {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const dir = v2.clone().sub(v1);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius * 1.12, len, 12, 1, false, 0, Math.PI * 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
  mesh.position.y += radius * 0.45;
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function disposeObjectTree(root) {
  const geometries = new Set();
  const materials = new Set();
  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => materials.add(m));
      } else {
        materials.add(obj.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}
