import { CONFIG } from '../core/config.js';

function tintHexStringToHex(hex, amount = 0.22) {
  if (typeof hex !== 'string' || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
    return hex;
  }
  let full = hex;
  if (hex.length === 4) {
    full = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  const t = Math.max(0, Math.min(1, amount));
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return hex;
  const nr = Math.round(r + (255 - r) * t);
  const ng = Math.round(g + (255 - g) * t);
  const nb = Math.round(b + (255 - b) * t);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

export function tintHexColor(hex, amount = 0.22) {
  if (hex && typeof hex === 'object' && hex.isGradient && Array.isArray(hex.colors)) {
    const t = Math.max(0, Math.min(1, amount));
    return {
      ...hex,
      colors: hex.colors.map(c => tintHexStringToHex(c, t)),
      stroke: typeof hex.stroke === 'string' ? tintHexStringToHex(hex.stroke, t * 0.85) : hex.stroke
    };
  }
  return tintHexStringToHex(hex, amount);
}

const EGG_LAYER_SCALES = {
  2: [1.0, 0.52],
  3: [1.0, 0.65, 0.34],
  4: [1.0, 0.55, 0.34, 0.18]
};

export function getStackedShapeLayers(sides, radius, stackLayers = 1) {
  const count = Math.max(1, Math.floor(stackLayers || 1));
  if (count <= 1) {
    return [{ radius, angleOffset: 0 }];
  }
  if (sides === 0) {
    const scales = EGG_LAYER_SCALES[count] || EGG_LAYER_SCALES[4];
    const layers = new Array(Math.min(count, scales.length));
    for (let i = 0; i < layers.length; i++) {
      layers[i] = { radius: radius * scales[i], angleOffset: 0 };
    }
    return layers;
  }
  const stepScale = Math.cos(Math.PI / sides);
  const stepAngle = Math.PI / sides;
  const layers = new Array(count);
  for (let i = 0; i < count; i++) {
    layers[i] = {
      radius: radius * Math.pow(stepScale, i),
      angleOffset: (i % 2 === 1) ? stepAngle : 0
    };
  }
  return layers;
}

function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c; g = x; b = 0;
  } else if (hue < 120) {
    r = x; g = c; b = 0;
  } else if (hue < 180) {
    r = 0; g = c; b = x;
  } else if (hue < 240) {
    r = 0; g = x; b = c;
  } else if (hue < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }
  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const _rainbowColorOut = { color: '#ff6b6b', stroke: '#b83c3c' };

export function getRainbowShapeColors(timeSec, phaseOffset = 0, out = _rainbowColorOut) {
  const speed = CONFIG.SHAPES?.mutations?.rainbow?.hueCycleDegPerSec ?? 90;
  const hue = timeSec * speed + phaseOffset * 57.2957795;
  out.color = hslToHex(hue, 0.9, 0.64);
  out.stroke = hslToHex(hue, 0.72, 0.42);
  return out;
}

export function rollShapeMutation(rng = Math.random) {
  const muts = CONFIG.SHAPES?.mutations;
  if (!muts) return null;
  const rainbowChance = muts.rainbow?.chance ?? (1 / 76000000);
  const legendaryChance = muts.legendary?.chance ?? (1 / 1000000);
  const shinyChance = muts.shiny?.chance ?? (1 / 50000);
  const roll = rng();
  if (roll < rainbowChance) return 'rainbow';
  if (roll < rainbowChance + legendaryChance) return 'legendary';
  if (roll < rainbowChance + legendaryChance + shinyChance) return 'shiny';
  return null;
}

export function rollShapeCrasher(rng = Math.random) {
  const chance = CONFIG.SHAPES?.mutations?.crasher?.chance ?? (1 / 20);
  return rng() < chance;
}

export function formatRareShapeDestroyToast(shapeType, isAlly = false, mutation = null, isCrasher = false) {
  const cfg = CONFIG.SHAPES?.types?.[shapeType];
  if (!cfg) return null;
  const actor = isAlly ? 'An Ally' : "You've";
  const mutKey = mutation && mutation !== 'crasher' && CONFIG.SHAPES?.mutations?.[mutation] ? mutation : null;
  const crasherWord = isCrasher ? 'Crasher ' : '';
  if (mutKey) {
    const mutCfg = CONFIG.SHAPES.mutations[mutKey];
    const shapeName = String(cfg.name || '').trim();
    if (!shapeName) return null;
    return `${actor} destroyed a ${mutCfg.label} ${crasherWord}${shapeName}`;
  }
  const variantRaw = cfg.shapeVariant;
  if (variantRaw !== 'alpha' && variantRaw !== 'omega') return null;
  const variantLabel = variantRaw === 'alpha' ? 'Alpha' : 'Omega';
  const rawName = String(cfg.name || '');
  const prefix = `${variantLabel} `;
  const baseShapeName = rawName.startsWith(prefix) ? rawName.slice(prefix.length) : rawName;
  if (!baseShapeName) return null;
  if (isCrasher) {
    return `${actor} destroyed a Crasher ${variantLabel} ${baseShapeName}`;
  }
  return `${actor} destroyed an ${variantLabel} ${baseShapeName}`;
}

export class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = CONFIG.VFX.particleMinSpeed + Math.random() * (CONFIG.VFX.particleMaxSpeed - CONFIG.VFX.particleMinSpeed);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.radius = CONFIG.VFX.particleMinRadius + Math.random() * (CONFIG.VFX.particleMaxRadius - CONFIG.VFX.particleMinRadius);
    if (color && typeof color === 'object' && color.isGradient && Array.isArray(color.colors) && color.colors.length > 0) {
      this.color = color.colors[Math.floor(Math.random() * color.colors.length)];
    } else {
      this.color = typeof color === 'string' ? color : '#00b2e1';
    }
    this.lifetime = CONFIG.VFX.particleMinLifetime + Math.random() * (CONFIG.VFX.particleMaxLifetime - CONFIG.VFX.particleMinLifetime);
    this.maxLifetime = this.lifetime;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.lifetime / this.maxLifetime);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const _crownValleyAngles = new Float64Array(16);
