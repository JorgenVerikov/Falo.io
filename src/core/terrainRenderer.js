/**
 * Truly generative, non-repeating procedural ground renderer.
 * Uses seeded multi-octave domain-warped 2D value noise evaluated continuously
 * in world space and cached into seamless offscreen chunks with a 1-pixel bleed
 * border so adjacent chunks join with zero visible seams and zero tile repetition.
 */

const CHUNK_SIZE = 512;      // World units per chunk
const NOISE_RES = 128;       // Noise grid samples per chunk (4 world units / sample)
const NOISE_RES_MOBILE = 64; // 4x fewer noise samples per chunk on mobile (8 world units / sample, bilinear upscaled)
const MAX_CACHED_CHUNKS = 72;
const MAX_CACHED_CHUNKS_MOBILE = 40;
const MAX_NEW_CHUNKS_PER_FRAME_DESKTOP = 3;
const MAX_NEW_CHUNKS_PER_FRAME_MOBILE = 1;
const DETAIL_CELL = 52;      // World-space cell size for grass tufts & dirt pebbles
let isMobileTerrainMode = false;
let mobileTerrainQualityTier = 0; // 0 = full mobile, 1 = balanced, 2 = high-FPS fallback

const TERRAIN_PALETTES = {
  light: {
    base: [138, 169, 104],       // #8aa968 muted sage meadow
    lushGrass: [128, 160, 94],   // #80a05e gently shaded meadow grass
    sunGrass: [147, 178, 113],   // #93b271 softly sunlit meadow highlight
    soilRim: [166, 146, 109],    // #a6926d grass-to-dirt transition rim
    dirt: [194, 173, 134],       // #c2ad86 compacted warm earth
    lightDirt: [208, 189, 151],  // #d0bd97 dry sandy trail center
    tuftDark: 'rgba(74, 102, 46, 0.42)',
    tuftLight: 'rgba(184, 216, 142, 0.46)',
    pebbleDark: 'rgba(124, 102, 70, 0.44)',
    pebbleLight: 'rgba(224, 208, 176, 0.48)',
    speckleDirt: 'rgba(138, 114, 80, 0.24)',
    mudBank: [132, 116, 84],       // #847454 damp dark earthen shoreline
    shallowWater: [100, 186, 222], // #64bade airy sky-cerulean shallow edge
    deepWater: [54, 144, 194],     // #3690c2 smooth cerulean river channel
    rippleHighlight: 'rgba(232, 248, 255, 0.36)',
    rippleShadow: 'rgba(30, 102, 148, 0.16)',
    waterShimmer: 'rgba(210, 242, 255, 0.14)',
    bankFoam: 'rgba(234, 250, 255, 0.28)',
    glareHalo: 'rgba(255, 251, 226, 0.34)',
    glareStreak: 'rgba(254, 249, 195, 0.78)',
    glareCore: 'rgba(255, 255, 250, 0.96)',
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
    lushGrass: [30, 42, 31],     // #1e2a1f gently shaded dusk grass
    sunGrass: [40, 54, 41],      // #283629 softly lit twilight grass
    soilRim: [45, 40, 33],       // #2d2821 dark soil edge
    dirt: [56, 49, 40],          // #383128 dark loam
    lightDirt: [66, 58, 47],     // #423a2f worn earth center
    tuftDark: 'rgba(12, 19, 13, 0.50)',
    tuftLight: 'rgba(84, 114, 78, 0.36)',
    pebbleDark: 'rgba(24, 19, 15, 0.58)',
    pebbleLight: 'rgba(92, 81, 66, 0.40)',
    speckleDirt: 'rgba(20, 16, 12, 0.28)',
    mudBank: [36, 35, 29],         // #24231d wet dark bank loam
    shallowWater: [32, 78, 108],   // #204e6c twilight shallow edge
    deepWater: [18, 50, 76],       // #12324c deep dusk river blue
    rippleHighlight: 'rgba(164, 220, 250, 0.34)',
    rippleShadow: 'rgba(6, 20, 34, 0.30)',
    waterShimmer: 'rgba(110, 175, 218, 0.12)',
    bankFoam: 'rgba(164, 220, 250, 0.22)',
    glareHalo: 'rgba(186, 230, 253, 0.34)',
    glareStreak: 'rgba(219, 234, 254, 0.74)',
    glareCore: 'rgba(240, 249, 255, 0.94)',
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
let sharedMaskCanvas = null;
let sharedMaskCtx = null;
let sharedMaskImg = null;
let riverOverlayCanvas = null;
let riverOverlayCtx = null;
let riverMaskOverlayCanvas = null;
let riverMaskOverlayCtx = null;
let frameUseCounter = 0;
let terrainDrawFrame = 0;
const glareSpriteCache = new Map();
const waterPatternCache = new Map();
const cloudShadowCache = new Map();
const patternCacheByCtx = new WeakMap();
let sharedPatternMatrix = null;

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

export function setTerrainQualityTier(tier) {
  const clamped = Math.max(0, Math.min(2, Number(tier) | 0));
  mobileTerrainQualityTier = clamped;
}

export function setTerrainMobileMode(isMobile) {
  const next = Boolean(isMobile);
  if (isMobileTerrainMode === next) return;
  isMobileTerrainMode = next;
  if (!next) {
    mobileTerrainQualityTier = 0;
  }
  if (isMobileTerrainMode) {
    for (const cache of themeChunkCaches.values()) {
      while (cache.size > MAX_CACHED_CHUNKS_MOBILE) {
        let oldestKey = null;
        let oldestUse = Infinity;
        for (const [k, v] of cache.entries()) {
          if (v.lastUsed < oldestUse) {
            oldestUse = v.lastUsed;
            oldestKey = k;
          }
        }
        if (oldestKey === null) break;
        const evicted = cache.get(oldestKey);
        cache.delete(oldestKey);
        if (evicted?.canvas && chunkCanvasPool.length < MAX_CACHED_CHUNKS_MOBILE) {
          chunkCanvasPool.push(evicted.canvas);
        }
      }
    }
    if (chunkCanvasPool.length > MAX_CACHED_CHUNKS_MOBILE) {
      chunkCanvasPool.length = MAX_CACHED_CHUNKS_MOBILE;
    }
  }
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
  cloudShadowCache.clear();
  rainPuddleChunkCache.clear();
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

  // Multi-octave fBm across macro biome regions + medium clearings + gentle organic edges
  const macro = valueNoise2D(qx * 0.0010, qy * 0.0010, s2);
  const mid = valueNoise2D(qx * 0.0025, qy * 0.0025, s3);
  const detail = valueNoise2D(qx * 0.0056, qy * 0.0056, s4);
  const fine = valueNoise2D(wx * 0.012, wy * 0.012, s5);

  const raw = macro * 0.50 + mid * 0.32 + detail * 0.13 + fine * 0.05;
  // Bias toward lush meadows (~82% grass) with smaller scattered dirt patches (~18%)
  return clamp01(0.5 + (raw - 0.432) * 2.35);
}

function sampleGrassShadeField(wx, wy, seed = activeTerrainSeed) {
  const s = resolveTerrainSeed(seed);
  const gs0 = (s ^ 0x3c6ef372) | 0;
  const gs1 = (s ^ 0xa54ff53a) | 0;
  const gs2 = (s ^ 0x510e527f) | 0;
  const gs3 = (s ^ 0x9b05688c) | 0;

  const warpX = (valueNoise2D(wx * 0.00085, wy * 0.00085, gs0) - 0.5) * 190;
  const warpY = (valueNoise2D(wx * 0.00085 + 23.1, wy * 0.00085 - 14.7, gs1) - 0.5) * 190;
  const qx = wx + warpX;
  const qy = wy + warpY;

  const broad = valueNoise2D(qx * 0.00095, qy * 0.00095, gs2);
  const soft = valueNoise2D(qx * 0.0021, qy * 0.0021, gs3);
  return broad * 0.68 + soft * 0.32;
}

const _riverOut = { water: 0, bank: 0, flowAngle: 0 };

function sampleRiverChannelScalar(wx, wy, rs0, rs1, rs2) {
  const mwX = (valueNoise2D(wx * 0.00068, wy * 0.00068, rs0) - 0.5) * 440;
  const mwY = (valueNoise2D(wx * 0.00068 + 31.4, wy * 0.00068 - 17.8, rs1) - 0.5) * 440;
  const freq = 0.00036;
  return valueNoise2D((wx + mwX) * freq, (wy + mwY) * freq, rs2) - 0.5;
}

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
  const widthMask = smoothstep(0.15, 0.35, presence);
  if (widthMask <= 0.001) {
    out.water = 0;
    out.bank = 0;
    out.flowAngle = 0;
    return out;
  }

  const s0 = sampleRiverChannelScalar(wx, wy, rs0, rs1, rs2);
  if (Math.abs(s0) > 0.38) {
    out.water = 0;
    out.bank = 0;
    out.flowAngle = 0;
    return out;
  }

  // World-space central differences avoid domain-warp shear artifacts and asymmetric shore edges
  const eps = 20;
  const gx = (sampleRiverChannelScalar(wx + eps, wy, rs0, rs1, rs2) - sampleRiverChannelScalar(wx - eps, wy, rs0, rs1, rs2)) / (eps * 2);
  const gy = (sampleRiverChannelScalar(wx, wy + eps, rs0, rs1, rs2) - sampleRiverChannelScalar(wx, wy - eps, rs0, rs1, rs2)) / (eps * 2);
  const grad = Math.hypot(gx, gy, 0.00016);
  const distPx = Math.abs(s0) / grad;

  const baseHalfW = 105 + valueNoise2D(wx * 0.0011, wy * 0.0011, rs4) * 65;
  const halfW = baseHalfW * lerp(0.16, 1.0, widthMask);
  const waterProfile = 1 - smoothstep(halfW - 24, halfW + 8, distPx);
  const bankProfile = 1 - smoothstep(halfW + 2, halfW + 42, distPx);

  // Smoothly shallow and feather river ends before widthMask reaches the cutoff
  const waterFade = smoothstep(0.04, 0.24, widthMask);
  const bankFade = smoothstep(0.005, 0.14, widthMask);

  out.water = waterProfile * waterFade;
  out.bank = bankProfile * bankFade;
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
  const h = (7.2 + variant * 2.2) * scale;
  const lean = (seedVal - 0.5) * 4.4;

  ctx.lineCap = 'round';
  ctx.lineWidth = 1.85;
  ctx.strokeStyle = palette.tuftDark;
  ctx.beginPath();
  ctx.moveTo(x - 3.0 * scale, y + 1);
  ctx.quadraticCurveTo(x - 4.4 * scale, y - h * 0.56, x - 5.9 * scale + lean, y - h * 0.80);
  ctx.moveTo(x - 0.4 * scale, y + 1);
  ctx.quadraticCurveTo(x - 0.6 * scale, y - h * 0.68, x - 1.1 * scale + lean, y - h * 1.02);
  ctx.moveTo(x + 2.1 * scale, y + 1);
  ctx.quadraticCurveTo(x + 3.0 * scale, y - h * 0.60, x + 3.4 * scale + lean, y - h * 0.90);
  if (variant > 0.24) {
    ctx.moveTo(x + 4.1 * scale, y + 1);
    ctx.quadraticCurveTo(x + 5.3 * scale, y - h * 0.48, x + 6.4 * scale + lean, y - h * 0.70);
  }
  ctx.stroke();

  ctx.strokeStyle = palette.tuftLight;
  ctx.lineWidth = 1.20;
  ctx.beginPath();
  ctx.moveTo(x - 0.4 * scale, y - h * 0.24);
  ctx.lineTo(x - 1.0 * scale + lean, y - h * 0.98);
  ctx.moveTo(x + 2.1 * scale, y - h * 0.22);
  ctx.lineTo(x + 3.2 * scale + lean, y - h * 0.86);
  if (variant > 0.48) {
    ctx.moveTo(x - 3.0 * scale, y - h * 0.18);
    ctx.lineTo(x - 5.4 * scale + lean, y - h * 0.75);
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

function isGrassSuitableForFlower(wx, wy, seed) {
  const river = sampleRiverField(wx, wy, seed);
  if (river.water > 0.04 || river.bank > 0.18) return false;
  return sampleTerrainField(wx, wy, seed) >= 0.38;
}

function drawFlowerPatch(ctx, lx, ly, wx, wy, fx, fy, palette, seed, bloomCtx = null) {
  const colors = palette.flowerColors;
  if (!Array.isArray(colors) || colors.length === 0) return;

  const variantSeed = (seed ^ 0x9e3779b9) | 0;
  const subSeedA = (seed ^ 0x7f4a7c15) | 0;
  const subSeedB = (seed + 5317) | 0;
  const isMixed = hash2D(fx + 31, fy - 19, variantSeed) >= 0.48;
  const baseColorIdx = Math.floor(hash2D(fx - 7, fy + 13, subSeedA) * colors.length) % colors.length;

  // Vary flower patch sizes across small clusters, medium beds, large clearings, and vast meadows
  const sizeRoll = hash2D(fx - 13, fy + 27, variantSeed);
  const subSize = hash2D(fx + 43, fy - 37, subSeedB);
  const densityJitter = hash2D(fx + 5, fy - 9, subSeedB);

  let patchScale;
  let count;
  if (sizeRoll < 0.34) {
    // Small cluster
    patchScale = 0.48 + subSize * 0.34;
    count = 3 + Math.floor(densityJitter * 4);
  } else if (sizeRoll < 0.72) {
    // Medium patch
    patchScale = 0.88 + subSize * 0.67;
    count = 7 + Math.floor(densityJitter * 8);
  } else if (sizeRoll < 0.90) {
    // Large meadow bed
    patchScale = 1.70 + subSize * 1.10;
    count = 16 + Math.floor(densityJitter * 12);
  } else {
    // Vast wildflower expanse
    patchScale = 3.15 + subSize * 1.85;
    count = 30 + Math.floor(densityJitter * 22);
  }

  const patchRx = 26 * patchScale;
  const patchRy = 20 * patchScale;
  const patchRot = hash2D(fx + 19, fy + 41, subSeedA) * Math.PI;
  const checkFlowerTerrain = patchScale > 1.35;

  ctx.save();
  ctx.translate(lx, ly);

  const fillSoftMossLobe = (ox, oy, rx, ry, rot) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rot);
    ctx.scale(1, ry / Math.max(1, rx));
    const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
    grad.addColorStop(0, palette.flowerPatchTint);
    grad.addColorStop(0.55, palette.flowerPatchTint);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha *= 0.62;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Subtle lush mossy patch base feathered softly beneath the flower cluster
  if (patchScale <= 1.55) {
    fillSoftMossLobe(0, 0, patchRx * 1.12, patchRy * 1.12, patchRot);
  } else {
    // Compose large/vast patches from soft overlapping mossy sub-lobes that respect river/dirt edges
    const lobeCount = patchScale > 3.0 ? 5 : 3;
    const cosR = Math.cos(patchRot);
    const sinR = Math.sin(patchRot);
    for (let l = 0; l < lobeCount; l++) {
      const la = hash2D(fx * 13 + l * 7, fy * 11 - l * 5, subSeedA) * Math.PI * 2;
      const ld = l === 0 ? 0 : (0.34 + hash2D(fx - l * 3, fy + l * 9, subSeedB) * 0.30);
      const localX = Math.cos(la) * patchRx * ld;
      const localY = Math.sin(la) * patchRy * ld;
      const ox = localX * cosR - localY * sinR;
      const oy = localX * sinR + localY * cosR;
      if (!isGrassSuitableForFlower(wx + ox, wy + oy, seed)) continue;
      const lobeScale = l === 0 ? 0.74 : (0.54 + hash2D(fx + l * 19, fy - l * 13, variantSeed) * 0.24);
      fillSoftMossLobe(ox, oy, patchRx * lobeScale, patchRy * lobeScale, patchRot + (l - 1) * 0.45);
    }
  }

  for (let i = 0; i < count; i++) {
    const hAngle = hash2D(fx * 17 + i * 3, fy * 19 - i * 5, subSeedA) * Math.PI * 2;
    const hDist = Math.sqrt(hash2D(fx * 23 - i * 7, fy * 11 + i * 13, subSeedB)) * (25 * patchScale);
    const px = Math.cos(hAngle) * hDist;
    const py = Math.sin(hAngle) * hDist * 0.84;

    if (checkFlowerTerrain && !isGrassSuitableForFlower(wx + px, wy + py, seed)) {
      continue;
    }

    const petalScale = 0.88 + Math.min(patchScale, 3.2) * 0.08;
    const petalR = (2.35 + hash2D(fx + i * 11, fy - i * 3, variantSeed) * 1.50) * petalScale;
    const rot = hash2D(fx - i * 9, fy + i * 17, subSeedA) * Math.PI * 2;

    let colorIdx = baseColorIdx;
    if (isMixed) {
      const mixStep = Math.floor(hash2D(fx * 31 + i * 7, fy * 29 - i * 11, subSeedB) * colors.length);
      colorIdx = (baseColorIdx + mixStep) % colors.length;
    }
    const [petalMain, petalEdge] = colors[colorIdx];

    if (bloomCtx) {
      bloomCtx.fillStyle = petalMain;
      bloomCtx.beginPath();
      bloomCtx.arc(lx + px, ly + py, petalR * 1.32, 0, Math.PI * 2);
      bloomCtx.fill();
    }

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
      ctx.arc(Math.cos(pa) * petalR * 0.72, Math.sin(pa) * petalR * 0.72, petalR * 0.52, 0, Math.PI * 2);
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

function ensureSharedNoiseBuffer(noiseRes = NOISE_RES) {
  const gridDim = noiseRes + 2; // 1px bleed border on all sides for seamless bilinear upscaling
  if (!sharedNoiseCanvas) {
    sharedNoiseCanvas = document.createElement('canvas');
    sharedNoiseCanvas.width = gridDim;
    sharedNoiseCanvas.height = gridDim;
    sharedNoiseCtx = sharedNoiseCanvas.getContext('2d');
    sharedNoiseImg = sharedNoiseCtx.createImageData(gridDim, gridDim);
  } else if (sharedNoiseCanvas.width !== gridDim || sharedNoiseCanvas.height !== gridDim) {
    sharedNoiseCanvas.width = gridDim;
    sharedNoiseCanvas.height = gridDim;
    sharedNoiseImg = sharedNoiseCtx.createImageData(gridDim, gridDim);
  }
  return { gridDim, canvas: sharedNoiseCanvas, ctx: sharedNoiseCtx, img: sharedNoiseImg };
}

function ensureSharedMaskBuffer(noiseRes = NOISE_RES) {
  const gridDim = noiseRes + 2;
  if (!sharedMaskCanvas) {
    sharedMaskCanvas = document.createElement('canvas');
    sharedMaskCanvas.width = gridDim;
    sharedMaskCanvas.height = gridDim;
    sharedMaskCtx = sharedMaskCanvas.getContext('2d');
    sharedMaskImg = sharedMaskCtx.createImageData(gridDim, gridDim);
  } else if (sharedMaskCanvas.width !== gridDim || sharedMaskCanvas.height !== gridDim) {
    sharedMaskCanvas.width = gridDim;
    sharedMaskCanvas.height = gridDim;
    sharedMaskImg = sharedMaskCtx.createImageData(gridDim, gridDim);
  }
  return { gridDim, canvas: sharedMaskCanvas, ctx: sharedMaskCtx, img: sharedMaskImg };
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
  const noiseRes = isMobileTerrainMode ? NOISE_RES_MOBILE : NOISE_RES;
  const { gridDim, canvas: noiseCanvas, ctx: nctx, img } = ensureSharedNoiseBuffer(noiseRes);
  const data = img.data;
  const { ctx: mctx, canvas: maskSrcCanvas, img: maskImg } = ensureSharedMaskBuffer(noiseRes);
  const maskData = maskImg.data;
  let maxWater = 0;
  const depthSeed = (seed ^ 0x45d9f3b) | 0;

  const worldOriginX = cx * CHUNK_SIZE;
  const worldOriginY = cy * CHUNK_SIZE;
  const step = CHUNK_SIZE / noiseRes;

  // Evaluate 1px beyond each chunk edge so upscaled bilinear filtering is 100% seamless
  for (let py = 0; py < gridDim; py++) {
    const wy = worldOriginY + (py - 0.5) * step;
    for (let px = 0; px < gridDim; px++) {
      const wx = worldOriginX + (px - 0.5) * step;
      const val = sampleTerrainField(wx, wy, seed);
      const grassShade = sampleGrassShadeField(wx, wy, seed);
      const grassT = smoothstep(0.22, 0.78, grassShade * 0.85 + val * 0.15);
      const grassRgb = mixRgb(palette.lushGrass, palette.sunGrass, grassT);

      let rgb;
      if (val < 0.16) {
        rgb = mixRgb(palette.lightDirt, palette.dirt, smoothstep(0.05, 0.16, val));
      } else if (val < 0.25) {
        rgb = mixRgb(palette.dirt, palette.soilRim, smoothstep(0.18, 0.25, val));
      } else if (val < 0.40) {
        rgb = mixRgb(palette.soilRim, grassRgb, smoothstep(0.25, 0.40, val));
      } else {
        rgb = grassRgb;
      }

      const river = sampleRiverField(wx, wy, seed);
      if (river.bank > 0.01) {
        rgb = mixRgb(rgb, palette.mudBank, river.bank * 0.84);
      }
      if (river.water > 0.01) {
        if (river.water > maxWater) maxWater = river.water;
        const poolVar = valueNoise2D(wx * 0.0085, wy * 0.0085, depthSeed);
        const depthT = clamp01(smoothstep(0.20, 0.86, river.water) * (0.72 + poolVar * 0.42));
        const waterRgb = mixRgb(palette.shallowWater, palette.deepWater, depthT);
        rgb = mixRgb(rgb, waterRgb, river.water);
      }

      const idx = (py * gridDim + px) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;

      const maskAlpha = river.water > 0.04 ? Math.round(smoothstep(0.04, 0.42, river.water) * 255) : 0;
      maskData[idx] = 255;
      maskData[idx + 1] = 255;
      maskData[idx + 2] = 255;
      maskData[idx + 3] = maskAlpha;
    }
  }
  nctx.putImageData(img, 0, 0);

  let riverMaskCanvas = null;
  let riverMaskRes = noiseRes;
  if (maxWater > 0.04) {
    mctx.putImageData(maskImg, 0, 0);
    riverMaskCanvas = document.createElement('canvas');
    // Keep the 1px bleed border intact so multi-chunk overlay upscaling is seamless across chunk edges
    riverMaskCanvas.width = gridDim;
    riverMaskCanvas.height = gridDim;
    const rmCtx = riverMaskCanvas.getContext('2d');
    rmCtx.imageSmoothingEnabled = false;
    rmCtx.drawImage(maskSrcCanvas, 0, 0);
  }

  const chunkCanvas = acquireChunkCanvas();
  const ctx = chunkCanvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, CHUNK_SIZE, CHUNK_SIZE);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    noiseCanvas,
    1, 1, noiseRes, noiseRes,
    0, 0, CHUNK_SIZE, CHUNK_SIZE
  );

  // Scatter world-space seeded grass tufts, dirt pebbles & water flow ripples
  const margin = 32;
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
      if (spawnRoll < 0.14) continue;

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

      if (river.water > 0.08) continue;

      if (river.bank > 0.36) {
        if (spawnRoll >= 0.44) {
          // Smooth damp riverstones along the muddy edge
          drawDirtPebble(ctx, lx, ly, 0.72 + s * 0.55, s, palette);
        }
        continue;
      }

      const val = sampleTerrainField(wx, wy, seed);
      if (val >= 0.35) {
        const scale = 0.94 + s * 0.54;
        drawGrassTuft(ctx, lx, ly, scale, s, variant, palette);

        // Occasional companion tuft nearby for richer meadow volume and organic clustering (desktop only)
        if (!isMobileTerrainMode && variant > 0.56) {
          const cAngle = hash2D(gx + 31, gy - 11, seedB) * Math.PI * 2;
          const cDist = 9 + hash2D(gx - 19, gy + 29, seedC) * 9;
          const cx2 = lx + Math.cos(cAngle) * cDist;
          const cy2 = ly + Math.sin(cAngle) * cDist;
          if (sampleTerrainField(wx + Math.cos(cAngle) * cDist, wy + Math.sin(cAngle) * cDist, seed) >= 0.35) {
            drawGrassTuft(ctx, cx2, cy2, scale * 0.76, 1 - s, (variant + 0.35) % 1, palette);
          }
        }
      } else if (val <= 0.26 && spawnRoll >= 0.48) {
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
  const flowerMargin = 155;
  const fx0 = Math.floor((worldOriginX - flowerMargin) / FLOWER_CELL);
  const fx1 = Math.floor((worldOriginX + CHUNK_SIZE + flowerMargin) / FLOWER_CELL);
  const fy0 = Math.floor((worldOriginY - flowerMargin) / FLOWER_CELL);
  const fy1 = Math.floor((worldOriginY + CHUNK_SIZE + flowerMargin) / FLOWER_CELL);
  const fSeedA = (seed ^ 0x517cc1b7) | 0;
  const fSeedB = (seed ^ 0x2f6e2b1) | 0;
  const fSeedC = (seed ^ 0x4cf5ad43) | 0;

  let flowerBloomCanvas = null;
  let flowerBloomCtx = null;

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

      if (!flowerBloomCanvas) {
        flowerBloomCanvas = document.createElement('canvas');
        flowerBloomCanvas.width = CHUNK_SIZE * 0.5;
        flowerBloomCanvas.height = CHUNK_SIZE * 0.5;
        flowerBloomCtx = flowerBloomCanvas.getContext('2d');
        flowerBloomCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      }

      drawFlowerPatch(ctx, lx, ly, wx, wy, fx, fy, palette, seed, flowerBloomCtx);
    }
  }

  const riverData = maxWater > 0.04 ? buildChunkRiverData(worldOriginX, worldOriginY, seed) : null;

  return { canvas: chunkCanvas, riverData, riverMaskCanvas, riverMaskRes, flowerBloomCanvas };
}

function buildChunkRiverData(worldOriginX, worldOriginY, seed) {
  const streams = [];
  const shimmers = [];
  const shores = [];
  const glares = [];

  const RIVER_CELL = 52;
  const rx0 = Math.floor(worldOriginX / RIVER_CELL);
  const rx1 = Math.floor((worldOriginX + CHUNK_SIZE - 0.001) / RIVER_CELL);
  const ry0 = Math.floor(worldOriginY / RIVER_CELL);
  const ry1 = Math.floor((worldOriginY + CHUNK_SIZE - 0.001) / RIVER_CELL);

  const rSeedA = (seed ^ 0x243f6a88) | 0;
  const rSeedB = (seed ^ 0x85a308d3) | 0;
  const rSeedC = (seed ^ 0x13198a2e) | 0;
  const rSeedD = (seed ^ 0x03707344) | 0;

  for (let ry = ry0; ry <= ry1; ry++) {
    for (let rx = rx0; rx <= rx1; rx++) {
      const wx = (rx + 0.14 + hash2D(rx, ry, rSeedB) * 0.72) * RIVER_CELL;
      const wy = (ry + 0.14 + hash2D(rx, ry, rSeedC) * 0.72) * RIVER_CELL;
      if (wx < worldOriginX || wx >= worldOriginX + CHUNK_SIZE || wy < worldOriginY || wy >= worldOriginY + CHUNK_SIZE) {
        continue;
      }

      const river = sampleRiverField(wx, wy, seed);
      if (river.water <= 0.15) continue;

      const water = river.water;
      const angle = river.flowAngle;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const s = hash2D(rx + 7, ry - 11, rSeedD);
      const variant = hash2D(rx + 17, ry - 23, rSeedA);
      const phase = hash2D(rx + 29, ry - 31, rSeedC);

      if (water > 0.34) {
        const spawnRoll = hash2D(rx, ry, rSeedA);
        if (spawnRoll >= 0.36) {
          let travel = 28 + variant * 24;
          const halfT = travel * 0.5;
          const aheadWater = sampleRiverField(wx + cosA * halfT, wy + sinA * halfT, seed).water;
          const behindWater = sampleRiverField(wx - cosA * halfT, wy - sinA * halfT, seed).water;
          if (aheadWater <= 0.20 || behindWater <= 0.20) {
            travel *= 0.45;
          }

          const isHighlight = variant > 0.34;
          streams.push({
            wx,
            wy,
            cosA,
            sinA,
            len: 16 + s * 22,
            travel,
            speed: 0.38 + hash2D(rx - 5, ry + 13, rSeedB) * 0.24,
            phase,
            curveAmp: (s - 0.5) * 7.5,
            isHighlight,
            lineWidth: isHighlight ? (2.0 + s * 0.8) : (1.7 + s * 0.6)
          });
        }

        if (water > 0.44 && hash2D(rx - 19, ry + 23, rSeedD) > 0.60) {
          shimmers.push({
            wx,
            wy,
            cosA,
            sinA,
            angle,
            rx: 12 + s * 14,
            ry: 4.5 + variant * 3.5,
            travel: 20 + variant * 16,
            speed: 0.24 + hash2D(rx + 31, ry - 13, rSeedD) * 0.14,
            phase: hash2D(rx - 21, ry + 37, rSeedA)
          });
        }

        // Balanced Diep.io stylized water light glares & specular wave sparkles
        const glareRoll = hash2D(rx + 43, ry - 29, rSeedB);
        const sunPatch = valueNoise2D(wx * 0.0020, wy * 0.0020, rSeedD);
        if (water > 0.34 && sunPatch > 0.28 && glareRoll > 0.68) {
          const sunAngle = -0.24 + (s - 0.5) * 0.14;
          const isCaustic = water > 0.42 && glareRoll > 0.81;
          const hasStar = water > 0.38 && hash2D(rx - 13, ry + 41, rSeedC) > 0.56;
          glares.push({
            wx,
            wy,
            cosA,
            sinA,
            glareAngle: sunAngle,
            isCaustic,
            hasStar,
            causticW: 19 + s * 15,
            causticH: 9 + variant * 8,
            barW: 14 + variant * 14,
            barH: 2.9 + s * 1.9,
            starSize: hasStar ? (8.5 + s * 6.0) : 0,
            travel: 16 + variant * 18,
            speed: 0.20 + hash2D(rx - 37, ry + 19, rSeedC) * 0.18,
            sparkleSpeed: 1.9 + hash2D(rx + 11, ry + 47, rSeedD) * 2.4,
            rippleSpeed: 1.4 + hash2D(rx + 23, ry - 31, rSeedB) * 1.4,
            phase: hash2D(rx - 41, ry - 17, rSeedA)
          });
        }
      } else if (water > 0.16 && hash2D(rx + 13, ry - 17, rSeedA) > 0.48) {
        shores.push({
          wx,
          wy,
          cosA,
          sinA,
          len: 11 + s * 13,
          travel: 14 + variant * 10,
          speed: 0.28 + s * 0.16,
          phase
        });
      }
    }
  }

  return { streams, shimmers, shores, glares };
}

function getWaterPatternMaps(themeName) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  let cached = waterPatternCache.get(safeTheme);
  if (cached) return cached;
  if (typeof document === 'undefined') return null;

  const isDark = safeTheme === 'dark';
  const twoPi = Math.PI * 2;

  // Stylized, horizontally-elongated flowing wave bands & clean pastel sheen ribbons (320x320 seamless)
  const size = 320;
  const silkBodyCanvas = document.createElement('canvas');
  silkBodyCanvas.width = size;
  silkBodyCanvas.height = size;
  const sbCtx = silkBodyCanvas.getContext('2d');
  const sbImg = sbCtx.createImageData(size, size);
  const sbData = sbImg.data;

  const silkSheenCanvas = document.createElement('canvas');
  silkSheenCanvas.width = size;
  silkSheenCanvas.height = size;
  const ssCtx = silkSheenCanvas.getContext('2d');
  const ssImg = ssCtx.createImageData(size, size);
  const ssData = ssImg.data;

  const invSize = 1 / size;
  const troughRgb = isDark ? [20, 56, 84] : [64, 152, 200];
  const midRgb = isDark ? [30, 74, 106] : [88, 174, 218];
  const crestRgb = isDark ? [48, 106, 146] : [132, 204, 238];
  const sheenEdgeRgb = isDark ? [116, 178, 214] : [188, 232, 252];
  const sheenCoreRgb = isDark ? [174, 222, 246] : [228, 247, 255];

  for (let py = 0; py < size; py++) {
    const v = py * invSize;
    for (let px = 0; px < size; px++) {
      const u = px * invSize;
      const wu = u
        + 0.056 * Math.sin(twoPi * (1 * u + 2 * v + 0.14))
        + 0.022 * Math.cos(twoPi * (2 * u - 3 * v + 0.58));
      const wv = v
        + 0.042 * Math.sin(twoPi * (2 * u + 1 * v + 0.42))
        + 0.018 * Math.cos(twoPi * (1 * u - 3 * v + 0.81));

      const s1 = Math.sin(twoPi * (1 * wu + 4 * wv + 0.11));
      const s2 = Math.sin(twoPi * (2 * wu - 5 * wv + 0.47));
      const s3 = Math.sin(twoPi * (2 * wu + 7 * wv + 0.79));
      const s4 = Math.sin(twoPi * (3 * wu - 9 * wv + 0.28));

      const liquid = 0.5 + 0.5 * (s1 * 0.46 + s2 * 0.30 + s3 * 0.16 + s4 * 0.08);
      const contour = 0.5 + 0.5 * Math.sin(twoPi * (1 * wu + 3 * wv + liquid * 0.95));

      const idx = (py * size + px) * 4;

      // Semi-cel stylized wave bands (blend smooth tone with soft stepped bands to keep it clean and vector-friendly)
      const rawBody = smoothstep(0.20, 0.84, liquid * 0.80 + contour * 0.20);
      const bandLow = smoothstep(0.32, 0.44, rawBody) * 0.5;
      const bandHigh = smoothstep(0.62, 0.76, rawBody) * 0.5;
      const bodyT = lerp(rawBody, bandLow + bandHigh, 0.48);

      let bR;
      let bG;
      let bB;
      if (bodyT < 0.5) {
        const t = bodyT * 2;
        bR = Math.round(lerp(troughRgb[0], midRgb[0], t));
        bG = Math.round(lerp(troughRgb[1], midRgb[1], t));
        bB = Math.round(lerp(troughRgb[2], midRgb[2], t));
      } else {
        const t = (bodyT - 0.5) * 2;
        bR = Math.round(lerp(midRgb[0], crestRgb[0], t));
        bG = Math.round(lerp(midRgb[1], crestRgb[1], t));
        bB = Math.round(lerp(midRgb[2], crestRgb[2], t));
      }
      const bodyAlpha = isDark
        ? (0.18 + 0.22 * Math.abs(bodyT - 0.46) * 2)
        : (0.16 + 0.26 * Math.abs(bodyT - 0.45) * 2);
      sbData[idx] = bR;
      sbData[idx + 1] = bG;
      sbData[idx + 2] = bB;
      sbData[idx + 3] = Math.round(clamp01(bodyAlpha) * 255);

      // Clean stylized pastel wave ribbon highlights (reduced diffuse cloudiness)
      const ribbonBand = smoothstep(0.62, 0.82, liquid) * (0.48 + 0.52 * smoothstep(0.42, 0.78, contour));
      const silkEdge = smoothstep(0.72, 0.92, contour) * smoothstep(0.52, 0.74, liquid) * 0.55;
      const sheenAlpha = clamp01(Math.max(ribbonBand, silkEdge));
      if (sheenAlpha > 0.02) {
        const coreMix = smoothstep(0.45, 0.88, sheenAlpha);
        ssData[idx] = Math.round(lerp(sheenEdgeRgb[0], sheenCoreRgb[0], coreMix));
        ssData[idx + 1] = Math.round(lerp(sheenEdgeRgb[1], sheenCoreRgb[1], coreMix));
        ssData[idx + 2] = Math.round(lerp(sheenEdgeRgb[2], sheenCoreRgb[2], coreMix));
        ssData[idx + 3] = Math.round(sheenAlpha * 255);
      }
    }
  }
  sbCtx.putImageData(sbImg, 0, 0);
  ssCtx.putImageData(ssImg, 0, 0);

  cached = { silkBodyCanvas, silkSheenCanvas };
  waterPatternCache.set(safeTheme, cached);
  return cached;
}

