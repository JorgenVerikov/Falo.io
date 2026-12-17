/**
 * Truly generative, non-repeating procedural ground renderer.
 * Uses seeded multi-octave domain-warped 2D value noise evaluated continuously
 * in world space and cached into seamless offscreen chunks with a 1-pixel bleed
 * border so adjacent chunks join with zero visible seams and zero tile repetition.
 */

const CHUNK_SIZE = 512;      // World units per chunk
const NOISE_RES = 128;       // Noise grid samples per chunk (4 world units / sample)
const MAX_CACHED_CHUNKS = 56;
const DETAIL_CELL = 72;      // World-space cell size for grass tufts & dirt pebbles

const TERRAIN_PALETTES = {
  light: {
    base: [138, 169, 104],       // #8aa968 muted sage meadow
    lushGrass: [120, 152, 86],   // #789856 deeper grass cluster
    sunGrass: [154, 184, 117],   // #9ab875 sunlit meadow highlight
    soilRim: [166, 146, 109],    // #a6926d grass-to-dirt transition rim
    dirt: [194, 173, 134],       // #c2ad86 compacted warm earth
    lightDirt: [208, 189, 151],  // #d0bd97 dry sandy trail center
    tuftDark: 'rgba(80, 108, 52, 0.48)',
    tuftLight: 'rgba(184, 214, 142, 0.50)',
    pebbleDark: 'rgba(124, 102, 70, 0.44)',
    pebbleLight: 'rgba(224, 208, 176, 0.48)',
    speckleDirt: 'rgba(138, 114, 80, 0.24)',
    mudBank: [132, 116, 84],       // #847454 damp dark earthen shoreline
    shallowWater: [98, 170, 200],  // #62aac8 translucent shallow stream edge
    deepWater: [68, 142, 182],     // #448eb6 calm river channel blue
    rippleHighlight: 'rgba(224, 246, 255, 0.34)',
    rippleShadow: 'rgba(38, 96, 134, 0.24)',
    flowerPatchTint: 'rgba(102, 146, 66, 0.28)',
    flowerLeaf: 'rgba(64, 102, 42, 0.58)',
    flowerCenter: '#f59e0b',
    flowerCenterHighlight: '#fef08a',
    flowerColors: [
      ['#f8fafc', '#cbd5e1'], // Meadow daisy white
      ['#fde047', '#eab308'], // Sunlit buttercup yellow
      ['#f472b6', '#db2777'], // Wild rose pink
      ['#60a5fa', '#2563eb'], // Forget-me-not blue
      ['#c084fc', '#9333ea']  // Wildflower lavender
    ]
  },
  dark: {
    base: [35, 48, 36],          // #233024 dusk moss
    lushGrass: [26, 38, 27],     // #1a261b deep dusk grass
    sunGrass: [44, 59, 45],      // #2c3b2d twilight grass highlight
    soilRim: [45, 40, 33],       // #2d2821 dark soil edge
    dirt: [56, 49, 40],          // #383128 dark loam
    lightDirt: [66, 58, 47],     // #423a2f worn earth center
    tuftDark: 'rgba(14, 21, 15, 0.58)',
    tuftLight: 'rgba(78, 106, 74, 0.36)',
    pebbleDark: 'rgba(24, 19, 15, 0.58)',
    pebbleLight: 'rgba(92, 81, 66, 0.40)',
    speckleDirt: 'rgba(20, 16, 12, 0.28)',
    mudBank: [36, 35, 29],         // #24231d wet dark bank loam
    shallowWater: [36, 76, 102],   // #244c66 twilight shallow edge
    deepWater: [24, 56, 80],       // #183850 deep dusk river blue
    rippleHighlight: 'rgba(138, 196, 232, 0.24)',
    rippleShadow: 'rgba(10, 26, 40, 0.28)',
    flowerPatchTint: 'rgba(20, 35, 22, 0.34)',
    flowerLeaf: 'rgba(20, 38, 21, 0.70)',
    flowerCenter: '#d97706',
    flowerCenterHighlight: '#facc15',
    flowerColors: [
      ['#cbd5e1', '#94a3b8'], // Moonlit daisy
      ['#ca8a04', '#a16207'], // Dusk amber
      ['#be4b82', '#9d174d'], // Evening rose
      ['#4f7eb8', '#335c8f'], // Twilight bluebell
      ['#8b63b8', '#6b4298']  // Nightshade lavender
    ]
  }
};

