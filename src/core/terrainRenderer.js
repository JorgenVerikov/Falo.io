/**
 * Procedural seamless grass & dirt terrain tile + macro landmark stamp cache.
 * Pre-bakes a toroidally seamless 960x960 base tile and 6 organic macro stamps
 * once per theme ('light' / 'dark') so runtime rendering costs only one
 * pattern fill plus a few culled drawImage calls per frame.
 */

const TILE_SIZE = 960; // Exact multiple of ARENA.gridSize (30 * 32)
const NOISE_RES = 240; // Downsampled contour grid (upscaled smoothly to TILE_SIZE)
const MACRO_CELL = 720;

const TERRAIN_PALETTES = {
  light: {
    base: [138, 169, 104],       // #8aa968 muted sage meadow
    lushGrass: [122, 154, 88],   // #7a9a58 deeper grass cluster
    sunGrass: [152, 182, 115],   // #98b673 sunlit meadow highlight
    soilRim: [166, 146, 109],    // #a6926d grass-to-dirt transition rim
    dirt: [194, 173, 134],       // #c2ad86 compacted warm earth
    lightDirt: [206, 187, 149],  // #cebb95 dry sandy trail center
    lushHex: '#7a9a58',
    sunHex: '#98b673',
    soilRimHex: '#a6926d',
    dirtHex: '#c2ad86',
    lightDirtHex: '#cebb95',
    tuftDark: 'rgba(84, 112, 54, 0.48)',
    tuftLight: 'rgba(182, 212, 140, 0.50)',
    pebbleDark: 'rgba(126, 104, 72, 0.44)',
    pebbleLight: 'rgba(222, 206, 174, 0.48)'
  },
  dark: {
    base: [35, 48, 36],          // #233024 dusk moss
    lushGrass: [27, 39, 28],     // #1b271c deep dusk grass
    sunGrass: [43, 58, 44],      // #2b3a2c twilight grass highlight
    soilRim: [45, 40, 33],       // #2d2821 dark soil edge
    dirt: [55, 48, 39],          // #373027 dark loam
    lightDirt: [65, 57, 46],     // #41392e worn earth center
    lushHex: '#1b271c',
    sunHex: '#2b3a2c',
    soilRimHex: '#2d2821',
    dirtHex: '#373027',
    lightDirtHex: '#41392e',
    tuftDark: 'rgba(14, 21, 15, 0.56)',
    tuftLight: 'rgba(78, 106, 74, 0.36)',
    pebbleDark: 'rgba(24, 19, 15, 0.58)',
    pebbleLight: 'rgba(90, 79, 64, 0.40)'
  }
};

const themeCache = new Map();

function hash2D(ix, iy, seed = 0) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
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

function wrapMod(n, m) {
  const r = n % m;
  return r < 0 ? r + m : r;
}

function periodicValueNoise(u, v, period, seed) {
  const fx = u * period;
  const fy = v * period;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fade(fx - x0);
  const ty = fade(fy - y0);

  const ix0 = wrapMod(x0, period);
  const iy0 = wrapMod(y0, period);
  const ix1 = wrapMod(x0 + 1, period);
  const iy1 = wrapMod(y0 + 1, period);

  const n00 = hash2D(ix0, iy0, seed);
  const n10 = hash2D(ix1, iy0, seed);
  const n01 = hash2D(ix0, iy1, seed);
  const n11 = hash2D(ix1, iy1, seed);

  return lerp(lerp(n00, n10, tx), lerp(n01, n11, tx), ty);
}

function sampleTerrainValue(u, v) {
  const n1 = periodicValueNoise(u, v, 4, 101);
  const n2 = periodicValueNoise(u, v, 8, 313);
  const n3 = periodicValueNoise(u, v, 16, 727);
  const raw = n1 * 0.56 + n2 * 0.29 + n3 * 0.15;
  // Stretch mid-range contrast so grass (~68%) and dirt (~32%) form distinct patches
  return clamp01(0.5 + (raw - 0.49) * 2.25);
}

function mixRgb(cA, cB, t) {
  return [
    Math.round(lerp(cA[0], cB[0], t)),
    Math.round(lerp(cA[1], cB[1], t)),
    Math.round(lerp(cA[2], cB[2], t))
  ];
}