function getRiverGlareSprites(themeName) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  let cached = glareSpriteCache.get(safeTheme);
  if (cached) return cached;
  if (typeof document === 'undefined') return null;

  const isDark = safeTheme === 'dark';

  // 1. Soft sunlit / moonlit water glare pool
  const causticCanvas = document.createElement('canvas');
  causticCanvas.width = 96;
  causticCanvas.height = 96;
  const cCtx = causticCanvas.getContext('2d');
  const cGrad = cCtx.createRadialGradient(48, 48, 0, 48, 48, 48);
  if (isDark) {
    cGrad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
    cGrad.addColorStop(0.36, 'rgba(147, 197, 253, 0.18)');
    cGrad.addColorStop(0.72, 'rgba(96, 165, 250, 0.05)');
    cGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
  } else {
    cGrad.addColorStop(0, 'rgba(255, 255, 245, 0.38)');
    cGrad.addColorStop(0.35, 'rgba(254, 249, 195, 0.22)');
    cGrad.addColorStop(0.70, 'rgba(253, 224, 71, 0.06)');
    cGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  }
  cCtx.fillStyle = cGrad;
  cCtx.fillRect(0, 0, 96, 96);

  // 2. Clean specular reflection bar
  const barCanvas = document.createElement('canvas');
  barCanvas.width = 128;
  barCanvas.height = 48;
  const bCtx = barCanvas.getContext('2d');
  bCtx.save();
  bCtx.translate(64, 24);
  bCtx.scale(1, 0.35);
  const bGrad = bCtx.createRadialGradient(0, 0, 0, 0, 0, 64);
  if (isDark) {
    bGrad.addColorStop(0, 'rgba(248, 252, 255, 0.86)');
    bGrad.addColorStop(0.28, 'rgba(219, 234, 254, 0.46)');
    bGrad.addColorStop(0.62, 'rgba(147, 197, 253, 0.15)');
    bGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
  } else {
    bGrad.addColorStop(0, 'rgba(255, 255, 250, 0.88)');
    bGrad.addColorStop(0.28, 'rgba(255, 252, 228, 0.48)');
    bGrad.addColorStop(0.62, 'rgba(254, 240, 138, 0.15)');
    bGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  }
  bCtx.fillStyle = bGrad;
  bCtx.beginPath();
  bCtx.arc(0, 0, 64, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.restore();

  // 3. Crisp 4-point optical star glint flare
  const starCanvas = document.createElement('canvas');
  starCanvas.width = 96;
  starCanvas.height = 96;
  const sCtx = starCanvas.getContext('2d');
  const coreGrad = sCtx.createRadialGradient(48, 48, 0, 48, 48, 34);
  if (isDark) {
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    coreGrad.addColorStop(0.22, 'rgba(224, 242, 254, 0.42)');
    coreGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.10)');
    coreGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  } else {
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
    coreGrad.addColorStop(0.22, 'rgba(255, 252, 232, 0.44)');
    coreGrad.addColorStop(0.55, 'rgba(254, 240, 138, 0.10)');
    coreGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  }
  sCtx.fillStyle = coreGrad;
  sCtx.fillRect(0, 0, 96, 96);

  // Tapered diffraction rays
  for (let pass = 0; pass < 2; pass++) {
    sCtx.save();
    sCtx.translate(48, 48);
    if (pass === 1) sCtx.rotate(Math.PI * 0.5);
    sCtx.scale(1, 0.06);
    const rayGrad = sCtx.createRadialGradient(0, 0, 0, 0, 0, 44);
    rayGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    rayGrad.addColorStop(0.45, isDark ? 'rgba(224, 242, 254, 0.28)' : 'rgba(254, 249, 195, 0.28)');
    rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = rayGrad;
    sCtx.beginPath();
    sCtx.arc(0, 0, 44, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.restore();
  }

  cached = { causticCanvas, barCanvas, starCanvas };
  glareSpriteCache.set(safeTheme, cached);
  return cached;
}