const _crownValleyX = new Float64Array(16);
const _crownValleyY = new Float64Array(16);

function traceOakCrownLayer(ctx, cx, cy, baseRadius, lobeCount, seedAngle, lobeDepth, seedOffset) {
  const step = (Math.PI * 2) / lobeCount;

  for (let i = 0; i < lobeCount; i++) {
    const jitter = Math.sin(seedAngle * 5.3 + i * 2.37 + seedOffset) * 0.14;
    const vAngle = seedAngle + i * step + jitter * step * 0.45;
    const vRad = baseRadius * (1 - lobeDepth + Math.cos(seedAngle * 3.7 + i * 3.13 + seedOffset) * 0.05);
    _crownValleyAngles[i] = vAngle;
    _crownValleyX[i] = cx + Math.cos(vAngle) * vRad;
    _crownValleyY[i] = cy + Math.sin(vAngle) * vRad;
  }

  ctx.beginPath();
  ctx.moveTo(_crownValleyX[0], _crownValleyY[0]);
  for (let i = 0; i < lobeCount; i++) {
    const nextIdx = (i + 1) % lobeCount;
    const currAngle = _crownValleyAngles[i];
    let diff = _crownValleyAngles[nextIdx] - currAngle;
    if (diff <= 0) diff += Math.PI * 2;
    const midAngle = currAngle + diff * 0.5;
    const bulgeVar = 1 + Math.sin(seedAngle * 6.9 + i * 4.19 + seedOffset) * 0.11;
    const peakR = baseRadius * (1.06 * bulgeVar);
    const shoulderOffset = diff * 0.34;
    const shoulderR = peakR * 1.04;
    const cp1x = cx + Math.cos(midAngle - shoulderOffset) * shoulderR;
    const cp1y = cy + Math.sin(midAngle - shoulderOffset) * shoulderR;
    const cp2x = cx + Math.cos(midAngle + shoulderOffset) * shoulderR;
    const cp2y = cy + Math.sin(midAngle + shoulderOffset) * shoulderR;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, _crownValleyX[nextIdx], _crownValleyY[nextIdx]);
  }
  ctx.closePath();
}

const CANOPY_SPRITE_CACHE = new Map();
const MAX_CANOPY_SPRITES_DESKTOP = 72;
const MAX_CANOPY_SPRITES_MOBILE = 44;

function getOrBuildCanopySprite(cacheKey, worldSpan, spriteScale, isMobile, renderFn) {
  let entry = CANOPY_SPRITE_CACHE.get(cacheKey);
  if (entry) {
    // Refresh LRU order
    CANOPY_SPRITE_CACHE.delete(cacheKey);
    CANOPY_SPRITE_CACHE.set(cacheKey, entry);
    return entry;
  }

  const maxEntries = isMobile ? MAX_CANOPY_SPRITES_MOBILE : MAX_CANOPY_SPRITES_DESKTOP;
  while (CANOPY_SPRITE_CACHE.size >= maxEntries) {
    const oldestKey = CANOPY_SPRITE_CACHE.keys().next().value;
    if (oldestKey === undefined) break;
    CANOPY_SPRITE_CACHE.delete(oldestKey);
  }

  const pxSize = Math.max(32, Math.ceil(worldSpan * spriteScale));
  const canvas = document.createElement('canvas');
  canvas.width = pxSize;
  canvas.height = pxSize;
  const sctx = canvas.getContext('2d');
  if (!sctx) return null;

  sctx.save();
  sctx.scale(pxSize / worldSpan, pxSize / worldSpan);
  renderFn(sctx, worldSpan * 0.5, worldSpan * 0.5);
  sctx.restore();

  entry = { canvas, worldSpan };
  CANOPY_SPRITE_CACHE.set(cacheKey, entry);
  return entry;
}