function drawGrassTuft(ctx, x, y, scale, seedVal, palette) {
  const h = 6.5 * scale;
  const lean = (seedVal - 0.5) * 3.5;

  ctx.lineCap = 'round';
  ctx.lineWidth = 1.65;

  ctx.strokeStyle = palette.tuftDark;
  ctx.beginPath();
  ctx.moveTo(x - 2.6 * scale, y + 1);
  ctx.quadraticCurveTo(x - 3.6 * scale, y - h * 0.55, x - 4.8 * scale + lean, y - h * 0.82);
  ctx.moveTo(x + 0.4 * scale, y + 1);
  ctx.quadraticCurveTo(x + 0.8 * scale, y - h * 0.65, x + 0.3 * scale + lean, y - h);
  ctx.moveTo(x + 2.8 * scale, y + 1);
  ctx.quadraticCurveTo(x + 3.8 * scale, y - h * 0.5, x + 4.9 * scale + lean, y - h * 0.76);
  ctx.stroke();

  ctx.strokeStyle = palette.tuftLight;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x + 0.4 * scale, y - h * 0.3);
  ctx.lineTo(x + 0.3 * scale + lean, y - h * 0.98);
  ctx.moveTo(x + 2.8 * scale, y - h * 0.25);
  ctx.lineTo(x + 4.6 * scale + lean, y - h * 0.74);
  ctx.stroke();
}