function getCloudShadowMaps(themeName) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  let cached = cloudShadowCache.get(safeTheme);
  if (cached) return cached;
  if (typeof document === 'undefined') return null;

  const isDark = safeTheme === 'dark';
  const size = 256;
  const invSize = 1 / size;
  const shadowRgb = isDark ? [4, 9, 20] : [14, 30, 54];

  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  const periodicValueNoise = (u, v, period, seed) => {
    const x = ((u % 1) + 1) % 1 * period;
    const y = ((v % 1) + 1) % 1 * period;
    const x0 = Math.floor(x) % period;
    const y0 = Math.floor(y) % period;
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % period;
    const fx = fade(x - Math.floor(x));
    const fy = fade(y - Math.floor(y));

    const n00 = hash2D(x0, y0, seed);
    const n10 = hash2D(x1, y0, seed);
    const n01 = hash2D(x0, y1, seed);
    const n11 = hash2D(x1, y1, seed);

    return lerp(lerp(n00, n10, fx), lerp(n01, n11, fx), fy);
  };

  const buildLayer = (seedOffset, basePeriod, octaves, coverLow, coverHigh) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const cCtx = canvas.getContext('2d');
    const img = cCtx.createImageData(size, size);
    const data = img.data;

    const sBase = (activeTerrainSeed ^ seedOffset) >>> 0;
    const sWarpX = (sBase + 0x45d9f3b) >>> 0;
    const sWarpY = (sBase + 0x119de1f3) >>> 0;
    const weights = [0.54, 0.28, 0.13, 0.05];

    for (let py = 0; py < size; py++) {
      const v = py * invSize;
      for (let px = 0; px < size; px++) {
        const u = px * invSize;

        // Gentle low-frequency domain warp keeps clouds softly rounded without striping
        const wx = (periodicValueNoise(u, v, basePeriod, sWarpX) - 0.5) * 0.085;
        const wy = (periodicValueNoise(u, v, basePeriod, sWarpY) - 0.5) * 0.085;
        const wu = u + wx;
        const wv = v + wy;

        let n = 0;
        let wSum = 0;
        for (let o = 0; o < octaves; o++) {
          const p = basePeriod * (1 << o);
          const w = weights[o] ?? 0.04;
          n += periodicValueNoise(wu, wv, p, (sBase + o * 0x9e3779b9) >>> 0) * w;
          wSum += w;
        }
        const fbm = n / wSum;

        // Smooth edge transition with even interior density so clouds never look blotchy
        const alpha = smoothstep(coverLow, coverHigh, fbm);
        if (alpha > 0.004) {
          const idx = (py * size + px) * 4;
          data[idx] = shadowRgb[0];
          data[idx + 1] = shadowRgb[1];
          data[idx + 2] = shadowRgb[2];
          data[idx + 3] = Math.round(alpha * 255);
        }
      }
    }

    cCtx.putImageData(img, 0, 0);
    return canvas;
  };

  cached = {
    primaryCanvas: buildLayer(0x3a91c7d5, 3, 4, 0.51, 0.69),
    secondaryCanvas: buildLayer(0x74b5e219, 2, 3, 0.55, 0.75)
  };
  cloudShadowCache.set(safeTheme, cached);
  return cached;
}