export function drawOakTreeTrunk(ctx, x, y, radius, angle, cfg, opts = {}) {
  const alpha = opts.alpha ?? 1;
  const flashStrength = opts.flashStrength ?? 0;
  const baseFill = cfg?.color || '#8b5e3c';
  const baseStroke = cfg?.stroke || '#583820';
  const baseInner = cfg?.innerColor || '#764e31';
  const fillColor = flashStrength > 0.005 ? tintHexColor(baseFill, flashStrength * 0.26) : baseFill;
  const strokeColor = flashStrength > 0.005 ? tintHexColor(baseStroke, flashStrength * 0.2) : baseStroke;
  const innerColor = flashStrength > 0.005 ? tintHexColor(baseInner, flashStrength * 0.22) : baseInner;
  const strokeWidth = cfg?.strokeWidth || 4.2;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  // Subtle grounded root buttresses hugging the circular trunk perimeter
  const rootCount = 5;
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = strokeWidth;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const segments = 32;
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const wave = Math.sin(theta * rootCount + angle * 2.0) * 0.045
      + Math.cos(theta * 3 - angle * 1.3) * 0.02;
    const r = radius * (1 + wave);
    const px = Math.cos(theta) * r;
    const py = Math.sin(theta) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner bark/heartwood ring for top-down tree trunk readability
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.fillStyle = innerColor;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
  ctx.strokeStyle = strokeColor;
  ctx.globalAlpha *= 0.35;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function drawOakTreeHealthBar(ctx, x, y, trunkRadius, hp, maxHp) {
  if (hp >= maxHp) return;
  const width = trunkRadius * 2;
  const height = 4;
  const bx = x - width / 2;
  const by = y - trunkRadius - 8;
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(bx, by, width, height);

  ctx.fillStyle = '#85e364';
  ctx.fillRect(bx, by, width * ratio, height);
  ctx.restore();
}

export function drawStone(ctx, x, y, radius, angle, cfg, opts = {}) {
  const alpha = opts.alpha ?? 1;
  const isDark = opts.theme === 'dark';
  const baseFill = isDark ? (cfg?.darkColor || '#767676') : (cfg?.color || '#999999');
  const baseStroke = isDark ? (cfg?.darkStroke || '#484848') : (cfg?.stroke || '#666666');
  const strokeWidth = cfg?.strokeWidth || 4.5;

  const verts = 9;
  const pts = new Array(verts);
  for (let i = 0; i < verts; i++) {
    const step = (Math.PI * 2) / verts;
    const jitter = Math.sin(angle * 4.7 + i * 2.13) * 0.14;
    const theta = angle + i * step + jitter * step * 0.5;
    const radScale = 0.96 + Math.sin(angle * 6.1 + i * 3.17) * 0.055 + Math.cos(angle * 2.9 - i * 1.7) * 0.025;
    const r = radius * radScale;
    pts[i] = { x: Math.cos(theta) * r, y: Math.sin(theta) * r };
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < verts; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = baseFill;
  ctx.fill();
  ctx.strokeStyle = baseStroke;
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  ctx.restore();
}

function renderOakTreeCanopyGeometry(ctx, x, y, canopyR, angle, rawFills, rawStrokes, isDark, showShadows, alpha, flashStrength) {
  const layers = [
    { lobes: 9, radius: canopyR, depth: 0.21, angleOffset: 0, ox: 0, oy: 0, seed: 0.7, alpha: 0.44, lineWidth: 3.8 },
    { lobes: 7, radius: canopyR * 0.78, depth: 0.23, angleOffset: 0.58, ox: -canopyR * 0.03, oy: -canopyR * 0.03, seed: 2.3, alpha: 0.40, lineWidth: 3.2 },
    { lobes: 6, radius: canopyR * 0.53, depth: 0.20, angleOffset: 1.24, ox: -canopyR * 0.06, oy: -canopyR * 0.06, seed: 4.1, alpha: 0.36, lineWidth: 2.6 }
  ];

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (showShadows) {
    const shadowColor = isDark ? '#030804' : '#0b1c0e';
    ctx.fillStyle = shadowColor;

    // Soft wide ambient canopy shadow cast onto ground and units underneath
    ctx.globalAlpha = alpha * 0.13;
    traceOakCrownLayer(
      ctx,
      x - canopyR * 0.075,
      y + canopyR * 0.125,
      canopyR * 1.05,
      9,
      angle,
      0.21,
      0.7
    );
    ctx.fill();

    // Directional cartoony tree-leaf shadow matching the world sun angle
    ctx.globalAlpha = alpha * 0.23;
    traceOakCrownLayer(
      ctx,
      x - canopyR * 0.105,
      y + canopyR * 0.115,
      canopyR * 0.99,
      9,
      angle,
      0.21,
      0.7
    );
    ctx.fill();
  }

  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const fillBase = rawFills[Math.min(i, rawFills.length - 1)];
    const strokeBase = rawStrokes[Math.min(i, rawStrokes.length - 1)];
    const fill = flashStrength > 0.005 ? tintHexColor(fillBase, flashStrength * 0.28) : fillBase;
    const stroke = flashStrength > 0.005 ? tintHexColor(strokeBase, flashStrength * 0.22) : strokeBase;

    if (showShadows && i > 0) {
      ctx.globalAlpha = alpha * 0.15;
      traceOakCrownLayer(
        ctx,
        x + layer.ox - layer.radius * 0.042,
        y + layer.oy + layer.radius * 0.050,
        layer.radius * 1.01,
        layer.lobes,
        angle + layer.angleOffset,
        layer.depth,
        layer.seed
      );
      ctx.fillStyle = isDark ? '#030804' : '#0b1c0e';
      ctx.fill();
    }

    ctx.globalAlpha = alpha * layer.alpha;
    traceOakCrownLayer(
      ctx,
      x + layer.ox,
      y + layer.oy,
      layer.radius,
      layer.lobes,
      angle + layer.angleOffset,
      layer.depth,
      layer.seed
    );
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = layer.lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawOakTreeCanopy(ctx, x, y, trunkRadius, angle, cfg, opts = {}) {
  const alpha = opts.alpha ?? 1;
  const flashStrength = opts.flashStrength ?? 0;
  const isDark = opts.theme === 'dark';
  const showShadows = opts.shadows !== false;
  const isMobile = Boolean(opts.isMobile);
  const baseTrunkR = cfg?.radius || 42;
  const baseCanopyR = cfg?.canopyRadius || (baseTrunkR * 2.9);
  const scale = baseTrunkR > 0 ? (trunkRadius / baseTrunkR) : 1;
  const canopyR = baseCanopyR * scale;

  const rawFills = (isDark && Array.isArray(cfg?.darkLeafColors))
    ? cfg.darkLeafColors
    : (Array.isArray(cfg?.leafColors) ? cfg.leafColors : ['#2c6d3d', '#3d874b', '#529f58']);
  const rawStrokes = (isDark && Array.isArray(cfg?.darkLeafStrokes))
    ? cfg.darkLeafStrokes
    : (Array.isArray(cfg?.leafStrokes) ? cfg.leafStrokes : ['#1c4928', '#255a30', '#316d37']);

  if (flashStrength <= 0.005 && !opts.isDying && typeof document !== 'undefined') {
    const spriteScale = isMobile ? 0.9 : 1.15;
    const worldSpan = Math.ceil(canopyR * 2.58);
    const cacheKey = `oak|${Math.round(canopyR * 2)}|${Math.round(angle * 1000)}|${isDark ? 1 : 0}|${showShadows ? 1 : 0}|${isMobile ? 1 : 0}`;
    const sprite = getOrBuildCanopySprite(cacheKey, worldSpan, spriteScale, isMobile, (sctx, cx, cy) => {
      renderOakTreeCanopyGeometry(sctx, cx, cy, canopyR, angle, rawFills, rawStrokes, isDark, showShadows, 1, 0);
    });
    if (sprite) {
      const half = sprite.worldSpan * 0.5;
      if (alpha < 0.999) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.drawImage(sprite.canvas, x - half, y - half, sprite.worldSpan, sprite.worldSpan);
        ctx.restore();
      } else {
        ctx.drawImage(sprite.canvas, x - half, y - half, sprite.worldSpan, sprite.worldSpan);
      }
      if (opts.showHealthBar && !opts.isDying && opts.hp !== undefined && opts.maxHp !== undefined && opts.hp < opts.maxHp) {
        drawOakTreeHealthBar(ctx, x, y, trunkRadius, opts.hp, opts.maxHp);
      }
      return;
    }
  }

  renderOakTreeCanopyGeometry(ctx, x, y, canopyR, angle, rawFills, rawStrokes, isDark, showShadows, alpha, flashStrength);

  if (opts.showHealthBar && !opts.isDying && opts.hp !== undefined && opts.maxHp !== undefined && opts.hp < opts.maxHp) {
    drawOakTreeHealthBar(ctx, x, y, trunkRadius, opts.hp, opts.maxHp);
  }
}

function renderBushCanopyGeometry(ctx, x, y, radius, angle, rawFills, rawStrokes, berryPalette, isDark, showShadows, alpha) {
  // Semi-transparent layered bush foliage
  const layers = [
    { lobes: 10, radius: radius * 0.96, depth: 0.22, angleOffset: 0, ox: 0, oy: 0, seed: 1.4, alpha: 0.44, lineWidth: 3.4 },
    { lobes: 8, radius: radius * 0.76, depth: 0.24, angleOffset: 0.62, ox: -radius * 0.03, oy: -radius * 0.03, seed: 3.1, alpha: 0.40, lineWidth: 2.9 },
    { lobes: 6, radius: radius * 0.50, depth: 0.21, angleOffset: 1.35, ox: -radius * 0.06, oy: -radius * 0.06, seed: 5.2, alpha: 0.36, lineWidth: 2.4 }
  ];

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (showShadows) {
    const shadowColor = isDark ? '#030804' : '#0b1e0e';
    ctx.fillStyle = shadowColor;

    // Soft ambient ground shadow beneath the bush foliage
    ctx.globalAlpha = alpha * 0.14;
    traceOakCrownLayer(ctx, x - radius * 0.065, y + radius * 0.115, radius * 1.03, 10, angle, 0.21, 1.4);
    ctx.fill();

    // Directional cartoony foliage shadow matching the world sun angle
    ctx.globalAlpha = alpha * 0.25;
    traceOakCrownLayer(ctx, x - radius * 0.095, y + radius * 0.105, radius * 0.97, 10, angle, 0.22, 1.4);
    ctx.fill();
  }

  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const fill = rawFills[Math.min(i, rawFills.length - 1)];
    const stroke = rawStrokes[Math.min(i, rawStrokes.length - 1)];

    if (showShadows && i > 0) {
      ctx.globalAlpha = alpha * 0.15;
      traceOakCrownLayer(
        ctx,
        x + layer.ox - layer.radius * 0.042,
        y + layer.oy + layer.radius * 0.050,
        layer.radius * 1.01,
        layer.lobes,
        angle + layer.angleOffset,
        layer.depth,
        layer.seed
      );
      ctx.fillStyle = isDark ? '#030804' : '#0b1e0e';
      ctx.fill();
    }

    ctx.globalAlpha = alpha * layer.alpha;
    traceOakCrownLayer(
      ctx,
      x + layer.ox,
      y + layer.oy,
      layer.radius,
      layer.lobes,
      angle + layer.angleOffset,
      layer.depth,
      layer.seed
    );
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = layer.lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  // Subtle scattered wild berries / buds tucked into the bush crown
  const berryRoll = Math.abs(Math.sin(angle * 13.7 + 0.9));
  if (berryRoll > 0.35 && berryPalette.length > 0) {
    const berryColor = berryPalette[Math.floor(berryRoll * 17) % berryPalette.length];
    const berryCount = 4 + Math.floor(berryRoll * 3);
    ctx.globalAlpha = alpha * 0.75;
    ctx.fillStyle = berryColor;
    ctx.strokeStyle = rawStrokes[0];
    ctx.lineWidth = 1.1;
    for (let b = 0; b < berryCount; b++) {
      const ba = angle * 2.1 + b * 1.47 + Math.sin(angle + b) * 0.4;
      const bd = radius * (0.24 + ((b * 0.19 + berryRoll * 0.3) % 0.44));
      const bx = x + Math.cos(ba) * bd;
      const by = y + Math.sin(ba) * bd;
      const br = Math.max(2.1, radius * 0.044);
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawBushCanopy(ctx, x, y, radius, angle, cfg, opts = {}) {
  const alpha = opts.alpha ?? 1;
  const isDark = opts.theme === 'dark';
  const showShadows = opts.shadows !== false;
  const isMobile = Boolean(opts.isMobile);

  const rawFills = (isDark && Array.isArray(cfg?.darkLeafColors))
    ? cfg.darkLeafColors
    : (Array.isArray(cfg?.leafColors) ? cfg.leafColors : ['#225d30', '#2e773e', '#40914e']);
  const rawStrokes = (isDark && Array.isArray(cfg?.darkLeafStrokes))
    ? cfg.darkLeafStrokes
    : (Array.isArray(cfg?.leafStrokes) ? cfg.leafStrokes : ['#143b1e', '#1b4a26', '#265c30']);
  const berryPalette = (isDark && Array.isArray(cfg?.darkBerryColors))
    ? cfg.darkBerryColors
    : (Array.isArray(cfg?.berryColors) ? cfg.berryColors : ['#ef4444', '#f59e0b', '#e879f9']);

  if (!opts.isDying && typeof document !== 'undefined') {
    const spriteScale = isMobile ? 0.95 : 1.2;
    const worldSpan = Math.ceil(radius * 2.55);
    const cacheKey = `bush|${Math.round(radius * 2)}|${Math.round(angle * 1000)}|${isDark ? 1 : 0}|${showShadows ? 1 : 0}|${isMobile ? 1 : 0}`;
    const sprite = getOrBuildCanopySprite(cacheKey, worldSpan, spriteScale, isMobile, (sctx, cx, cy) => {
      renderBushCanopyGeometry(sctx, cx, cy, radius, angle, rawFills, rawStrokes, berryPalette, isDark, showShadows, 1);
    });
    if (sprite) {
      const half = sprite.worldSpan * 0.5;
      if (alpha < 0.999) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.drawImage(sprite.canvas, x - half, y - half, sprite.worldSpan, sprite.worldSpan);
        ctx.restore();
      } else {
        ctx.drawImage(sprite.canvas, x - half, y - half, sprite.worldSpan, sprite.worldSpan);
      }
      return;
    }
  }

  renderBushCanopyGeometry(ctx, x, y, radius, angle, rawFills, rawStrokes, berryPalette, isDark, showShadows, alpha);
}

export class ResourceShape {
  constructor(x, y, shapeType, mutationOverride = undefined) {
    this.x = x;
    this.y = y;
    this.type = shapeType;
    this.config = CONFIG.SHAPES.types[shapeType];

    this.isTree = Boolean(this.config && this.config.isTree);
    this.isStone = Boolean(this.config && this.config.isStone);
    this.isBush = Boolean(this.config && this.config.isBush);
    this.isPassable = Boolean(this.config && this.config.isPassable);
    this.isSolidWall = Boolean(this.config && this.config.isSolidWall);
    this.isIndestructible = Boolean(this.config && this.config.isIndestructible);
    this.isStatic = Boolean(this.isSolidWall || this.isBush || (this.config && this.config.isStatic));

    const hasRadiusRange = this.config && this.config.radiusMin !== undefined && this.config.radiusMax !== undefined;
    const chosenRadius = hasRadiusRange
      ? Math.round(this.config.radiusMin + Math.random() * Math.max(0, this.config.radiusMax - this.config.radiusMin))
      : this.config.radius;
    const sizeScale = (this.config.radius > 0) ? (chosenRadius / this.config.radius) : 1;

    this.canopyRadius = (this.config && this.config.canopyRadius) ? (this.config.canopyRadius * sizeScale) : 0;
    this.sides = this.config.sides;
    this.baseRadius = chosenRadius;
    this.radius = chosenRadius;
    const scaledHp = (hasRadiusRange && !this.isIndestructible)
      ? Math.max(1, Math.round(this.config.hp * sizeScale))
      : this.config.hp;
    this.hp = scaledHp;
    this.maxHp = scaledHp;
    this.xp = this.config.xp;
    this.ramDamage = this.config.ramDamage;
    this.color = this.config.color;
    this.stroke = this.config.stroke;

    const canMutate = !this.isTree && !this.isStone && !this.isBush && !this.isPassable && !this.isSolidWall && !this.isIndestructible && !this.isStatic;
    this.mutation = null;
    this.isCrasher = false;
    this.rainbowPhase = Math.random() * Math.PI * 2;
    if (canMutate) {
      let chosenMutation = null;
      let chosenCrasher = false;
      if (mutationOverride && typeof mutationOverride === 'object') {
        if (mutationOverride.mutation === 'random') {
          chosenMutation = rollShapeMutation();
        } else if (mutationOverride.mutation && mutationOverride.mutation !== 'none') {
          chosenMutation = mutationOverride.mutation;
        }
        chosenCrasher = Boolean(mutationOverride.crasher);
      } else if (mutationOverride === 'crasher') {
        chosenCrasher = true;
      } else if (mutationOverride === 'random' || mutationOverride === undefined) {
        chosenMutation = rollShapeMutation();
        if (!this.config?.shapeVariant) {
          chosenCrasher = rollShapeCrasher();
        }
      } else if (mutationOverride) {
        chosenMutation = mutationOverride;
      }
      if (chosenMutation) {
        this.applyMutation(chosenMutation, false);
      }
      if (chosenCrasher) {
        this.applyCrasher(true);
      }
    }

    const shapesGlobalCfg = CONFIG.SHAPES || {};
    const rotRange = (this.config && this.config.rotSpeedRange !== undefined)
      ? this.config.rotSpeedRange
      : (shapesGlobalCfg.rotSpeedRange !== undefined ? shapesGlobalCfg.rotSpeedRange : 1.2);

    this.angle = Math.random() * Math.PI * 2;
    this.rotSpeed = this.isStatic ? 0 : (Math.random() - 0.5) * rotRange;

    if (this.isStatic) {
      this.vx = 0;
      this.vy = 0;
    } else {
      const moveAngle = Math.random() * Math.PI * 2;
      const minSpeed = (this.config && this.config.minFloatSpeed !== undefined)
        ? this.config.minFloatSpeed
        : (shapesGlobalCfg.minFloatSpeed !== undefined ? shapesGlobalCfg.minFloatSpeed : 8);
      const maxSpeed = (this.config && this.config.maxFloatSpeed !== undefined)
        ? this.config.maxFloatSpeed
        : (shapesGlobalCfg.maxFloatSpeed !== undefined ? shapesGlobalCfg.maxFloatSpeed : 23);

      const speed = minSpeed + Math.random() * Math.max(0, maxSpeed - minSpeed);
      this.vx = Math.cos(moveAngle) * speed;
      this.vy = Math.sin(moveAngle) * speed;
    }

    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 0.28;
    this.destroyed = false;
    this.flashTimer = 0;
    this.flashCooldown = 0;

    // Egg evolution / maturation timer
    this.age = 0;
    const evoMin = (this.config && this.config.evolutionTimeMin) ? this.config.evolutionTimeMin : 45;
    const evoMax = (this.config && this.config.evolutionTimeMax) ? this.config.evolutionTimeMax : 65;
    this.evolutionDuration = evoMin + Math.random() * (evoMax - evoMin);
    this.floatNudgeTimer = 1.2 + Math.random() * 2.0;
  }

  applyMutation(mutationKey, preserveBaseStats = true) {
    const mutCfg = mutationKey ? CONFIG.SHAPES?.mutations?.[mutationKey] : null;
    if (!mutCfg) {
      this.mutation = null;
      return;
    }
    this.mutation = mutCfg.key || mutationKey;
    const baseCfg = this.config || CONFIG.SHAPES?.types?.[this.type];
    const baseHp = preserveBaseStats ? (baseCfg?.hp ?? this.maxHp) : this.maxHp;
    const baseXp = preserveBaseStats ? (baseCfg?.xp ?? this.xp) : this.xp;
    this.maxHp = baseHp * (mutCfg.hpMult || 1);
    this.hp = this.maxHp;
    this.xp = Math.round(baseXp * (mutCfg.xpMult || 1));
    if (mutCfg.isRainbow) {
      this.color = { isGradient: true, colors: mutCfg.particleColors || ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff'] };
      this.stroke = '#ffffff';
    } else {
      this.color = mutCfg.color || this.color;
      this.stroke = mutCfg.stroke || this.stroke;
    }
  }

  applyCrasher(enabled = true) {
    const crasherCfg = CONFIG.SHAPES?.mutations?.crasher;
    this.isCrasher = Boolean(enabled);
    if (!this.isCrasher || !crasherCfg) return;
    const baseRam = Math.max(0, Number(this.config?.ramDamage) || 0);
    this.ramDamage = baseRam > 0 ? Math.max(0, baseRam * (crasherCfg.ramDamageMult ?? 1)) : 0;
    if (!this.mutation) {
      this.color = crasherCfg.color || '#f177dd';
      this.stroke = crasherCfg.stroke || '#b359a3';
    } else if (this.mutation !== 'rainbow') {
      this.stroke = crasherCfg.stackedStroke || '#e35cc9';
    }
  }

  evolve(targetType, waveMgr = null) {
    const targetCfg = CONFIG.SHAPES.types[targetType];
    if (!targetCfg) return;

    const prevMutation = this.mutation;
    const prevCrasher = this.isCrasher;
    this.type = targetType;
    this.config = targetCfg;
    this.isTree = Boolean(targetCfg.isTree);
    this.isStone = Boolean(targetCfg.isStone);
    this.isBush = Boolean(targetCfg.isBush);
    this.isPassable = Boolean(targetCfg.isPassable);
    this.isSolidWall = Boolean(targetCfg.isSolidWall);
    this.isIndestructible = Boolean(targetCfg.isIndestructible);
    this.isStatic = Boolean(this.isSolidWall || this.isBush || targetCfg.isStatic);
    this.canopyRadius = targetCfg.canopyRadius || 0;
    this.sides = targetCfg.sides;
    this.baseRadius = targetCfg.radius;
    this.radius = targetCfg.radius;
    this.hp = targetCfg.hp;
    this.maxHp = targetCfg.hp;
    this.xp = targetCfg.xp;
    this.ramDamage = targetCfg.ramDamage;
    this.color = targetCfg.color;
    this.stroke = targetCfg.stroke;
    if (prevMutation) {
      this.applyMutation(prevMutation, true);
    }
    if (prevCrasher) {
      this.applyCrasher(true);
    }
    this.flashTimer = 0.22;

    if (waveMgr && typeof waveMgr.spawnShatterParticles === 'function') {
      waveMgr.spawnShatterParticles(this.x, this.y, this.color, 8);
    }
  }

  kill(instant = false) {
    if (this.dead && !instant) return;
    this.dead = true;
    if (instant) {
      this.isDying = false;
      this.destroyed = true;
      this.deathTimer = this.deathDuration;
      return;
    }
    this.isDying = true;
    this.deathTimer = 0;
  }

  update(dt, waveMgr = null, crasherTargets = null) {
    if (!this.config) {
      const cfg = CONFIG.SHAPES.types[this.type];
      if (cfg) {
        this.config = cfg;
        this.isTree = Boolean(cfg.isTree);
        this.isStone = Boolean(cfg.isStone);
        this.isBush = Boolean(cfg.isBush);
        this.isPassable = Boolean(cfg.isPassable);
        this.isSolidWall = Boolean(cfg.isSolidWall);
        this.isIndestructible = Boolean(cfg.isIndestructible);
        this.isStatic = Boolean(this.isSolidWall || this.isBush || cfg.isStatic);
        this.canopyRadius = cfg.canopyRadius || 0;
        this.sides = cfg.sides;
        this.baseRadius = cfg.radius;
        if (!this.isDying) {
          this.radius = cfg.radius;
        }
        const mutCfg = this.mutation ? CONFIG.SHAPES?.mutations?.[this.mutation] : null;
        if (mutCfg) {
          this.xp = Math.round(cfg.xp * (mutCfg.xpMult || 1));
          if (mutCfg.isRainbow) {
            this.color = { isGradient: true, colors: mutCfg.particleColors || ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff'] };
            this.stroke = '#ffffff';
          } else {
            this.color = mutCfg.color || cfg.color;
            this.stroke = mutCfg.stroke || cfg.stroke;
          }
        } else {
          this.color = cfg.color;
          this.stroke = cfg.stroke;
          this.xp = cfg.xp;
        }
        this.ramDamage = cfg.ramDamage;
        if (this.isCrasher) {
          this.applyCrasher(true);
        }
      }
    }

    // Evolution check: eggs evolve into a square after a long time
    if (!this.isDying && this.config && this.config.evolveInto) {
      this.age += dt;
      if (this.age >= this.evolutionDuration) {
        this.evolve(this.config.evolveInto, waveMgr);
      }
    }

    // Active drift nudge for fast-floating shapes like eggs
    if (!this.isDying && !this.isStatic && this.config && this.config.minFloatSpeed && this.config.minFloatSpeed > 45) {
      this.floatNudgeTimer -= dt;
      if (this.floatNudgeTimer <= 0) {
        this.floatNudgeTimer = 1.8 + Math.random() * 2.5;
        const nudgeAngle = Math.random() * Math.PI * 2;
        const nudgeSpeed = this.config.minFloatSpeed + Math.random() * (this.config.maxFloatSpeed - this.config.minFloatSpeed);
        this.vx += Math.cos(nudgeAngle) * nudgeSpeed * 0.40;
        this.vy += Math.sin(nudgeAngle) * nudgeSpeed * 0.40;
      }
    }

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }
    if (this.flashCooldown > 0) {
      this.flashCooldown = Math.max(0, this.flashCooldown - dt);
    }

    if (this.isDying) {
      this.deathTimer += dt;
      const progress = Math.min(1.0, this.deathTimer / this.deathDuration);
      this.radius = this.baseRadius * (1.0 + progress * (this.isTree ? 0.35 : 0.75));
      if (!this.isStatic) {
        this.angle += this.rotSpeed * dt * 1.5;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= 0.95;
        this.vy *= 0.95;
      }

      if (this.deathTimer >= this.deathDuration) {
        this.destroyed = true;
      }
      return;
    }

    if (this.isStatic) {
      this.vx = 0;
      this.vy = 0;
      this.rotSpeed = 0;
      return;
    }

    // Aggressive chase AI for Crasher polygons
    let isChasing = false;
    if (this.isCrasher && !this.isStatic && Array.isArray(crasherTargets) && crasherTargets.length > 0) {
      const crasherCfg = CONFIG.SHAPES?.mutations?.crasher || {};
      const detectRange = (crasherCfg.detectRange ?? 640) + this.radius;
      const detectRangeSq = detectRange * detectRange;
      let nearest = null;
      let bestDistSq = detectRangeSq;
      for (let i = 0; i < crasherTargets.length; i++) {
        const t = crasherTargets[i];
        if (!t || t.dead || t.isDying || t.destroyed || t.isSpectating || t.isDowned) continue;
        const dx = t.x - this.x;
        const dy = t.y - this.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          nearest = t;
        }
      }
      if (nearest) {
        isChasing = true;
        const dist = Math.max(0.001, Math.sqrt(bestDistSq));
        const dx = (nearest.x - this.x) / dist;
        const dy = (nearest.y - this.y) / dist;
        const sizeFactor = Math.max(0.45, Math.min(1.2, Math.pow(30 / Math.max(12, this.radius), 0.5)));
        const maxSpd = (crasherCfg.chaseSpeed ?? 175) * sizeFactor;
        const accel = (crasherCfg.chaseAccel ?? 500) * sizeFactor;
        this.vx += dx * accel * dt;
        this.vy += dy * accel * dt;
        const spd = Math.hypot(this.vx, this.vy);
        if (spd > maxSpd) {
          const k = maxSpd / spd;
          this.vx *= k;
          this.vy *= k;
        }
        const desiredAngle = Math.atan2(dy, dx);
        let diff = desiredAngle - this.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.angle += diff * Math.min(1, dt * 8);
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (isChasing) {
      const chaseDrag = CONFIG.SHAPES?.mutations?.crasher?.chaseDrag ?? 3.6;
      const dragFactor = Math.exp(-chaseDrag * dt);
      this.vx *= dragFactor;
      this.vy *= dragFactor;
    } else {
      const damping = (this.config && this.config.floatDamping !== undefined)
        ? this.config.floatDamping
        : ((CONFIG.SHAPES && CONFIG.SHAPES.floatDamping !== undefined) ? CONFIG.SHAPES.floatDamping : 0.95);
      this.vx *= damping;
      this.vy *= damping;
      this.angle += this.rotSpeed * dt;
    }
  }

  takeDamage(amount) {
    if (this.dead || this.isIndestructible || this.config?.isIndestructible) return;
    this.hp -= amount;
    if (amount > 0 && this.flashCooldown <= 0) {
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    if (this.hp <= 0) {
      this.kill();
    }
  }

  draw(canvasMgr, showOverlays = true) {
    if (this.destroyed) return;
    const ctx = canvasMgr.ctx;
    const cfg = CONFIG.SHAPES.types[this.type] || this.config;
    const alpha = this.isDying ? Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)) : 1;
    const flashStrength = (!this.isDying && this.flashTimer > 0) ? Math.min(1, this.flashTimer / 0.12) : 0;

    if (this.isBush || cfg?.isBush) {
      return;
    }

    if (this.isTree || cfg?.isTree) {
      drawOakTreeTrunk(ctx, this.x, this.y, this.radius, this.angle, cfg, { alpha, flashStrength });
      return;
    }

    if (this.isStone || cfg?.isStone) {
      drawStone(ctx, this.x, this.y, this.radius, this.angle, cfg, { alpha, theme: canvasMgr.theme });
      return;
    }

    const mutCfg = (this.mutation && this.mutation !== 'crasher') ? CONFIG.SHAPES?.mutations?.[this.mutation] : null;
    const crasherCfg = this.isCrasher ? CONFIG.SHAPES?.mutations?.crasher : null;
    let baseFill = cfg.color || this.color;
    let baseStroke = cfg.stroke || this.stroke;
    if (mutCfg) {
      if (mutCfg.isRainbow) {
        const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
        const rc = getRainbowShapeColors(nowSec, this.rainbowPhase || 0);
        baseFill = rc.color;
        baseStroke = crasherCfg ? (crasherCfg.stackedStroke || '#e35cc9') : rc.stroke;
      } else {
        baseFill = mutCfg.color || baseFill;
        baseStroke = crasherCfg ? (crasherCfg.stackedStroke || '#e35cc9') : (mutCfg.stroke || baseStroke);
      }
    } else if (crasherCfg) {
      baseFill = crasherCfg.color || '#f177dd';
      baseStroke = crasherCfg.stroke || '#b359a3';
    }
    const fillColor = flashStrength > 0.005 ? tintHexColor(baseFill, flashStrength * 0.22) : baseFill;
    const strokeColor = flashStrength > 0.005 ? tintHexColor(baseStroke, flashStrength * 0.18) : baseStroke;
    const strokeWidth = cfg.strokeWidth || 3.5;
    const sides = (cfg && cfg.sides !== undefined) ? cfg.sides : (this.sides ?? 0);
    const stackLayers = Math.max(1, cfg?.stackLayers || 1);

    if (stackLayers > 1) {
      const layers = getStackedShapeLayers(sides, this.radius, stackLayers);
      const useOffscreen = this.isDying && alpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
      if (useOffscreen) {
        canvasMgr.beginOffscreenLayer(this.x, this.y, Math.max(48, Math.ceil(this.radius + strokeWidth + 10)), 2);
      } else {
        ctx.save();
        if (this.isDying) ctx.globalAlpha = alpha;
      }
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        const lw = i === 0 ? strokeWidth : Math.max(1.8, strokeWidth * 0.9);
        canvasMgr.drawPolygon(
          this.x,
          this.y,
          layer.radius,
          sides,
          this.angle + layer.angleOffset,
          fillColor,
          strokeColor,
          lw
        );
      }
      if (useOffscreen) {
        canvasMgr.endOffscreenLayer(alpha);
      } else {
        ctx.restore();
      }
    } else {
      ctx.save();
      if (this.isDying) {
        ctx.globalAlpha = alpha;
      }
      canvasMgr.drawPolygon(this.x, this.y, this.radius, sides, this.angle, fillColor, strokeColor, strokeWidth);
      ctx.restore();
    }

    if (showOverlays) {
      this.drawOverlays(canvasMgr.ctx);
    }
  }

  drawCanopy(canvasMgr) {
    if (this.destroyed) return;
    const cfg = CONFIG.SHAPES.types[this.type] || this.config;
    const alpha = this.isDying ? Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)) : 1;
    const shadows = canvasMgr.shadowsEnabled !== false;
    const isMobile = Boolean(canvasMgr.isMobile);
    if (this.isBush || cfg?.isBush) {
      drawBushCanopy(canvasMgr.ctx, this.x, this.y, this.radius, this.angle, cfg, {
        alpha,
        theme: canvasMgr.theme,
        shadows,
        isMobile,
        isDying: this.isDying
      });
      return;
    }
    if (!this.isTree && !cfg?.isTree) return;
    const flashStrength = (!this.isDying && this.flashTimer > 0) ? Math.min(1, this.flashTimer / 0.12) : 0;
    drawOakTreeCanopy(canvasMgr.ctx, this.x, this.y, this.radius, this.angle, cfg, {
      alpha,
      flashStrength,
      theme: canvasMgr.theme,
      shadows,
      isMobile,
      showHealthBar: true,
      isDying: this.isDying,
      hp: this.hp,
      maxHp: this.maxHp
    });
  }

  drawOverlays(ctx) {
    if (this.isTree || this.config?.isTree || this.isBush || this.config?.isBush || this.isIndestructible || this.config?.isIndestructible) return;
    if (!this.destroyed && !this.isDying && this.hp < this.maxHp) {
      this.drawHealthBar(ctx);
    }
  }

  drawHealthBar(ctx) {
    const width = this.radius * 2;
    const height = 4;
    const x = this.x - width / 2;
    const y = this.y - this.radius - 8;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(x, y, width, height);

    const healthRatio = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = '#85e364';
    ctx.fillRect(x, y, width * healthRatio, height);
    ctx.restore();
  }
}