function drawDirtPebble(ctx, x, y, scale, seedVal, palette) {
  const rx = (2.1 + seedVal * 2.2) * scale;
  const ry = (1.5 + (1 - seedVal) * 1.4) * scale;
  const rot = seedVal * Math.PI;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = seedVal > 0.45 ? palette.pebbleDark : palette.pebbleLight;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  if (scale > 0.95) {
    ctx.fillStyle = palette.pebbleDark;
    ctx.beginPath();
    ctx.arc(rx * 1.55, ry * 0.85, Math.max(1.1, rx * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function buildSeamlessBaseTile(palette) {
  const noiseCanvas = document.createElement('canvas');
  noiseCanvas.width = NOISE_RES;
  noiseCanvas.height = NOISE_RES;
  const nctx = noiseCanvas.getContext('2d');
  const img = nctx.createImageData(NOISE_RES, NOISE_RES);
  const data = img.data;

  for (let py = 0; py < NOISE_RES; py++) {
    const v = py / NOISE_RES;
    for (let px = 0; px < NOISE_RES; px++) {
      const u = px / NOISE_RES;
      const val = sampleTerrainValue(u, v);

      let rgb;
      if (val < 0.17) {
        rgb = mixRgb(palette.lightDirt, palette.dirt, smoothstep(0.06, 0.17, val));
      } else if (val < 0.28) {
        rgb = mixRgb(palette.dirt, palette.soilRim, smoothstep(0.22, 0.28, val));
      } else if (val < 0.34) {
        rgb = mixRgb(palette.soilRim, palette.base, smoothstep(0.28, 0.34, val));
      } else if (val < 0.57) {
        rgb = mixRgb(palette.base, palette.sunGrass, smoothstep(0.42, 0.57, val));
      } else {
        rgb = mixRgb(palette.sunGrass, palette.lushGrass, smoothstep(0.57, 0.78, val));
      }

      const idx = (py * NOISE_RES + px) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = TILE_SIZE;
  tileCanvas.height = TILE_SIZE;
  const ctx = tileCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(noiseCanvas, 0, 0, TILE_SIZE, TILE_SIZE);

  // Scatter seamless wrapped micro grass tufts and dirt pebbles
  const wrapDraw = (x, y, fn) => {
    const margin = 22;
    const xs = [x];
    const ys = [y];
    if (x < margin) xs.push(x + TILE_SIZE);
    else if (x > TILE_SIZE - margin) xs.push(x - TILE_SIZE);
    if (y < margin) ys.push(y + TILE_SIZE);
    else if (y > TILE_SIZE - margin) ys.push(y - TILE_SIZE);

    for (let i = 0; i < xs.length; i++) {
      for (let j = 0; j < ys.length; j++) {
        fn(xs[i], ys[j]);
      }
    }
  };

  for (let i = 0; i < 240; i++) {
    const rx = hash2D(i, 11, 503);
    const ry = hash2D(i, 29, 811);
    const x = rx * TILE_SIZE;
    const y = ry * TILE_SIZE;
    const val = sampleTerrainValue(rx, ry);
    const s = hash2D(i, 47, 919);

    if (val >= 0.35) {
      const scale = 0.78 + s * 0.45;
      wrapDraw(x, y, (wx, wy) => drawGrassTuft(ctx, wx, wy, scale, s, palette));
    } else if (val <= 0.27) {
      const scale = 0.72 + s * 0.55;
      wrapDraw(x, y, (wx, wy) => drawDirtPebble(ctx, wx, wy, scale, s, palette));
    }
  }

  return tileCanvas;
}

function buildMacroStamps(palette) {
  const stamps = [];
  const size = 240;
  const cx = size * 0.5;
  const cy = size * 0.5;

  // 3 irregular dirt clearing stamps + 3 irregular grass grove stamps
  for (let sIdx = 0; sIdx < 6; sIdx++) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const isDirt = sIdx < 3;
    const lobeCount = 7;

    const drawBlob = (radScale, fillStyle, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      const pts = 24;
      for (let i = 0; i <= pts; i++) {
        const angle = (i / pts) * Math.PI * 2;
        const wob =
          Math.sin(angle * 3 + sIdx * 1.9) * 0.14 +
          Math.cos(angle * 5 - sIdx * 1.1) * 0.08 +
          Math.sin(angle * 2 + sIdx * 0.7) * 0.10;
        const r = (size * 0.30) * radScale * (1 + wob);
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    if (isDirt) {
      drawBlob(1.06, palette.soilRimHex, 0.42);
      drawBlob(0.92, palette.dirtHex, 0.85);
      drawBlob(0.60, palette.lightDirtHex, 0.78);

      for (let k = 0; k < lobeCount; k++) {
        const ang = hash2D(sIdx, k, 131) * Math.PI * 2;
        const dist = hash2D(sIdx, k, 251) * (size * 0.22);
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        drawDirtPebble(ctx, px, py, 0.85 + hash2D(sIdx, k, 373) * 0.45, hash2D(sIdx, k, 491), palette);
      }
    } else {
      drawBlob(1.02, palette.lushHex, 0.52);
      drawBlob(0.72, palette.sunHex, 0.45);

      for (let k = 0; k < lobeCount; k++) {
        const ang = hash2D(sIdx, k, 599) * Math.PI * 2;
        const dist = hash2D(sIdx, k, 647) * (size * 0.20);
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        drawGrassTuft(ctx, px, py, 0.85 + hash2D(sIdx, k, 709) * 0.4, hash2D(sIdx, k, 823), palette);
      }
    }

    stamps.push(canvas);
  }

  return stamps;
}

function getThemeTerrainAssets(ctx, themeName) {
  const safeTheme = themeName === 'dark' ? 'dark' : 'light';
  let cached = themeCache.get(safeTheme);
  if (!cached) {
    const palette = TERRAIN_PALETTES[safeTheme];
    const tileCanvas = buildSeamlessBaseTile(palette);
    const stamps = buildMacroStamps(palette);
    cached = {
      theme: safeTheme,
      palette,
      tileCanvas,
      stamps,
      pattern: null,
      patternCtx: null
    };
    themeCache.set(safeTheme, cached);
  }
  if (!cached.pattern || cached.patternCtx !== ctx) {
    cached.pattern = ctx.createPattern(cached.tileCanvas, 'repeat');
    cached.patternCtx = ctx;
  }
  return cached;
}

/**
 * Draws seamless grass-and-dirt terrain inside an already camera-transformed ctx.
 * @param {CanvasRenderingContext2D} ctx
 * @param {'light'|'dark'} themeName
 * @param {number} minX
 * @param {number} minY
 * @param {number} maxX
 * @param {number} maxY
 */
export function drawWorldTerrain(ctx, themeName, minX, minY, maxX, maxY) {
  if (!ctx || typeof document === 'undefined') return;
  const assets = getThemeTerrainAssets(ctx, themeName);
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) return;

  if (assets.pattern) {
    ctx.fillStyle = assets.pattern;
    ctx.fillRect(minX, minY, w, h);
  }

  const stampMargin = 200;
  const cx0 = Math.floor((minX - stampMargin) / MACRO_CELL);
  const cx1 = Math.floor((maxX + stampMargin) / MACRO_CELL);
  const cy0 = Math.floor((minY - stampMargin) / MACRO_CELL);
  const cy1 = Math.floor((maxY + stampMargin) / MACRO_CELL);

  // Cap stamp iteration strictly if camera is wildly zoomed out
  if ((cx1 - cx0) * (cy1 - cy0) > 140) return;

  const stamps = assets.stamps;
  for (let cy = cy0; cy <= cy1; cy++) {
    for (let cx = cx0; cx <= cx1; cx++) {
      const chance = hash2D(cx, cy, 41);
      if (chance < 0.24) continue;

      const ox = hash2D(cx, cy, 83) * (MACRO_CELL - 180) + 90;
      const oy = hash2D(cx, cy, 137) * (MACRO_CELL - 180) + 90;
      const wx = cx * MACRO_CELL + ox;
      const wy = cy * MACRO_CELL + oy;

      const scale = 0.85 + hash2D(cx, cy, 193) * 0.55;
      const halfDraw = 120 * scale;
      if (
        wx + halfDraw < minX ||
        wx - halfDraw > maxX ||
        wy + halfDraw < minY ||
        wy - halfDraw > maxY
      ) {
        continue;
      }

      const stampIdx = Math.floor(hash2D(cx, cy, 269) * stamps.length) % stamps.length;
      const stamp = stamps[stampIdx];
      const rot = hash2D(cx, cy, 331) * Math.PI * 2;
      const drawSize = 240 * scale;

      ctx.save();
      ctx.globalAlpha = 0.68;
      ctx.translate(wx, wy);
      ctx.rotate(rot);
      ctx.drawImage(stamp, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    }
  }
}

export function releaseTerrainCaches() {
  themeCache.clear();
}