function getCachedPattern(ctx, patternCanvas) {
  let byCanvas = patternCacheByCtx.get(ctx);
  if (!byCanvas) {
    byCanvas = new WeakMap();
    patternCacheByCtx.set(ctx, byCanvas);
  }
  let pat = byCanvas.get(patternCanvas);
  if (!pat) {
    pat = ctx.createPattern(patternCanvas, 'repeat');
    if (pat) byCanvas.set(patternCanvas, pat);
  }
  return pat;
}

function drawTransformedPattern(ctx, patternCanvas, minX, minY, w, h, tx, ty, rotRad, scaleX, scaleY, alpha, compOp) {
  const pat = getCachedPattern(ctx, patternCanvas);
  if (!pat) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = compOp;

  if (typeof pat.setTransform === 'function' && typeof DOMMatrix === 'function') {
    if (!sharedPatternMatrix) {
      sharedPatternMatrix = new DOMMatrix();
    }
    const m = sharedPatternMatrix;
    m.a = 1; m.b = 0; m.c = 0; m.d = 1; m.e = 0; m.f = 0;
    m.translateSelf(tx, ty);
    if (rotRad) m.rotateSelf((rotRad * 180) / Math.PI);
    if (scaleX !== 1 || scaleY !== 1) m.scaleSelf(scaleX, scaleY);
    pat.setTransform(m);
    ctx.fillStyle = pat;
    ctx.fillRect(minX, minY, w, h);
  } else {
    ctx.fillStyle = pat;
    ctx.fillRect(minX, minY, w, h);
  }

  ctx.restore();
}