let activeTerrainSeed = generateRandomTerrainSeed();
const themeChunkCaches = new Map(); // themeName -> Map<chunkKey, { canvas, lastUsed }>
const chunkCanvasPool = [];
let sharedNoiseCanvas = null;
let sharedNoiseCtx = null;
let sharedNoiseImg = null;
let frameUseCounter = 0;

export function generateRandomTerrainSeed() {
  return (Math.floor(Math.random() * 0x7fffffff) ^ (Date.now() & 0x7fffffff)) >>> 0 || 1337;
}

export function getTerrainSeed() {
  return activeTerrainSeed;
}

export function setTerrainSeed(seed) {
  const normalized = (Number.isFinite(Number(seed)) ? (Number(seed) >>> 0) : generateRandomTerrainSeed()) || 1337;
  if (normalized === activeTerrainSeed) return activeTerrainSeed;
  activeTerrainSeed = normalized;
  clearChunkCachesOnly();
  return activeTerrainSeed;
}

export function randomizeTerrainSeed() {
  let next = generateRandomTerrainSeed();
  if (next === activeTerrainSeed) {
    next = ((next + 2654435761) >>> 0) || 1337;
  }
  return setTerrainSeed(next);
}

function clearChunkCachesOnly() {
  for (const cache of themeChunkCaches.values()) {
    for (const entry of cache.values()) {
      if (chunkCanvasPool.length < MAX_CACHED_CHUNKS) {
        chunkCanvasPool.push(entry.canvas);
      }
    }
    cache.clear();
  }
}

function hash2D(ix, iy, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);

  const n00 = hash2D(x0, y0, seed);
  const n10 = hash2D(x0 + 1, y0, seed);
  const n01 = hash2D(x0, y0 + 1, seed);
  const n11 = hash2D(x0 + 1, y0 + 1, seed);

  return lerp(lerp(n00, n10, tx), lerp(n01, n11, tx), ty);
}

function resolveTerrainSeed(seed) {
  return (seed !== undefined && seed !== null) ? seed : activeTerrainSeed;
}

/**
 * Evaluates continuous, non-repeating procedural terrain height/biome value in [0, 1]
 * at world coordinates (wx, wy). Values < ~0.31 are dirt/soil; >= ~0.34 are grass.
 */
export function sampleTerrainField(wx, wy, seed = activeTerrainSeed) {
  const s = resolveTerrainSeed(seed);
  const s0 = (s ^ 0x27d4eb2d) | 0;
  const s1 = (s + 1013904223) | 0;
  const s2 = (Math.imul(s | 1, 1664525) + 1013904223) | 0;
  const s3 = (s ^ 0x5bf03635) | 0;
  const s4 = (s + 7919) | 0;
  const s5 = (s + 2654435761) | 0;

  // Organic domain warp so meadows and earthen patches curve naturally without grid bias
  const warpScale = 0.00145;
  const warpX = (valueNoise2D(wx * warpScale, wy * warpScale, s0) - 0.5) * 210;
  const warpY = (valueNoise2D(wx * warpScale + 19.7, wy * warpScale - 11.3, s1) - 0.5) * 210;

  const qx = wx + warpX;
  const qy = wy + warpY;

  // Multi-octave fBm across macro biome regions + medium clearings + fine organic edges
  const macro = valueNoise2D(qx * 0.00105, qy * 0.00105, s2);
  const mid = valueNoise2D(qx * 0.00285, qy * 0.00285, s3);
  const detail = valueNoise2D(qx * 0.0068, qy * 0.0068, s4);
  const fine = valueNoise2D(wx * 0.0155, wy * 0.0155, s5);

  const raw = macro * 0.46 + mid * 0.30 + detail * 0.16 + fine * 0.08;
  // Stretch mid-range contrast so grass (~67%) and dirt (~33%) form rich organic zones
  return clamp01(0.5 + (raw - 0.488) * 2.45);
}

const _riverOut = { water: 0, bank: 0, flowAngle: 0 };