function drawAnimatedRiverOverlay(ctx, entries, palette, minX, minY, maxX, maxY, timeSec, themeName) {
  const viewW = maxX - minX;
  const viewH = maxY - minY;
  if (viewW <= 0 || viewH <= 0) return;

  const isDark = themeName === 'dark';
  const pad = 48;
  const cMinX = minX - pad;
  const cMaxX = maxX + pad;
  const cMinY = minY - pad;
  const cMaxY = maxY + pad;
  const twoPi = Math.PI * 2;

  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const worldToPx = m ? Math.hypot(m.a, m.b) : 0.85;
  const resScale = isMobileTerrainMode
    ? (mobileTerrainQualityTier >= 2
      ? Math.max(0.18, Math.min(0.28, worldToPx * 0.44))
      : (mobileTerrainQualityTier >= 1
        ? Math.max(0.22, Math.min(0.32, worldToPx * 0.50))
        : Math.max(0.26, Math.min(0.42, worldToPx * 0.60))))
    : Math.max(0.45, Math.min(1.0, worldToPx));
  const maxRiverDim = isMobileTerrainMode
    ? (mobileTerrainQualityTier >= 2 ? 256 : (mobileTerrainQualityTier >= 1 ? 320 : 448))
    : 1280;
  const rw = Math.min(maxRiverDim, Math.max(64, Math.ceil(viewW * resScale)));
  const rh = Math.min(maxRiverDim, Math.max(64, Math.ceil(viewH * resScale)));

  if (!riverOverlayCanvas) {
    riverOverlayCanvas = document.createElement('canvas');
    riverOverlayCtx = riverOverlayCanvas.getContext('2d');
  }
  if (riverOverlayCanvas.width !== rw || riverOverlayCanvas.height !== rh) {
    riverOverlayCanvas.width = rw;
    riverOverlayCanvas.height = rh;
  }

  if (!riverMaskOverlayCanvas) {
    riverMaskOverlayCanvas = document.createElement('canvas');
    riverMaskOverlayCtx = riverMaskOverlayCanvas.getContext('2d');
  }
  if (riverMaskOverlayCanvas.width !== rw || riverMaskOverlayCanvas.height !== rh) {
    riverMaskOverlayCanvas.width = rw;
    riverMaskOverlayCanvas.height = rh;
  }

  const rctx = riverOverlayCtx;
  const mctx = riverMaskOverlayCtx;
  if (!rctx || !mctx) return;

  const sx = rw / viewW;
  const sy = rh / viewH;

  // Build unified multi-chunk river mask before applying a single destination-in cut
  mctx.save();
  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, rw, rh);
  mctx.setTransform(sx, 0, 0, sy, -minX * sx, -minY * sy);
  mctx.imageSmoothingEnabled = true;
  mctx.globalCompositeOperation = 'source-over';
  mctx.globalAlpha = 1;
  for (let e = 0; e < entries.length; e++) {
    const entry = entries[e];
    if (!entry.riverMaskCanvas) continue;
    const maskRes = entry.riverMaskRes || NOISE_RES;
    if (entry.riverMaskCanvas.width >= maskRes + 2 && entry.riverMaskCanvas.height >= maskRes + 2) {
      mctx.drawImage(
        entry.riverMaskCanvas,
        1, 1, maskRes, maskRes,
        entry.wx, entry.wy, CHUNK_SIZE + 0.5, CHUNK_SIZE + 0.5
      );
    } else {
      mctx.drawImage(entry.riverMaskCanvas, entry.wx, entry.wy, CHUNK_SIZE + 0.5, CHUNK_SIZE + 0.5);
    }
  }
  mctx.restore();

  rctx.save();
  rctx.setTransform(1, 0, 0, 1, 0, 0);
  rctx.clearRect(0, 0, rw, rh);
  rctx.setTransform(sx, 0, 0, sy, -minX * sx, -minY * sy);
  rctx.imageSmoothingEnabled = true;
  rctx.lineCap = 'round';

  const waterPatterns = getWaterPatternMaps(themeName);
  if (waterPatterns) {
    // 1. Stylized flowing horizontal wave bands
    drawTransformedPattern(
      rctx,
      waterPatterns.silkBodyCanvas,
      minX, minY, viewW, viewH,
      timeSec * 16, timeSec * 5,
      -0.08, 0.98, 0.86,
      isDark ? 0.44 : 0.48,
      'source-over'
    );

    // 2. Clean drifting pastel sky-aqua ribbon highlights
    drawTransformedPattern(
      rctx,
      waterPatterns.silkSheenCanvas,
      minX, minY, viewW, viewH,
      timeSec * 18, timeSec * 6,
      -0.08, 0.98, 0.86,
      isDark ? 0.20 : 0.26,
      'source-over'
    );
    if (!isMobileTerrainMode) {
      drawTransformedPattern(
        rctx,
        waterPatterns.silkSheenCanvas,
        minX, minY, viewW, viewH,
        -timeSec * 8, timeSec * 8,
        0.07, 0.78, 0.70,
        isDark ? 0.08 : 0.11,
        'source-over'
      );
    }
  }

  // 3. Soft drifting surface wave pools (desktop only; pattern sheen covers mobile cleanly)
  if (!isMobileTerrainMode) {
    rctx.fillStyle = palette.waterShimmer;
    for (let e = 0; e < entries.length; e++) {
      const shimmers = entries[e].riverData?.shimmers;
      if (!shimmers || shimmers.length === 0) continue;
      for (let i = 0; i < shimmers.length; i++) {
        const sh = shimmers[i];
        if (sh.wx < cMinX || sh.wx > cMaxX || sh.wy < cMinY || sh.wy > cMaxY) continue;
        const rawT = (timeSec * sh.speed + sh.phase) % 1;
        const t = rawT < 0 ? rawT + 1 : rawT;
        const fade = Math.sin(t * Math.PI);
        if (fade <= 0.04) continue;
        const offset = (t - 0.5) * sh.travel;
        const px = sh.wx + sh.cosA * offset;
        const py = sh.wy + sh.sinA * offset;
        const pulse = 0.86 + 0.14 * Math.sin(timeSec * 1.8 + sh.phase * twoPi);
        rctx.globalAlpha = fade * 0.38;
        rctx.beginPath();
        rctx.ellipse(px, py, sh.rx * pulse, sh.ry * pulse, sh.angle, 0, twoPi);
        rctx.fill();
      }
    }
  }

  // 4. Gentle lapping shoreline foam arcs
  rctx.strokeStyle = palette.bankFoam;
  rctx.lineWidth = 1.7;
  for (let e = 0; e < entries.length; e++) {
    const shores = entries[e].riverData?.shores;
    if (!shores || shores.length === 0) continue;
    for (let i = 0; i < shores.length; i++) {
      const sr = shores[i];
      if (sr.wx < cMinX || sr.wx > cMaxX || sr.wy < cMinY || sr.wy > cMaxY) continue;
      const rawT = (timeSec * sr.speed + sr.phase) % 1;
      const t = rawT < 0 ? rawT + 1 : rawT;
      const fade = Math.sin(t * Math.PI);
      if (fade <= 0.05) continue;
      const drift = (t - 0.5) * sr.travel;
      const lap = Math.sin(timeSec * 2.0 + sr.phase * twoPi) * 2.8;
      const cx = sr.wx + sr.cosA * drift - sr.sinA * lap;
      const cy = sr.wy + sr.sinA * drift + sr.cosA * lap;
      const hl = sr.len * (0.42 + 0.08 * fade);
      rctx.globalAlpha = fade;
      rctx.beginPath();
      rctx.moveTo(cx - sr.cosA * hl, cy - sr.sinA * hl);
      rctx.quadraticCurveTo(
        cx - sr.sinA * (lap * 0.65),
        cy + sr.cosA * (lap * 0.65),
        cx + sr.cosA * hl,
        cy + sr.sinA * hl
      );
      rctx.stroke();
    }
  }

  const skipHeavyWaterDetails = isMobileTerrainMode && mobileTerrainQualityTier >= 1;

  // 5. Soft flow-aligned current ribbons gently conveying downstream velocity
  if (!skipHeavyWaterDetails) {
    const startPass = isMobileTerrainMode ? 1 : 0; // On mobile, render bright highlight ribbons only
    for (let pass = startPass; pass < 2; pass++) {
      const wantHighlight = pass === 1;
      rctx.strokeStyle = wantHighlight ? palette.rippleHighlight : palette.rippleShadow;
      for (let e = 0; e < entries.length; e++) {
        const streams = entries[e].riverData?.streams;
        if (!streams || streams.length === 0) continue;
        for (let i = 0; i < streams.length; i++) {
          const st = streams[i];
          if (st.isHighlight !== wantHighlight) continue;
          if (st.wx < cMinX || st.wx > cMaxX || st.wy < cMinY || st.wy > cMaxY) continue;

          const rawT = (timeSec * st.speed + st.phase) % 1;
          const t = rawT < 0 ? rawT + 1 : rawT;
          const fade = Math.sin(t * Math.PI);
          if (fade <= 0.04) continue;

          const travelOffset = (t - 0.5) * st.travel;
          const sway = Math.sin(timeSec * 2.1 + st.phase * twoPi) * 1.6;
          const cx = st.wx + st.cosA * travelOffset - st.sinA * sway;
          const cy = st.wy + st.sinA * travelOffset + st.cosA * sway;
          const hl = st.len * (0.42 + 0.08 * fade);
          const curve = st.curveAmp * (0.65 + 0.35 * Math.cos(timeSec * 2.7 + st.phase * twoPi));

          rctx.globalAlpha = fade * 0.62;
          rctx.lineWidth = st.lineWidth;
          rctx.beginPath();
          rctx.moveTo(cx - st.cosA * hl, cy - st.sinA * hl);
          rctx.quadraticCurveTo(
            cx - st.sinA * curve,
            cy + st.cosA * curve,
            cx + st.cosA * hl,
            cy + st.sinA * hl
          );
          rctx.stroke();
        }
      }
    }
  }

  // 6. Balanced sunlit / moonlit water light glares & specular sparkles
  const glareSprites = skipHeavyWaterDetails ? null : getRiverGlareSprites(themeName);
  if (glareSprites) {
    rctx.globalCompositeOperation = 'lighter';
    const glareScale = isDark ? 0.78 : 1.0;
    const { causticCanvas, barCanvas, starCanvas } = glareSprites;
    const glareStep = (isMobileTerrainMode && mobileTerrainQualityTier >= 1) ? 2 : 1;
    for (let e = 0; e < entries.length; e++) {
      const glares = entries[e].riverData?.glares;
      if (!glares || glares.length === 0) continue;
      for (let i = 0; i < glares.length; i += glareStep) {
        const g = glares[i];
        if (g.wx < cMinX || g.wx > cMaxX || g.wy < cMinY || g.wy > cMaxY) continue;

        const rawT = (timeSec * g.speed + g.phase) % 1;
        const t = rawT < 0 ? rawT + 1 : rawT;
        const fade = Math.sin(t * Math.PI);
        if (fade <= 0.04) continue;

        const offset = (t - 0.5) * g.travel;
        const sway = Math.sin(timeSec * g.rippleSpeed + g.phase * twoPi) * 2.2;
        const px = g.wx + g.cosA * offset - g.sinA * sway;
        const py = g.wy + g.sinA * offset + g.cosA * sway;

        const glintWave = 0.5 + 0.5 * Math.sin(timeSec * g.sparkleSpeed + g.phase * twoPi);
        const sparkle = glintWave * glintWave * glintWave;
        const breathe = 0.72 + 0.28 * Math.sin(timeSec * g.rippleSpeed + g.phase * twoPi);

        if (!isMobileTerrainMode && g.isCaustic) {
          const cw = g.causticW * (0.90 + 0.14 * breathe);
          const ch = g.causticH * (0.90 + 0.14 * breathe);
          rctx.save();
          rctx.translate(px, py);
          rctx.rotate(g.glareAngle);
          rctx.globalAlpha = fade * (0.16 + 0.12 * glintWave) * glareScale;
          rctx.drawImage(causticCanvas, -cw, -ch, cw * 2, ch * 2);
          rctx.restore();
        }

        const bw = g.barW * (0.82 + 0.26 * glintWave);
        const bh = g.barH * (0.85 + 0.22 * sparkle);
        rctx.save();
        rctx.translate(px, py);
        rctx.rotate(g.glareAngle + Math.sin(timeSec * 1.3 + g.phase * twoPi) * 0.05);
        rctx.globalAlpha = fade * (0.28 + 0.34 * glintWave) * glareScale;
        rctx.drawImage(barCanvas, -bw, -bh, bw * 2, bh * 2);
        rctx.restore();

        if (g.hasStar && sparkle > 0.20) {
          const ss = g.starSize * (0.68 + 0.58 * sparkle);
          rctx.save();
          rctx.translate(px, py);
          rctx.rotate(g.glareAngle * 0.25 + sparkle * 0.15);
          rctx.globalAlpha = fade * sparkle * 0.70 * glareScale;
          rctx.drawImage(starCanvas, -ss, -ss, ss * 2, ss * 2);
          rctx.restore();
        }
      }
    }
  }

  // 7. Seamlessly mask the entire river surface texture in a single destination-in pass
  rctx.setTransform(1, 0, 0, 1, 0, 0);
  rctx.globalCompositeOperation = 'destination-in';
  rctx.globalAlpha = 1;
  rctx.drawImage(riverMaskOverlayCanvas, 0, 0, rw, rh);
  rctx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(riverOverlayCanvas, minX, minY, viewW, viewH);
  ctx.restore();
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

function getOrCreateChunkEntry(cx, cy, themeName, activeDrawFrame = terrainDrawFrame) {
  const cache = getThemeChunkCache(themeName);
  const key = `${cx},${cy}`;
  let entry = cache.get(key);
  if (entry && entry.seed === activeTerrainSeed) {
    entry.lastUsed = ++frameUseCounter;
    entry.lastDrawFrame = activeDrawFrame;
    return entry;
  }
  if (entry) {
    cache.delete(key);
    if (entry.canvas && entry.lastDrawFrame !== activeDrawFrame && chunkCanvasPool.length < MAX_CACHED_CHUNKS) {
      chunkCanvasPool.push(entry.canvas);
    }
  }

  // Evict least-recently-used chunk that was NOT drawn during this frame to prevent
  // mid-frame canvas backing-store overwrites (tile glitching/artifacting).
  const maxChunks = isMobileTerrainMode ? MAX_CACHED_CHUNKS_MOBILE : MAX_CACHED_CHUNKS;
  if (cache.size >= maxChunks) {
    let oldestKey = null;
    let oldestUse = Infinity;
    for (const [k, v] of cache.entries()) {
      if (v.lastDrawFrame === activeDrawFrame) continue;
      if (v.lastUsed < oldestUse) {
        oldestUse = v.lastUsed;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) {
      const evicted = cache.get(oldestKey);
      cache.delete(oldestKey);
      if (evicted?.canvas && chunkCanvasPool.length < maxChunks) {
        chunkCanvasPool.push(evicted.canvas);
      }
    }
  }

  const built = buildTerrainChunk(cx, cy, themeName, activeTerrainSeed);
  entry = {
    seed: activeTerrainSeed,
    wx: cx * CHUNK_SIZE,
    wy: cy * CHUNK_SIZE,
    canvas: built.canvas,
    riverData: built.riverData,
    riverMaskCanvas: built.riverMaskCanvas,
    riverMaskRes: built.riverMaskRes,
    flowerBloomCanvas: built.flowerBloomCanvas,
    lastUsed: ++frameUseCounter,
    lastDrawFrame: activeDrawFrame
  };
  cache.set(key, entry);
  return entry;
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
 * @param {number} [timeSec]
 */
export function drawWorldTerrain(ctx, themeName, minX, minY, maxX, maxY, timeSec) {
  if (!ctx || typeof document === 'undefined') return;
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) return;

  const palette = TERRAIN_PALETTES[themeName === 'dark' ? 'dark' : 'light'];
  const cx0 = Math.floor(minX / CHUNK_SIZE);
  const cx1 = Math.floor(maxX / CHUNK_SIZE);
  const cy0 = Math.floor(minY / CHUNK_SIZE);
  const cy1 = Math.floor(maxY / CHUNK_SIZE);

  const maxVisibleChunks = isMobileTerrainMode ? MAX_CACHED_CHUNKS_MOBILE : MAX_CACHED_CHUNKS;
  const visibleChunkCount = (cx1 - cx0 + 1) * (cy1 - cy0 + 1);
  // Guard against extreme zoom-out iterating more chunks than the cache can hold
  if (visibleChunkCount > maxVisibleChunks) {
    ctx.fillStyle = `rgb(${palette.base[0]}, ${palette.base[1]}, ${palette.base[2]})`;
    ctx.fillRect(minX, minY, w, h);
    return;
  }

  const activeDrawFrame = ++terrainDrawFrame;
  const visibleEntries = [];
  let hasAnimatedRiver = false;
  const cache = getThemeChunkCache(themeName);
  const maxNewChunksThisFrame = isMobileTerrainMode
    ? (cache.size < 9 ? 9 : MAX_NEW_CHUNKS_PER_FRAME_MOBILE)
    : (cache.size < 16 ? 16 : MAX_NEW_CHUNKS_PER_FRAME_DESKTOP);
  let newChunksBuilt = 0;
  const fallbackFill = `rgb(${palette.base[0]}, ${palette.base[1]}, ${palette.base[2]})`;
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const worldToPx = m ? Math.hypot(m.a, m.b) : 0.85;
  const seamOverlap = Math.max(0.75, Math.min(2.5, 1.0 / Math.max(0.25, worldToPx)));
  const drawSize = CHUNK_SIZE + seamOverlap;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  for (let cy = cy0; cy <= cy1; cy++) {
    const wy = cy * CHUNK_SIZE;
    for (let cx = cx0; cx <= cx1; cx++) {
      const wx = cx * CHUNK_SIZE;
      const key = `${cx},${cy}`;
      let entry = cache.get(key);
      if (entry && entry.seed === activeTerrainSeed) {
        entry.lastUsed = ++frameUseCounter;
        entry.lastDrawFrame = activeDrawFrame;
      } else if (newChunksBuilt < maxNewChunksThisFrame) {
        entry = getOrCreateChunkEntry(cx, cy, themeName, activeDrawFrame);
        newChunksBuilt++;
      } else {
        // Defer edge chunk generation to the next frame to prevent pan/zoom hitches
        ctx.fillStyle = fallbackFill;
        ctx.fillRect(wx, wy, drawSize, drawSize);
        continue;
      }
      // Zoom-aware overlap prevents subpixel hairline gaps under fractional DPR/zoom
      ctx.drawImage(entry.canvas, wx, wy, drawSize, drawSize);
      if (entry.riverMaskCanvas || entry.riverData) {
        visibleEntries.push(entry);
        hasAnimatedRiver = true;
      }
    }
  }

  if (hasAnimatedRiver) {
    const t = Number.isFinite(timeSec)
      ? timeSec
      : ((typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001);
    drawAnimatedRiverOverlay(ctx, visibleEntries, palette, minX, minY, maxX, maxY, t, themeName);
  }
  ctx.restore();
}

export function drawWorldFlowerBloom(ctx, themeName, minX, minY, maxX, maxY) {
  if (!ctx || typeof document === 'undefined') return;
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) return;

  const cx0 = Math.floor(minX / CHUNK_SIZE);
  const cx1 = Math.floor(maxX / CHUNK_SIZE);
  const cy0 = Math.floor(minY / CHUNK_SIZE);
  const cy1 = Math.floor(maxY / CHUNK_SIZE);
  if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > 64) return;

  const cache = getThemeChunkCache(themeName);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  for (let cy = cy0; cy <= cy1; cy++) {
    const wy = cy * CHUNK_SIZE;
    for (let cx = cx0; cx <= cx1; cx++) {
      const entry = cache.get(`${cx},${cy}`);
      if (!entry || !entry.flowerBloomCanvas) continue;
      ctx.drawImage(entry.flowerBloomCanvas, cx * CHUNK_SIZE, wy, CHUNK_SIZE + 0.5, CHUNK_SIZE + 0.5);
    }
  }
  ctx.restore();
}