/**
 * Evaluates wide meandering rivers continuously in world space.
 * Returns { water: [0..1], bank: [0..1], flowAngle: radians }.
 */
export function sampleRiverField(wx, wy, seed = activeTerrainSeed, out = _riverOut) {
  const s = resolveTerrainSeed(seed);
  const rs0 = (s ^ 0x6a09e667) | 0;
  const rs1 = (s ^ 0xbb67ae85) | 0;
  const rs2 = (s ^ 0x3c6ef372) | 0;
  const rs3 = (s ^ 0xa54ff53a) | 0;
  const rs4 = (s ^ 0x510e527f) | 0;

  const presence = valueNoise2D(wx * 0.00022, wy * 0.00022, rs3);
  const widthMask = smoothstep(0.16, 0.34, presence);
  if (widthMask <= 0.01) {
    out.water = 0;
    out.bank = 0;
    out.flowAngle = 0;
    return out;
  }

  const mwX = (valueNoise2D(wx * 0.00068, wy * 0.00068, rs0) - 0.5) * 440;
  const mwY = (valueNoise2D(wx * 0.00068 + 31.4, wy * 0.00068 - 17.8, rs1) - 0.5) * 440;
  const qx = wx + mwX;
  const qy = wy + mwY;

  const freq = 0.00036;
  const s0 = valueNoise2D(qx * freq, qy * freq, rs2) - 0.5;
  if (Math.abs(s0) > 0.28) {
    out.water = 0;
    out.bank = 0;
    out.flowAngle = 0;
    return out;
  }

  const eps = 24;
  const sx = valueNoise2D((qx + eps) * freq, qy * freq, rs2) - 0.5;
  const sy = valueNoise2D(qx * freq, (qy + eps) * freq, rs2) - 0.5;
  const gx = (sx - s0) / eps;
  const gy = (sy - s0) / eps;
  const grad = Math.max(0.00014, Math.hypot(gx, gy));
  const distPx = Math.abs(s0) / grad;

  const halfW = (105 + valueNoise2D(wx * 0.0011, wy * 0.0011, rs4) * 65) * widthMask;
  const water = 1 - smoothstep(Math.max(8, halfW - 24), halfW + 8, distPx);
  const bank = 1 - smoothstep(halfW + 2, halfW + 42, distPx);

  out.water = water;
  out.bank = bank;
  out.flowAngle = Math.atan2(gx, -gy);
  return out;
}

/**
 * Lightweight surface classification for gameplay decals (e.g. track mark & footstep tinting).
 * Returns 'water' | 'bank' | 'dirt' | 'rim' | 'grass'.
 */
export function sampleTerrainSurfaceAt(wx, wy, seed = activeTerrainSeed) {
  const s = resolveTerrainSeed(seed);
  const river = sampleRiverField(wx, wy, s);
  if (river.water > 0.34) return 'water';
  if (river.bank > 0.35) return 'bank';
  const v = sampleTerrainField(wx, wy, s);
  if (v < 0.27) return 'dirt';
  if (v < 0.34) return 'rim';
  return 'grass';
}

/**
 * Evaluates the movement speed multiplier for ground tanks crossing rivers.
 * Returns 1.0 on dry land/banks and ramps down smoothly to 0.55 in deep river water.
 */
export function getRiverSpeedMultiplier(wx, wy, seed = activeTerrainSeed) {
  const river = sampleRiverField(wx, wy, resolveTerrainSeed(seed));
  if (river.water <= 0.16) return 1.0;
  const depthFactor = smoothstep(0.16, 0.78, river.water);
  return 1.0 - depthFactor * 0.45;
}

function mixRgb(cA, cB, t) {
  return [
    Math.round(lerp(cA[0], cB[0], t)),
    Math.round(lerp(cA[1], cB[1], t)),
    Math.round(lerp(cA[2], cB[2], t))
  ];
}