export function drawWorldCloudShadows(ctx, themeName, minX, minY, maxX, maxY, timeSec, overcast = 0) {
  if (!ctx || typeof document === 'undefined') return;
  if (isMobileTerrainMode && mobileTerrainQualityTier >= 1) return;
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) return;

  const cloudMaps = getCloudShadowMaps(themeName);
  if (!cloudMaps) return;

  const isDark = themeName === 'dark';
  const oc = Math.max(0, Math.min(1, Number(overcast) || 0));
  const t = Number.isFinite(timeSec)
    ? timeSec
    : ((typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001);
  const driftMult = 1 + oc * 0.35;

  const primaryAlpha = isMobileTerrainMode
    ? (isDark ? 0.20 + oc * 0.16 : 0.17 + oc * 0.18)
    : (isDark ? 0.18 + oc * 0.18 : 0.15 + oc * 0.19);
  const secondaryAlpha = isDark ? 0.09 + oc * 0.15 : 0.07 + oc * 0.15;

  ctx.save();
  ctx.imageSmoothingEnabled = true;

  // Primary cumulus cloud shadow layer drifting across the battlefield (heavier as weather worsens)
  drawTransformedPattern(
    ctx,
    cloudMaps.primaryCanvas,
    minX, minY, w, h,
    t * 17 * driftMult, t * 9.5 * driftMult,
    -0.16, 5.2, 5.2,
    primaryAlpha,
    'source-over'
  );

  // Secondary high-altitude cloud shadow layer moving at a slightly different speed & angle (desktop only)
  if (!isMobileTerrainMode) {
    drawTransformedPattern(
      ctx,
      cloudMaps.secondaryCanvas,
      minX, minY, w, h,
      t * 10.5 * driftMult + 380, t * 6.0 * driftMult - 240,
      0.20, 7.0, 7.0,
      secondaryAlpha,
      'source-over'
    );
  }

  ctx.restore();
}

// =============================================================================
// Perlin / Domain-Warped fBm Rain Puddles (Chunk-Cached & Throttled)
// =============================================================================

const RAIN_PUDDLE_CHUNK_RES_DESKTOP = 96;
const RAIN_PUDDLE_CHUNK_RES_MOBILE = 64;
const RAIN_PUDDLE_MAX_STEPS = 120;
const MAX_CACHED_PUDDLE_CHUNKS = 72;
const MAX_CACHED_PUDDLE_CHUNKS_MOBILE = 40;
const MAX_NEW_PUDDLE_CHUNKS_PER_FRAME = 1;
const MAX_PUDDLE_UPDATES_PER_FRAME = 2;
const rainPuddleChunkCache = new Map();
let rainPuddleFrameUseCounter = 0;
let rainPuddleDrawFrame = 0;

const PUDDLE_PALETTES = {
  light: {
    dampRgb: [32, 42, 50],
    dampMaxAlpha: 0.20,
    waterRgb: [72, 134, 174],
    waterMaxAlpha: 0.40,
    sheenRgb: [220, 238, 250],
    sheenMaxAlpha: 0.24,
    rimRgb: [216, 234, 246],
    rimMaxAlpha: 0.24
  },
  dark: {
    dampRgb: [6, 10, 16],
    dampMaxAlpha: 0.28,
    waterRgb: [28, 68, 98],
    waterMaxAlpha: 0.48,
    sheenRgb: [158, 202, 234],
    sheenMaxAlpha: 0.22,
    rimRgb: [142, 188, 222],
    rimMaxAlpha: 0.22
  }
};

function grad2D(ix, iy, dx, dy, seed) {
  const angle = hash2D(ix, iy, seed) * Math.PI * 2;
  return Math.cos(angle) * dx + Math.sin(angle) * dy;
}