function drawGrassTuft(ctx, x, y, scale, seedVal, variant, palette) {
  const h = (5.8 + variant * 1.4) * scale;
  const lean = (seedVal - 0.5) * 3.8;

  ctx.lineCap = 'round';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = palette.tuftDark;
  ctx.beginPath();
  ctx.moveTo(x - 2.5 * scale, y + 1);
  ctx.quadraticCurveTo(x - 3.5 * scale, y - h * 0.55, x - 4.7 * scale + lean, y - h * 0.80);
  ctx.moveTo(x + 0.3 * scale, y + 1);
  ctx.quadraticCurveTo(x + 0.8 * scale, y - h * 0.65, x + 0.3 * scale + lean, y - h);
  if (variant > 0.32) {
    ctx.moveTo(x + 2.8 * scale, y + 1);
    ctx.quadraticCurveTo(x + 3.8 * scale, y - h * 0.5, x + 4.9 * scale + lean, y - h * 0.74);
  }
  ctx.stroke();

  ctx.strokeStyle = palette.tuftLight;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(x + 0.3 * scale, y - h * 0.28);
  ctx.lineTo(x + 0.3 * scale + lean, y - h * 0.98);
  if (variant > 0.32) {
    ctx.moveTo(x + 2.8 * scale, y - h * 0.24);
    ctx.lineTo(x + 4.6 * scale + lean, y - h * 0.72);
  }
  ctx.stroke();
}

function drawDirtPebble(ctx, x, y, scale, seedVal, palette) {
  const rx = (2.0 + seedVal * 2.2) * scale;
  const ry = (1.4 + (1 - seedVal) * 1.4) * scale;
  const rot = seedVal * Math.PI;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = seedVal > 0.46 ? palette.pebbleDark : palette.pebbleLight;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  if (scale > 0.92) {
    ctx.fillStyle = palette.pebbleDark;
    ctx.beginPath();
    ctx.arc(rx * 1.5, ry * 0.8, Math.max(1.0, rx * 0.44), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFlowerPatch(ctx, lx, ly, fx, fy, palette, seed) {
  const colors = palette.flowerColors;
  if (!Array.isArray(colors) || colors.length === 0) return;

  const variantSeed = (seed ^ 0x9e3779b9) | 0;
  const subSeedA = (seed ^ 0x7f4a7c15) | 0;
  const subSeedB = (seed + 5317) | 0;
  const isMixed = hash2D(fx + 31, fy - 19, variantSeed) >= 0.48;
  const baseColorIdx = Math.floor(hash2D(fx - 7, fy + 13, subSeedA) * colors.length) % colors.length;
  const count = 6 + Math.floor(hash2D(fx + 5, fy - 9, subSeedB) * 6);
  const patchScale = 0.85 + hash2D(fx - 13, fy + 27, variantSeed) * 0.45;
  const patchRx = 26 * patchScale;
  const patchRy = 20 * patchScale;
  const patchRot = hash2D(fx + 19, fy + 41, subSeedA) * Math.PI;

  ctx.save();
  ctx.translate(lx, ly);

  // Subtle lush mossy patch base beneath the flower cluster
  ctx.save();
  ctx.rotate(patchRot);
  ctx.fillStyle = palette.flowerPatchTint;
  ctx.beginPath();
  ctx.ellipse(0, 0, patchRx, patchRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (let i = 0; i < count; i++) {
    const hAngle = hash2D(fx * 17 + i * 3, fy * 19 - i * 5, subSeedA) * Math.PI * 2;
    const hDist = Math.sqrt(hash2D(fx * 23 - i * 7, fy * 11 + i * 13, subSeedB)) * (25 * patchScale);
    const px = Math.cos(hAngle) * hDist;
    const py = Math.sin(hAngle) * hDist * 0.84;
    const petalR = (2.4 + hash2D(fx + i * 11, fy - i * 3, variantSeed) * 1.55) * (0.92 + patchScale * 0.12);
    const rot = hash2D(fx - i * 9, fy + i * 17, subSeedA) * Math.PI * 2;

    let colorIdx = baseColorIdx;
    if (isMixed) {
      const mixStep = Math.floor(hash2D(fx * 31 + i * 7, fy * 29 - i * 11, subSeedB) * colors.length);
      colorIdx = (baseColorIdx + mixStep) % colors.length;
    }
    const [petalMain, petalEdge] = colors[colorIdx];

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);

    // Pair of tiny leaves underneath the petals
    ctx.fillStyle = palette.flowerLeaf;
    ctx.beginPath();
    ctx.ellipse(-petalR * 0.9, petalR * 0.35, petalR * 0.85, petalR * 0.42, -0.45, 0, Math.PI * 2);
    ctx.ellipse(petalR * 0.9, -petalR * 0.35, petalR * 0.82, petalR * 0.40, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Subtle darker petal base ring for contrast against meadow grass
    ctx.fillStyle = petalEdge;
    for (let p = 0; p < 5; p++) {
      const pa = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(pa) * petalR * 0.82, Math.sin(pa) * petalR * 0.82, petalR * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp bright petal tops
    ctx.fillStyle = petalMain;
    for (let p = 0; p < 5; p++) {
      const pa = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(pa) * petalR * 0.72, Math.sin(pa) * petalR * 0.72, petalR * 0.50, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm golden stamen center
    ctx.fillStyle = palette.flowerCenter;
    ctx.beginPath();
    ctx.arc(0, 0, petalR * 0.46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.flowerCenterHighlight;
    ctx.beginPath();
    ctx.arc(-petalR * 0.12, -petalR * 0.12, petalR * 0.20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

function ensureSharedNoiseBuffer() {
  const gridDim = NOISE_RES + 2; // 1px bleed border on all sides for seamless bilinear upscaling
  if (!sharedNoiseCanvas) {
    sharedNoiseCanvas = document.createElement('canvas');
    sharedNoiseCanvas.width = gridDim;
    sharedNoiseCanvas.height = gridDim;
    sharedNoiseCtx = sharedNoiseCanvas.getContext('2d');
    sharedNoiseImg = sharedNoiseCtx.createImageData(gridDim, gridDim);
  }
  return { gridDim, canvas: sharedNoiseCanvas, ctx: sharedNoiseCtx, img: sharedNoiseImg };
}

function acquireChunkCanvas() {
  const reused = chunkCanvasPool.pop();
  if (reused) {
    if (reused.width !== CHUNK_SIZE || reused.height !== CHUNK_SIZE) {
      reused.width = CHUNK_SIZE;
      reused.height = CHUNK_SIZE;
    }
    return reused;
  }
  const c = document.createElement('canvas');
  c.width = CHUNK_SIZE;
  c.height = CHUNK_SIZE;
  return c;
}

function buildTerrainChunk(cx, cy, themeName, seed) {
  const palette = TERRAIN_PALETTES[themeName === 'dark' ? 'dark' : 'light'];
  const { gridDim, canvas: noiseCanvas, ctx: nctx, img } = ensureSharedNoiseBuffer();
  const data = img.data;

  const worldOriginX = cx * CHUNK_SIZE;
  const worldOriginY = cy * CHUNK_SIZE;
  const step = CHUNK_SIZE / NOISE_RES;

  // Evaluate 1px beyond each chunk edge so upscaled bilinear filtering is 100% seamless
  for (let py = 0; py < gridDim; py++) {
    const wy = worldOriginY + (py - 0.5) * step;
    for (let px = 0; px < gridDim; px++) {
      const wx = worldOriginX + (px - 0.5) * step;
      const val = sampleTerrainField(wx, wy, seed);

      let rgb;
      if (val < 0.16) {
        rgb = mixRgb(palette.lightDirt, palette.dirt, smoothstep(0.05, 0.16, val));
      } else if (val < 0.27) {
        rgb = mixRgb(palette.dirt, palette.soilRim, smoothstep(0.21, 0.27, val));
      } else if (val < 0.34) {
        rgb = mixRgb(palette.soilRim, palette.base, smoothstep(0.27, 0.34, val));
      } else if (val < 0.58) {
        rgb = mixRgb(palette.base, palette.sunGrass, smoothstep(0.42, 0.58, val));
      } else {
        rgb = mixRgb(palette.sunGrass, palette.lushGrass, smoothstep(0.58, 0.80, val));
      }

      const river = sampleRiverField(wx, wy, seed);
      if (river.bank > 0.01) {
        rgb = mixRgb(rgb, palette.mudBank, river.bank * 0.84);
      }
      if (river.water > 0.01) {
        const waterRgb = mixRgb(palette.shallowWater, palette.deepWater, smoothstep(0.22, 0.88, river.water));
        rgb = mixRgb(rgb, waterRgb, river.water);
      }

      const idx = (py * gridDim + px) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const chunkCanvas = acquireChunkCanvas();
  const ctx = chunkCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    noiseCanvas,
    1, 1, NOISE_RES, NOISE_RES,
    0, 0, CHUNK_SIZE, CHUNK_SIZE
  );

  // Scatter world-space seeded grass tufts, dirt pebbles & water flow ripples
  const margin = 24;
  const gx0 = Math.floor((worldOriginX - margin) / DETAIL_CELL);
  const gx1 = Math.floor((worldOriginX + CHUNK_SIZE + margin) / DETAIL_CELL);
  const gy0 = Math.floor((worldOriginY - margin) / DETAIL_CELL);
  const gy1 = Math.floor((worldOriginY + CHUNK_SIZE + margin) / DETAIL_CELL);

  const seedA = (seed ^ 0x1b873593) | 0;
  const seedB = (seed ^ 0x85ebca6b) | 0;
  const seedC = (seed ^ 0xc2b2ae35) | 0;
  const seedD = (seed + 9973) | 0;

  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const spawnRoll = hash2D(gx, gy, seedA);
      if (spawnRoll < 0.36) continue;

      const wx = (gx + 0.14 + hash2D(gx, gy, seedB) * 0.72) * DETAIL_CELL;
      const wy = (gy + 0.14 + hash2D(gx, gy, seedC) * 0.72) * DETAIL_CELL;
      const lx = wx - worldOriginX;
      const ly = wy - worldOriginY;
      if (lx < -margin || lx > CHUNK_SIZE + margin || ly < -margin || ly > CHUNK_SIZE + margin) {
        continue;
      }

      const river = sampleRiverField(wx, wy, seed);
      const s = hash2D(gx, gy, seedD);
      const variant = hash2D(gx + 17, gy - 23, seedA);

      if (river.water > 0.42) {
        // Flow-aligned current ripple streak inside rivers
        const len = 14 + s * 22;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(river.flowAngle);
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.9;
        ctx.strokeStyle = variant > 0.38 ? palette.rippleHighlight : palette.rippleShadow;
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.quadraticCurveTo(0, (s - 0.5) * 5.5, len * 0.5, 0);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (river.water > 0.08) continue;

      if (river.bank > 0.36) {
        // Smooth damp riverstones along the muddy edge
        drawDirtPebble(ctx, lx, ly, 0.72 + s * 0.55, s, palette);
        continue;
      }

      if (spawnRoll < 0.42) continue;

      const val = sampleTerrainField(wx, wy, seed);
      if (val >= 0.36) {
        const scale = 0.76 + s * 0.48;
        drawGrassTuft(ctx, lx, ly, scale, s, variant, palette);
      } else if (val <= 0.26) {
        if (variant > 0.36) {
          const scale = 0.70 + s * 0.55;
          drawDirtPebble(ctx, lx, ly, scale, s, palette);
        } else {
          // Subtle compacted soil speck
          ctx.fillStyle = palette.speckleDirt;
          ctx.beginPath();
          ctx.arc(lx, ly, 1.4 + s * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Scatter seeded mixed and single-color flower patches across grassy meadows
  const FLOWER_CELL = 216;
  const flowerMargin = 56;
  const fx0 = Math.floor((worldOriginX - flowerMargin) / FLOWER_CELL);
  const fx1 = Math.floor((worldOriginX + CHUNK_SIZE + flowerMargin) / FLOWER_CELL);
  const fy0 = Math.floor((worldOriginY - flowerMargin) / FLOWER_CELL);
  const fy1 = Math.floor((worldOriginY + CHUNK_SIZE + flowerMargin) / FLOWER_CELL);
  const fSeedA = (seed ^ 0x517cc1b7) | 0;
  const fSeedB = (seed ^ 0x2f6e2b1) | 0;
  const fSeedC = (seed ^ 0x4cf5ad43) | 0;

  for (let fy = fy0; fy <= fy1; fy++) {
    for (let fx = fx0; fx <= fx1; fx++) {
      if (hash2D(fx, fy, fSeedA) < 0.70) continue;

      const wx = (fx + 0.18 + hash2D(fx, fy, fSeedB) * 0.64) * FLOWER_CELL;
      const wy = (fy + 0.18 + hash2D(fx, fy, fSeedC) * 0.64) * FLOWER_CELL;
      const lx = wx - worldOriginX;
      const ly = wy - worldOriginY;
      if (lx < -flowerMargin || lx > CHUNK_SIZE + flowerMargin || ly < -flowerMargin || ly > CHUNK_SIZE + flowerMargin) {
        continue;
      }

      const river = sampleRiverField(wx, wy, seed);
      if (river.water > 0.04 || river.bank > 0.18) continue;

      const val = sampleTerrainField(wx, wy, seed);
      if (val < 0.40) continue;

      drawFlowerPatch(ctx, lx, ly, fx, fy, palette, seed);
    }
  }

  return chunkCanvas;
}

function getThemeChunkCache(themeName) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  let cache = themeChunkCaches.get(safeTheme);
  if (!cache) {
    cache = new Map();
    themeChunkCaches.set(safeTheme, cache);
  }
  return cache;
}

function getOrCreateChunk(cx, cy, themeName) {
  const cache = getThemeChunkCache(themeName);
  const key = `${cx},${cy}`;
  let entry = cache.get(key);
  if (entry) {
    entry.lastUsed = ++frameUseCounter;
    return entry.canvas;
  }

  // Evict least-recently-used chunk if cache is full
  if (cache.size >= MAX_CACHED_CHUNKS) {
    let oldestKey = null;
    let oldestUse = Infinity;
    for (const [k, v] of cache.entries()) {
      if (v.lastUsed < oldestUse) {
        oldestUse = v.lastUsed;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) {
      const evicted = cache.get(oldestKey);
      cache.delete(oldestKey);
      if (evicted?.canvas && chunkCanvasPool.length < MAX_CACHED_CHUNKS) {
        chunkCanvasPool.push(evicted.canvas);
      }
    }
  }

  const canvas = buildTerrainChunk(cx, cy, themeName, activeTerrainSeed);
  entry = { canvas, lastUsed: ++frameUseCounter };
  cache.set(key, entry);
  return canvas;
}

/**
 * Draws truly generative, non-repeating procedural grass-and-dirt terrain
 * inside an already camera-transformed ctx.
 * @param {CanvasRenderingContext2D} ctx
 * @param {'light'|'dark'} themeName
 * @param {number} minX
 * @param {number} minY
 * @param {number} maxX
 * @param {number} maxY
 */
export function drawWorldTerrain(ctx, themeName, minX, minY, maxX, maxY) {
  if (!ctx || typeof document === 'undefined') return;
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) return;

  const cx0 = Math.floor(minX / CHUNK_SIZE);
  const cx1 = Math.floor(maxX / CHUNK_SIZE);
  const cy0 = Math.floor(minY / CHUNK_SIZE);
  const cy1 = Math.floor(maxY / CHUNK_SIZE);

  // Guard against extreme zoom-out iterating too many chunks
  if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > 64) {
    const palette = TERRAIN_PALETTES[themeName === 'dark' ? 'dark' : 'light'];
    ctx.fillStyle = `rgb(${palette.base[0]}, ${palette.base[1]}, ${palette.base[2]})`;
    ctx.fillRect(minX, minY, w, h);
    return;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  for (let cy = cy0; cy <= cy1; cy++) {
    const wy = cy * CHUNK_SIZE;
    for (let cx = cx0; cx <= cx1; cx++) {
      const wx = cx * CHUNK_SIZE;
      const chunkCanvas = getOrCreateChunk(cx, cy, themeName);
      // Slight 0.5px overlap prevents subpixel hairline gaps under fractional DPR/zoom
      ctx.drawImage(chunkCanvas, wx, wy, CHUNK_SIZE + 0.5, CHUNK_SIZE + 0.5);
    }
  }
  ctx.restore();
}

export function releaseTerrainCaches() {
  for (const cache of themeChunkCaches.values()) {
    cache.clear();
  }
  themeChunkCaches.clear();
  chunkCanvasPool.length = 0;
  sharedNoiseCanvas = null;
  sharedNoiseCtx = null;
  sharedNoiseImg = null;
}