function perlinNoise2D(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fade(fx);
  const v = fade(fy);

  const n00 = grad2D(x0, y0, fx, fy, seed);
  const n10 = grad2D(x0 + 1, y0, fx - 1, fy, seed);
  const n01 = grad2D(x0, y0 + 1, fx, fy - 1, seed);
  const n11 = grad2D(x0 + 1, y0 + 1, fx - 1, fy - 1, seed);

  return 0.5 + 0.5 * lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

function computeRiverDryMask(river) {
  // Wide soft fade before the sandbank begins so puddles never cut off sharply at the river.
  return 1 - smoothstep(0.0, 0.62, Math.max(river.water * 1.4, river.bank));
}

function sampleRainPuddleHollow(wx, wy, s) {
  const ps0 = (s ^ 0x517cc1b7) | 0;
  const ps1 = (s ^ 0x2d5a9e33) | 0;
  const ps2 = (s ^ 0x7a14f6c9) | 0;
  const ps3 = (s ^ 0x3b8e2105) | 0;
  const ps4 = (s ^ 0x6c91d4a7) | 0;

  // Domain warp curves puddle basins organically with zero grid bias.
  const warpX = (perlinNoise2D(wx * 0.0022, wy * 0.0022, ps0) - 0.5) * 160;
  const warpY = (perlinNoise2D(wx * 0.0022 + 17.3, wy * 0.0022 - 29.1, ps1) - 0.5) * 160;
  const qx = wx + warpX;
  const qy = wy + warpY;

  const macro = perlinNoise2D(qx * 0.0020, qy * 0.0020, ps2);
  const mid = perlinNoise2D(qx * 0.0046, qy * 0.0046, ps3);
  const edge = perlinNoise2D(qx * 0.0098, qy * 0.0098, ps4);
  const fbm = macro * 0.56 + mid * 0.30 + edge * 0.14;

  // Focus puddles into organic hollows (~35-42% max dry-ground coverage when fully soaked).
  return clamp01((fbm - 0.490) / 0.145);
}

/**
 * Evaluates a continuous domain-warped Perlin fBm rain puddle elevation field in [0, 1].
 * Higher values correspond to low-lying ground hollows that flood first as rain builds up.
 * Smoothly feathers to 0 approaching rivers and river banks.
 */
export function sampleRainPuddleField(wx, wy, seed = activeTerrainSeed) {
  const s = resolveTerrainSeed(seed);
  const river = sampleRiverField(wx, wy, s);
  const dryMask = computeRiverDryMask(river);
  if (dryMask <= 0.001) return 0;
  return sampleRainPuddleHollow(wx, wy, s) * dryMask;
}

/**
 * Returns local standing rainwater depth in [0, 1] at world position (wx, wy)
 * for the given accumulated rain wetness in [0, 1].
 */
export function getRainPuddleWaterDepth(wx, wy, wetness, seed = activeTerrainSeed) {
  const w = clamp01(Number(wetness) || 0);
  if (w <= 0.002) return 0;
  const s = resolveTerrainSeed(seed);
  const dryMask = computeRiverDryMask(sampleRiverField(wx, wy, s));
  if (dryMask <= 0.004) return 0;
  const fieldVal = sampleRainPuddleHollow(wx, wy, s);
  if (fieldVal <= 0.002) return 0;
  const threshold = 1.02 - w * 0.72;
  return smoothstep(threshold - 0.02, threshold + 0.24, fieldVal) * dryMask;
}

const _cachedSurfaceOut = { riverWater: 0, riverFlowAngle: 0, puddleWater: 0 };

/**
 * O(1) lookup of river and puddle water depth from already-cached rain puddle chunks.
 * Falls back cleanly to river sampling only if a chunk has not been generated yet.
 */
export function sampleCachedRainSurface(wx, wy, wetness, themeName = 'light', seed = activeTerrainSeed, out = _cachedSurfaceOut) {
  const s = resolveTerrainSeed(seed);
  const cx = Math.floor(wx / CHUNK_SIZE);
  const cy = Math.floor(wy / CHUNK_SIZE);
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  const entry = rainPuddleChunkCache.get(`${safeTheme}:${cx},${cy}`);
  if (entry && entry.seed === s) {
    const res = entry.res;
    const lx = Math.max(0, Math.min(res - 1, Math.floor(((wx - entry.wx) / CHUNK_SIZE) * res)));
    const ly = Math.max(0, Math.min(res - 1, Math.floor(((wy - entry.wy) / CHUNK_SIZE) * res)));
    const idx = ly * res + lx;
    out.riverWater = entry.riverWater[idx] * (1 / 255);
    out.riverFlowAngle = (entry.riverFlow[idx] * (1 / 255)) * Math.PI * 2 - Math.PI;
    if (wetness > 0.002 && out.riverWater <= 0.14) {
      const dm = entry.dryMask[idx] * (1 / 255);
      const f = entry.field[idx] * (1 / 255);
      if (dm > 0.02 && f > 0.004) {
        const threshold = 1.02 - wetness * 0.72;
        out.puddleWater = smoothstep(threshold - 0.02, threshold + 0.24, f) * dm;
      } else {
        out.puddleWater = 0;
      }
    } else {
      out.puddleWater = 0;
    }
    return out;
  }

  // Fallback for uncached edge chunks: check river directly, skip expensive Perlin eval.
  const river = sampleRiverField(wx, wy, s);
  out.riverWater = river.water;
  out.riverFlowAngle = river.flowAngle;
  out.puddleWater = 0;
  return out;
}

function getOrCreateRainPuddleChunk(cx, cy, themeName, seed, activeDrawFrame = rainPuddleDrawFrame) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  const key = `${safeTheme}:${cx},${cy}`;
  let entry = rainPuddleChunkCache.get(key);
  if (entry && entry.seed === seed) {
    entry.lastUsed = ++rainPuddleFrameUseCounter;
    entry.lastDrawFrame = activeDrawFrame;
    return entry;
  }

  const maxChunks = isMobileTerrainMode ? MAX_CACHED_PUDDLE_CHUNKS_MOBILE : MAX_CACHED_PUDDLE_CHUNKS;
  if (rainPuddleChunkCache.size >= maxChunks) {
    let oldestKey = null;
    let oldestUse = Infinity;
    for (const [k, v] of rainPuddleChunkCache.entries()) {
      if (v.lastDrawFrame === activeDrawFrame) continue;
      if (v.lastUsed < oldestUse) {
        oldestUse = v.lastUsed;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) rainPuddleChunkCache.delete(oldestKey);
  }

  const res = isMobileTerrainMode ? RAIN_PUDDLE_CHUNK_RES_MOBILE : RAIN_PUDDLE_CHUNK_RES_DESKTOP;
  const count = res * res;
  const field = new Uint8Array(count);
  const dryMask = new Uint8Array(count);
  const riverWater = new Uint8Array(count);
  const riverFlow = new Uint8Array(count);
  const wx0 = cx * CHUNK_SIZE;
  const wy0 = cy * CHUNK_SIZE;
  const step = CHUNK_SIZE / res;

  for (let py = 0; py < res; py++) {
    const wy = wy0 + (py + 0.5) * step;
    const row = py * res;
    for (let px = 0; px < res; px++) {
      const wx = wx0 + (px + 0.5) * step;
      const idx = row + px;
      const river = sampleRiverField(wx, wy, seed);
      const dm = computeRiverDryMask(river);
      riverWater[idx] = (river.water * 255 + 0.5) | 0;
      riverFlow[idx] = (clamp01((river.flowAngle + Math.PI) / (Math.PI * 2)) * 255 + 0.5) | 0;
      dryMask[idx] = (dm * 255 + 0.5) | 0;
      field[idx] = dm > 0.002 ? (sampleRainPuddleHollow(wx, wy, seed) * 255 + 0.5) | 0 : 0;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = res;
  canvas.height = res;
  const cCtx = canvas.getContext('2d');
  const imgData = cCtx.createImageData(res, res);

  entry = {
    seed,
    theme: safeTheme,
    res,
    wx: wx0,
    wy: wy0,
    field,
    dryMask,
    riverWater,
    riverFlow,
    canvas,
    cCtx,
    imgData,
    renderedStep: -1,
    lastUsed: ++rainPuddleFrameUseCounter,
    lastDrawFrame: activeDrawFrame
  };
  rainPuddleChunkCache.set(key, entry);
  return entry;
}

function updateRainPuddleChunkPixels(entry, wetnessStep, maxSteps) {
  if (entry.renderedStep === wetnessStep) return;
  entry.renderedStep = wetnessStep;

  const w = wetnessStep / maxSteps;
  const threshold = 1.02 - w * 0.72;
  const palette = PUDDLE_PALETTES[entry.theme];
  const { dampRgb, dampMaxAlpha, waterRgb, waterMaxAlpha, sheenRgb, sheenMaxAlpha, rimRgb, rimMaxAlpha } = palette;
  const data = entry.imgData.data;
  const field = entry.field;
  const dryMask = entry.dryMask;
  const len = field.length;

  for (let i = 0; i < len; i++) {
    const p = i * 4;
    const dm = dryMask[i] * (1 / 255);
    const f = field[i] * (1 / 255);
    if (dm <= 0.004 || f <= 0.004) {
      data[p] = 0;
      data[p + 1] = 0;
      data[p + 2] = 0;
      data[p + 3] = 0;
      continue;
    }

    const damp = smoothstep(threshold - 0.18, threshold + 0.08, f);
    if (damp <= 0.004) {
      data[p] = 0;
      data[p + 1] = 0;
      data[p + 2] = 0;
      data[p + 3] = 0;
      continue;
    }

    const water = smoothstep(threshold - 0.02, threshold + 0.24, f);
    const sheen = smoothstep(threshold + 0.10, threshold + 0.36, f);
    const rim = water > 0.02 && water < 0.72
      ? smoothstep(0.02, 0.28, water) * (1 - smoothstep(0.32, 0.72, water))
      : 0;

    let r = dampRgb[0];
    let g = dampRgb[1];
    let b = dampRgb[2];
    let a = damp * dampMaxAlpha;

    if (water > 0.004) {
      const wa = water * waterMaxAlpha;
      const outA = wa + a * (1 - wa);
      if (outA > 0.001) {
        r = (waterRgb[0] * wa + r * a * (1 - wa)) / outA;
        g = (waterRgb[1] * wa + g * a * (1 - wa)) / outA;
        b = (waterRgb[2] * wa + b * a * (1 - wa)) / outA;
        a = outA;
      }
    }

    if (rim > 0.004) {
      const ra = rim * rimMaxAlpha * 0.72;
      const outA = ra + a * (1 - ra);
      if (outA > 0.001) {
        r = (rimRgb[0] * ra + r * a * (1 - ra)) / outA;
        g = (rimRgb[1] * ra + g * a * (1 - ra)) / outA;
        b = (rimRgb[2] * ra + b * a * (1 - ra)) / outA;
        a = outA;
      }
    }

    if (sheen > 0.004) {
      const sa = sheen * sheenMaxAlpha;
      const outA = sa + a * (1 - sa);
      if (outA > 0.001) {
        r = (sheenRgb[0] * sa + r * a * (1 - sa)) / outA;
        g = (sheenRgb[1] * sa + g * a * (1 - sa)) / outA;
        b = (sheenRgb[2] * sa + b * a * (1 - sa)) / outA;
        a = outA;
      }
    }

    // Feather final alpha softly toward the riverbank so puddles never clip sharply.
    data[p] = (r + 0.5) | 0;
    data[p + 1] = (g + 0.5) | 0;
    data[p + 2] = (b + 0.5) | 0;
    data[p + 3] = (a * dm * 255 + 0.5) | 0;
  }

  entry.cCtx.putImageData(entry.imgData, 0, 0);
}

/**
 * Draws cached chunk-based Perlin fBm rain puddles across the visible camera bounds.
 * Puddles smoothly spread out from low-lying hollows as wetness grows from 0 to 1.
 */
export function drawWorldRainPuddlesNoiseLayer(ctx, themeName, minX, minY, maxX, maxY, wetness, seed = activeTerrainSeed, thunderFlash = 0) {
  if (!ctx || typeof document === 'undefined') return;
  const w = clamp01(Number(wetness) || 0);
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  const s = resolveTerrainSeed(seed);
  const maxSteps = RAIN_PUDDLE_MAX_STEPS;
  const wetnessStep = w > 0.002 ? Math.max(1, Math.min(maxSteps, Math.round(w * maxSteps))) : 0;
  const cx0 = Math.floor(minX / CHUNK_SIZE);
  const cx1 = Math.floor(maxX / CHUNK_SIZE);
  const cy0 = Math.floor(minY / CHUNK_SIZE);
  const cy1 = Math.floor(maxY / CHUNK_SIZE);
  const maxVisiblePuddleChunks = isMobileTerrainMode ? MAX_CACHED_PUDDLE_CHUNKS_MOBILE : MAX_CACHED_PUDDLE_CHUNKS;
  if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > maxVisiblePuddleChunks) return;

  const activeDrawFrame = ++rainPuddleDrawFrame;
  let newChunksBuilt = 0;
  let updatesDone = 0;
  const canDrawPuddles = w > 0.002;
  const smoothFadeIn = smoothstep(0.0, 0.22, w);
  const drawFlash = canDrawPuddles && thunderFlash > 0.02 && !isMobileTerrainMode;
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const worldToPx = m ? Math.hypot(m.a, m.b) : 0.85;
  const drawSize = CHUNK_SIZE + Math.max(0.75, Math.min(2.5, 1.0 / Math.max(0.25, worldToPx)));

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  if (canDrawPuddles) ctx.globalAlpha = smoothFadeIn;

  for (let cy = cy0; cy <= cy1; cy++) {
    for (let cx = cx0; cx <= cx1; cx++) {
      const key = `${safeTheme}:${cx},${cy}`;
      let entry = rainPuddleChunkCache.get(key);
      if (entry && entry.seed === s) {
        entry.lastUsed = ++rainPuddleFrameUseCounter;
        entry.lastDrawFrame = activeDrawFrame;
      } else if (newChunksBuilt < MAX_NEW_PUDDLE_CHUNKS_PER_FRAME) {
        entry = getOrCreateRainPuddleChunk(cx, cy, safeTheme, s, activeDrawFrame);
        newChunksBuilt++;
      } else {
        continue;
      }

      if (!canDrawPuddles) continue;
      if (entry.renderedStep !== wetnessStep && updatesDone < MAX_PUDDLE_UPDATES_PER_FRAME) {
        updateRainPuddleChunkPixels(entry, wetnessStep, maxSteps);
        updatesDone++;
      }
      if (entry.renderedStep > 0) {
        ctx.drawImage(entry.canvas, entry.wx, entry.wy, drawSize, drawSize);
      }
    }
  }

  if (drawFlash) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.24, thunderFlash * 0.20) * smoothFadeIn;
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const entry = rainPuddleChunkCache.get(`${safeTheme}:${cx},${cy}`);
        if (entry && entry.seed === s && entry.renderedStep > 0) {
          ctx.drawImage(entry.canvas, entry.wx, entry.wy, drawSize, drawSize);
        }
      }
    }
  }

  ctx.restore();
}
