/**
 * FALO SURVIVAL - REAL TANK RENDERER (TIGER I - DIEP.IO GEOMETRIC STYLE)
 * Shared top-down canvas & SVG renderer for real-tank chassis with clean, bold
 * Diep.io geometry preserving the iconic Tiger I hull, tracks, horseshoe turret,
 * 8.8 cm muzzle-braked cannon, coaxial MG, cupola auto turret, and bow auto cannon.
 */

import { applyCanvasFill, applyCanvasStroke } from './config.js';
import { tintHexColor } from '../entities/shapes.js';

function darkenHex(hex, amount = 0.16) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  const raw = hex.slice(1);
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function lightenHex(hex, amount = 0.08) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  const raw = hex.slice(1);
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * amount));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function resolveCustomSvgPaint(fillColor, strokeColor, extra = null) {
  const baseHex = typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const fill = extra?.fillAttr || baseHex;
  const stroke = extra?.strokeAttr || (typeof strokeColor === 'string' ? strokeColor : '#0083a8');
  const hullMid = extra?.hullMidAttr || darkenHex(baseHex, 0.09);
  const hullDark = extra?.hullDarkAttr || darkenHex(baseHex, 0.16);
  const hullLight = extra?.hullLightAttr || lightenHex(baseHex, 0.14);
  const turretRoof = extra?.turretRoofAttr || lightenHex(baseHex, extra?.turretLighten ?? 0.06);
  const gradDef = extra?.gradDef || '';
  const shouldSpin = Boolean(extra?.animateSpin);
  const spinDur = extra?.spinDur || '14s';
  const svgClass = shouldSpin ? ' class="falo-preview-tank-spin"' : '';
  const svgStyle = extra?.withShadow
    ? 'filter: drop-shadow(0px 3px 5px rgba(0,0,0,0.3)); display: block; margin: auto; overflow: visible;'
    : 'overflow: visible;';
  const spinOpen = shouldSpin
    ? `<g class="falo-tank-spin-slow"><animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="${spinDur}" repeatCount="indefinite"/>`
    : '';
  const spinClose = shouldSpin ? '</g>' : '';
  return { fill, stroke, hullMid, hullDark, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * Historical top-down blueprint proportions for each Otherworld real-tank chassis:
 *  - hx / hy: hull & track length/width multipliers (keeping strokes uniform and hull circles round)
 *  - ts: uniform turret scale so turret width matches the blueprint hull width
 *  - svgShiftX / svgViewBox: optional SVG centering tweak for longer barrels/hulls
 */
export const BLUEPRINT_PROPORTIONS = {
  vickers:   { hx: 1.15, hy: 0.80, ts: 0.84, svgViewBox: 64 },
  pz38t:     { hx: 1.24, hy: 0.75, ts: 0.82, svgViewBox: 68 },
  bt7:       { hx: 1.28, hy: 0.74, ts: 0.82, svgViewBox: 68 },
  m3stuart:  { hx: 1.19, hy: 0.79, ts: 0.83, svgViewBox: 66 },
  hago:      { hx: 1.24, hy: 0.76, ts: 0.86, svgViewBox: 64 },
  panzer3:   { hx: 1.14, hy: 0.85, ts: 0.88, svgViewBox: 66 },
  sherman:   { hx: 1.22, hy: 0.77, ts: 0.84, svgViewBox: 68 },
  t34:       { hx: 1.18, hy: 0.80, ts: 0.86, svgViewBox: 72 },
  chiha:     { hx: 1.00, hy: 1.00, ts: 1.00, svgViewBox: 68 },
  chinu:     { hx: 1.00, hy: 1.00, ts: 1.00, svgViewBox: 72 },
  chiri:     { hx: 1.00, hy: 1.00, ts: 1.00, svgViewBox: 78 },
  kv1:       { hx: 1.19, hy: 0.80, ts: 0.86, svgViewBox: 72 },
  pershing:  { hx: 1.14, hy: 0.84, ts: 0.88, svgViewBox: 74 },
  tiger:     { hx: 1.18, hy: 0.83, ts: 0.88, svgViewBox: 68 },
  herrscher: { hx: 1.24, hy: 0.80, ts: 0.88, svgViewBox: 76 },
  is2:       { hx: 1.25, hy: 0.76, ts: 0.85, svgViewBox: 76, svgShiftX: -7 },
  t28:       { hx: 1.22, hy: 0.79, ts: 1.00, svgViewBox: 76, svgShiftX: -10 },
  gustav:    { hx: 1.00, hy: 1.00, ts: 1.00, svgViewBox: 66 }
};

/**
 * Lightweight CanvasRenderingContext2D wrapper that rescales hull or turret
 * coordinates to true blueprint proportions without distorting stroke widths,
 * ovalizing circular details, or skewing rotating bow/cupola/rear sub-mounts.
 */
function createProportionalHullCtx(rawCtx, sx, sy, circleScale = Math.min(sx, sy)) {
  const activeStack = [];
  let active = true;
  const xScale = () => (active ? sx : circleScale);
  const yScale = () => (active ? sy : circleScale);
  return {
    get fillStyle() { return rawCtx.fillStyle; },
    set fillStyle(v) { rawCtx.fillStyle = v; },
    get strokeStyle() { return rawCtx.strokeStyle; },
    set strokeStyle(v) { rawCtx.strokeStyle = v; },
    get lineWidth() { return rawCtx.lineWidth; },
    set lineWidth(v) { rawCtx.lineWidth = v; },
    get lineCap() { return rawCtx.lineCap; },
    set lineCap(v) { rawCtx.lineCap = v; },
    get lineJoin() { return rawCtx.lineJoin; },
    set lineJoin(v) { rawCtx.lineJoin = v; },
    get globalAlpha() { return rawCtx.globalAlpha; },
    set globalAlpha(v) { rawCtx.globalAlpha = v; },
    createLinearGradient(x0, y0, x1, y1) { return rawCtx.createLinearGradient(x0, y0, x1, y1); },
    createRadialGradient(x0, y0, r0, x1, y1, r1) { return rawCtx.createRadialGradient(x0, y0, r0, x1, y1, r1); },
    save() {
      activeStack.push(active);
      rawCtx.save();
    },
    restore() {
      rawCtx.restore();
      if (activeStack.length > 0) active = activeStack.pop();
    },
    beginPath() { rawCtx.beginPath(); },
    closePath() { rawCtx.closePath(); },
    fill(a) { return a !== undefined ? rawCtx.fill(a) : rawCtx.fill(); },
    stroke(a) { return a !== undefined ? rawCtx.stroke(a) : rawCtx.stroke(); },
    clip(a) { return a !== undefined ? rawCtx.clip(a) : rawCtx.clip(); },
    translate(tx, ty) {
      rawCtx.translate(tx * xScale(), ty * yScale());
    },
    rotate(a) {
      rawCtx.rotate(a);
      // Once rotated inside a sub-mount (bow MG, rear MG, cupola/flak turret),
      // switch to uniform circleScale so barrels and mounts rotate without skew.
      active = false;
    },
    scale(a, b) { rawCtx.scale(a, b); },
    moveTo(px, py) { rawCtx.moveTo(px * xScale(), py * yScale()); },
    lineTo(px, py) { rawCtx.lineTo(px * xScale(), py * yScale()); },
    quadraticCurveTo(cpx, cpy, px, py) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.quadraticCurveTo(cpx * xs, cpy * ys, px * xs, py * ys);
    },
    bezierCurveTo(c1x, c1y, c2x, c2y, px, py) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.bezierCurveTo(c1x * xs, c1y * ys, c2x * xs, c2y * ys, px * xs, py * ys);
    },
    rect(px, py, w, h) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.rect(px * xs, py * ys, w * xs, h * ys);
    },
    fillRect(px, py, w, h) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.fillRect(px * xs, py * ys, w * xs, h * ys);
    },
    strokeRect(px, py, w, h) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.strokeRect(px * xs, py * ys, w * xs, h * ys);
    },
    arc(px, py, rad, s, e, ccw) {
      rawCtx.arc(px * xScale(), py * yScale(), rad * circleScale, s, e, ccw);
    },
    ellipse(px, py, rx, ry, rot, s, e, ccw) {
      const xs = xScale();
      const ys = yScale();
      rawCtx.ellipse(px * xs, py * ys, rx * xs, ry * ys, rot, s, e, ccw);
    }
  };
}

function fmtSvgNum(n) {
  const rounded = Math.round(n * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function scaleSvgPathD(d, sx, sy) {
  const tokens = d.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return d;
  const out = [];
  let i = 0;
  let cmd = '';
  const readNum = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      out.push(cmd);
      if (cmd === 'Z' || cmd === 'z') continue;
    }
    const upper = cmd.toUpperCase();
    if (upper === 'M' || upper === 'L' || upper === 'T') {
      const x = readNum();
      const y = readNum();
      out.push(`${fmtSvgNum(x * sx)},${fmtSvgNum(y * sy)}`);
    } else if (upper === 'H') {
      out.push(fmtSvgNum(readNum() * sx));
    } else if (upper === 'V') {
      out.push(fmtSvgNum(readNum() * sy));
    } else if (upper === 'Q' || upper === 'S') {
      const x1 = readNum(), y1 = readNum(), x2 = readNum(), y2 = readNum();
      out.push(`${fmtSvgNum(x1 * sx)},${fmtSvgNum(y1 * sy)} ${fmtSvgNum(x2 * sx)},${fmtSvgNum(y2 * sy)}`);
    } else if (upper === 'C') {
      const x1 = readNum(), y1 = readNum(), x2 = readNum(), y2 = readNum(), x3 = readNum(), y3 = readNum();
      out.push(`${fmtSvgNum(x1 * sx)},${fmtSvgNum(y1 * sy)} ${fmtSvgNum(x2 * sx)},${fmtSvgNum(y2 * sy)} ${fmtSvgNum(x3 * sx)},${fmtSvgNum(y3 * sy)}`);
    } else if (upper === 'A') {
      const rx = readNum(), ry = readNum(), rot = readNum(), laf = readNum(), sf = readNum(), x = readNum(), y = readNum();
      out.push(`${fmtSvgNum(rx * sx)},${fmtSvgNum(ry * sy)} ${fmtSvgNum(rot)} ${laf} ${sf} ${fmtSvgNum(x * sx)},${fmtSvgNum(y * sy)}`);
    } else {
      i++;
    }
  }
  return out.join(' ');
}

function scaleSvgElementTag(tag, sx, sy, circleScale) {
  const scaleAttr = (str, name, factor) =>
    str.replace(new RegExp(`\\b${name}="([-+]?\\d*\\.?\\d+)"`, 'g'), (_, v) => `${name}="${fmtSvgNum(parseFloat(v) * factor)}"`);

  if (tag.startsWith('<rect')) {
    let t = scaleAttr(tag, 'x', sx);
    t = scaleAttr(t, 'width', sx);
    t = scaleAttr(t, 'y', sy);
    t = scaleAttr(t, 'height', sy);
    t = scaleAttr(t, 'rx', circleScale);
    t = scaleAttr(t, 'ry', circleScale);
    return t;
  }
  if (tag.startsWith('<circle')) {
    let t = scaleAttr(tag, 'cx', sx);
    t = scaleAttr(t, 'cy', sy);
    t = scaleAttr(t, 'r', circleScale);
    return t;
  }
  if (tag.startsWith('<ellipse')) {
    let t = scaleAttr(tag, 'cx', sx);
    t = scaleAttr(t, 'cy', sy);
    t = scaleAttr(t, 'rx', sx);
    t = scaleAttr(t, 'ry', sy);
    return t;
  }
  if (tag.startsWith('<line')) {
    let t = scaleAttr(tag, 'x1', sx);
    t = scaleAttr(t, 'x2', sx);
    t = scaleAttr(t, 'y1', sy);
    t = scaleAttr(t, 'y2', sy);
    return t;
  }
  if (tag.startsWith('<polygon')) {
    return tag.replace(/\bpoints="([^"]+)"/, (_, pts) => {
      const scaled = pts.trim().split(/\s+/).map((pair) => {
        const [x, y] = pair.split(',').map(parseFloat);
        return `${fmtSvgNum(x * sx)},${fmtSvgNum(y * sy)}`;
      }).join(' ');
      return `points="${scaled}"`;
    });
  }
  if (tag.startsWith('<path')) {
    return tag.replace(/\bd="([^"]+)"/, (_, d) => `d="${scaleSvgPathD(d, sx, sy)}"`);
  }
  return tag;
}

function scaleSvgGroupContent(markup, sx, sy, circleScale) {
  // Handle nested <g transform="translate(tx, ty)..."> sub-mounts first so their
  // anchor moves by (sx, sy) while their local geometry scales uniformly by circleScale.
  const subGroupRe = /<g transform="translate\(([-+]?\d*\.?\d+),\s*([-+]?\d*\.?\d+)\)([^"]*)">([\s\S]*?)<\/g>/g;
  const parts = [];
  let lastIndex = 0;
  let m;
  while ((m = subGroupRe.exec(markup)) !== null) {
    if (m.index > lastIndex) {
      parts.push(markup.slice(lastIndex, m.index).replace(/<(?:rect|circle|ellipse|line|polygon|path)\b[^>]*\/?>/g, (tag) =>
        scaleSvgElementTag(tag, sx, sy, circleScale)
      ));
    }
    const tx = parseFloat(m[1]) * sx;
    const ty = parseFloat(m[2]) * sy;
    const restTransform = m[3] || '';
    const innerScaled = m[4].replace(/<(?:rect|circle|ellipse|line|polygon|path)\b[^>]*\/?>/g, (tag) =>
      scaleSvgElementTag(tag, circleScale, circleScale, circleScale)
    );
    parts.push(`<g transform="translate(${fmtSvgNum(tx)}, ${fmtSvgNum(ty)})${restTransform}">${innerScaled}</g>`);
    lastIndex = subGroupRe.lastIndex;
  }
  if (lastIndex < markup.length) {
    parts.push(markup.slice(lastIndex).replace(/<(?:rect|circle|ellipse|line|polygon|path)\b[^>]*\/?>/g, (tag) =>
      scaleSvgElementTag(tag, sx, sy, circleScale)
    ));
  }
  return parts.join('');
}

function applyBlueprintProportionsToSvg(svgStr, model) {
  const p = BLUEPRINT_PROPORTIONS[model];
  if (!p || (p.hx === 1 && p.hy === 1 && p.ts === 1 && !p.svgShiftX)) return svgStr;

  let result = svgStr;
  if (p.svgViewBox) {
    const vb = p.svgViewBox;
    result = result.replace(/viewBox="[^"]+"/, `viewBox="-${vb} -${vb} ${vb * 2} ${vb * 2}"`);
  }

  const rootMatch = result.match(/<g transform="rotate\(-90\)([^"]*)">/);
  if (!rootMatch) return result;
  const rootOpen = rootMatch[0];
  const rootStart = rootMatch.index;
  const bodyStart = rootStart + rootOpen.length;

  // Find the matching </g> for the root rotate(-90) group
  const gTagRe = /<g\b[^>]*>|<\/g>/g;
  gTagRe.lastIndex = bodyStart;
  let depth = 1;
  let bodyEnd = -1;
  let tm;
  while ((tm = gTagRe.exec(result)) !== null) {
    if (tm[0].startsWith('</g')) {
      depth--;
      if (depth === 0) {
        bodyEnd = tm.index;
        break;
      }
    } else {
      depth++;
    }
  }
  if (bodyEnd < 0) return result;

  const innerBody = result.slice(bodyStart, bodyEnd);
  const turretMarker = '<g transform="rotate(0)">';
  const turretIdx = innerBody.indexOf(turretMarker);

  let transformedInner;
  if (turretIdx >= 0) {
    const hullPart = innerBody.slice(0, turretIdx);
    const turretOpenEnd = turretIdx + turretMarker.length;
    // Find matching </g> for the turret group
    gTagRe.lastIndex = turretOpenEnd;
    let tDepth = 1;
    let turretCloseIdx = -1;
    let tMatch;
    while ((tMatch = gTagRe.exec(innerBody)) !== null) {
      if (tMatch[0].startsWith('</g')) {
        tDepth--;
        if (tDepth === 0) {
          turretCloseIdx = tMatch.index;
          break;
        }
      } else {
        tDepth++;
      }
    }
    const turretInner = turretCloseIdx >= 0 ? innerBody.slice(turretOpenEnd, turretCloseIdx) : innerBody.slice(turretOpenEnd);
    const afterTurret = turretCloseIdx >= 0 ? innerBody.slice(turretCloseIdx) : '';
    const scaledHull = scaleSvgGroupContent(hullPart, p.hx, p.hy, p.hy);
    const scaledTurret = scaleSvgGroupContent(turretInner, p.ts, p.ts, p.ts);
    transformedInner = `${scaledHull}${turretMarker}${scaledTurret}${afterTurret}`;
  } else {
    transformedInner = scaleSvgGroupContent(innerBody, p.hx, p.hy, p.hy);
  }

  let updatedRootOpen = rootOpen;
  if (p.svgShiftX) {
    const existingTrans = rootMatch[1] || '';
    const tMatch = existingTrans.match(/translate\(([-+]?\d*\.?\d+),\s*([-+]?\d*\.?\d+)\)/);
    if (tMatch) {
      const newTx = fmtSvgNum(parseFloat(tMatch[1]) + p.svgShiftX);
      updatedRootOpen = rootOpen.replace(tMatch[0], `translate(${newTx}, ${tMatch[2]})`);
    } else {
      updatedRootOpen = `<g transform="rotate(-90) translate(${fmtSvgNum(p.svgShiftX)}, 0)${existingTrans}">`;
    }
  }

  return result.slice(0, rootStart) + updatedRootOpen + transformedInner + result.slice(bodyEnd);
}

export function getCustomChassisModel(chassis) {
  if (!chassis) return null;
  if (chassis.customModel) return chassis.customModel;
  if (chassis.realTankPhysics?.model) return chassis.realTankPhysics.model;
  if (chassis.realTankPhysics) return 'tiger';
  return null;
}

export function getRealTankMaxExtent(radius) {
  return radius * 2.5;
}

export function getCustomChassisMaxExtent(chassis, radius) {
  const model = getCustomChassisModel(chassis);
  if (model === 'gustav') return radius * 3.75;
  if (model === 'vickers') return radius * 2.15;
  if (model === 'panzer3') return radius * 2.35;
  if (model === 'pz38t') return radius * 2.18;
  if (model === 'bt7') return radius * 2.26;
  if (model === 'm3stuart') return radius * 2.12;
  if (model === 'hago') return radius * 2.10;
  if (model === 'chiha') return radius * 2.48;
  if (model === 'chinu') return radius * 2.58;
  if (model === 'chiri') return radius * 2.90;
  if (model === 'sherman') return radius * 2.32;
  if (model === 't34') return radius * 2.52;
  if (model === 'kv1') return radius * 2.38;
  if (model === 'pershing') return radius * 2.62;
  if (model === 'tiger') return radius * 2.52;
  if (model === 'herrscher') return radius * 2.86;
  if (model === 'is2') return radius * 2.92;
  if (model === 't28') return radius * 3.05;
  if (model) return getRealTankMaxExtent(radius);
  return radius * 1.5;
}

const RAW_TRACK_PROFILES = {
  gustav:    { useHullAngle: true, halfGaugeScale: 0.74,  trackWidthScale: 0.34, rearOffsetScale: 2.08, frontOffsetScale: 1.98 },
  panzer3:   { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.28, rearOffsetScale: 1.18, frontOffsetScale: 1.14 },
  pz38t:     { useHullAngle: true, halfGaugeScale: 0.75,  trackWidthScale: 0.26, rearOffsetScale: 1.13, frontOffsetScale: 1.09 },
  bt7:       { useHullAngle: true, halfGaugeScale: 0.72,  trackWidthScale: 0.25, rearOffsetScale: 1.20, frontOffsetScale: 1.20 },
  m3stuart:  { useHullAngle: true, halfGaugeScale: 0.73,  trackWidthScale: 0.26, rearOffsetScale: 1.12, frontOffsetScale: 1.12 },
  hago:      { useHullAngle: true, halfGaugeScale: 0.71,  trackWidthScale: 0.28, rearOffsetScale: 1.08, frontOffsetScale: 1.06 },
  chiha:     { useHullAngle: true, halfGaugeScale: 0.58,  trackWidthScale: 0.20, rearOffsetScale: 1.42, frontOffsetScale: 1.42 },
  chinu:     { useHullAngle: true, halfGaugeScale: 0.555, trackWidthScale: 0.19, rearOffsetScale: 1.50, frontOffsetScale: 1.46 },
  chiri:     { useHullAngle: true, halfGaugeScale: 0.565, trackWidthScale: 0.19, rearOffsetScale: 1.54, frontOffsetScale: 1.50 },
  sherman:   { useHullAngle: true, halfGaugeScale: 0.74,  trackWidthScale: 0.28, rearOffsetScale: 1.18, frontOffsetScale: 1.20 },
  t34:       { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.30, rearOffsetScale: 1.22, frontOffsetScale: 1.22 },
  vickers:   { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.28, rearOffsetScale: 1.20, frontOffsetScale: 1.16 },
  tiger:     { useHullAngle: true, halfGaugeScale: 0.805, trackWidthScale: 0.32, rearOffsetScale: 1.15, frontOffsetScale: 1.13 },
  kv1:       { useHullAngle: true, halfGaugeScale: 0.77,  trackWidthScale: 0.34, rearOffsetScale: 1.24, frontOffsetScale: 1.24 },
  pershing:  { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.35, rearOffsetScale: 1.22, frontOffsetScale: 1.20 },
  herrscher: { useHullAngle: true, halfGaugeScale: 0.85,  trackWidthScale: 0.33, rearOffsetScale: 1.28, frontOffsetScale: 1.24 },
  is2:       { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.35, rearOffsetScale: 1.24, frontOffsetScale: 1.24 },
  t28:       { useHullAngle: true, halfGaugeScale: 0.92,  trackWidthScale: 0.50, rearOffsetScale: 1.28, frontOffsetScale: 1.28 }
};

export function getTankTrackProfile(chassis) {
  const model = getCustomChassisModel(chassis);
  const raw = RAW_TRACK_PROFILES[model];
  if (!raw) return null;
  const prop = BLUEPRINT_PROPORTIONS[model];
  if (!prop || (prop.hx === 1 && prop.hy === 1)) return { ...raw };
  return {
    useHullAngle: raw.useHullAngle,
    halfGaugeScale: Number((raw.halfGaugeScale * prop.hy).toFixed(4)),
    trackWidthScale: Number((raw.trackWidthScale * prop.hy).toFixed(4)),
    rearOffsetScale: Number((raw.rearOffsetScale * prop.hx).toFixed(4)),
    frontOffsetScale: Number((raw.frontOffsetScale * prop.hx).toFixed(4))
  };
}

const RAW_EXHAUST_PROFILES = {
  vickers:   { pipes: [{ x: -1.36, y: -0.36 }, { x: -1.36, y: 0.36 }], puffScale: 0.90 },
  panzer3:   { pipes: [{ x: -1.35, y: -0.36 }, { x: -1.35, y: 0.36 }], puffScale: 1.00 },
  pz38t:     { pipes: [{ x: -1.24, y: 0.42 }],                         puffScale: 0.96 },
  bt7:       { pipes: [{ x: -1.16, y: -0.25 }, { x: -1.16, y: 0.25 }], puffScale: 0.96 },
  m3stuart:  { pipes: [{ x: -1.20, y: -0.38 }, { x: -1.20, y: 0.38 }], puffScale: 0.94 },
  hago:      { pipes: [{ x: -1.14, y: 0.72 }],                         puffScale: 0.90 },
  chiha:     { pipes: [{ x: -1.42, y: -0.60 }, { x: -1.42, y: 0.60 }], puffScale: 0.96 },
  chinu:     { pipes: [{ x: -1.52, y: -0.56 }, { x: -1.52, y: 0.56 }], puffScale: 1.04 },
  chiri:     { pipes: [{ x: -1.67, y: -0.36 }, { x: -1.67, y: 0.36 }], puffScale: 1.30 },
  sherman:   { pipes: [{ x: -1.26, y: -0.32 }, { x: -1.26, y: 0.32 }], puffScale: 1.02 },
  t34:       { pipes: [{ x: -1.24, y: -0.26 }, { x: -1.24, y: 0.26 }], puffScale: 1.06 },
  kv1:       { pipes: [{ x: -0.84, y: -0.54 }, { x: -0.84, y: 0.54 }], puffScale: 1.12 },
  pershing:  { pipes: [{ x: -1.24, y: -0.18 }, { x: -1.24, y: 0.18 }], puffScale: 1.10 },
  tiger:     { pipes: [{ x: -1.30, y: -0.34 }, { x: -1.30, y: 0.34 }], puffScale: 1.24 },
  herrscher: { pipes: [{ x: -1.42, y: -0.26 }, { x: -1.42, y: 0.26 }], puffScale: 1.38 },
  is2:       { pipes: [{ x: -1.28, y: -0.24 }, { x: -1.28, y: 0.24 }], puffScale: 1.32 },
  t28:       { pipes: [{ x: -1.30, y: -0.34 }, { x: -1.30, y: 0.34 }], puffScale: 1.48 },
  gustav:    { pipes: [{ x: -2.20, y: -0.42 }, { x: -2.20, y: 0.42 }], puffScale: 1.55 }
};

/**
 * Returns local-hull exhaust nozzle positions (relative to tank radius, facing +X)
 * for tracked chassis with visible rear exhaust pipes.
 */
export function getTankExhaustProfile(chassis) {
  const model = getCustomChassisModel(chassis);
  const raw = RAW_EXHAUST_PROFILES[model];
  if (!raw) return null;
  const prop = BLUEPRINT_PROPORTIONS[model];
  const hx = prop ? prop.hx : 1;
  const hy = prop ? prop.hy : 1;
  return {
    pipes: raw.pipes.map((p) => ({
      x: Number((p.x * hx).toFixed(4)),
      y: Number((p.y * hy).toFixed(4))
    })),
    puffScale: raw.puffScale
  };
}

/**
 * Draws the Tiger I top-down in a clean, bold Diep.io geometric style with
 * independent tracked hull and rotating horseshoe turret.
 */
export function drawRealTankChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const bowCannonRecoilPx = (opts.bowCannonRecoil || 0) * (r / 25);
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const bowCannonWorldAngle = Number.isFinite(opts.bowCannonAngle) ? opts.bowCannonAngle : (hullAngle || 0);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  // Classic Diep.io barrel & hardware palette
  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.05), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.15);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.15);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.tiger;

  // =========================================================================
  // 1. ARMORED HULL & TRACKS (rotated by hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.14 * r;
  const hullFrontX = 1.02 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.82 * r;
  const trackRearX = -1.24 * r;
  const trackFrontX = 1.22 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.99 * r;
  const trackInnerY = 0.62 * r;
  const trackW = trackOuterY - trackInnerY;

  // --- Exposed Wide Tiger Tracks with Clean Animated Treads ---
  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.06);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.22);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.055);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // --- Twin Rear Exhaust Pipes & Muffler Shrouds ---
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const ey = side * 0.34 * r;
    roundRectPath(ctx, hullRearX - 0.16 * r, ey - 0.068 * r, 0.22 * r, 0.136 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, hullRearX - 0.07 * r, ey - 0.105 * r, 0.12 * r, 0.21 * r, r * 0.04);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // --- Full-Length Armored Side Track Covers / Fenders (Eisenwolf / Tiger I) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  const fenderOuterY = 0.94 * r;
  const fenderRearX = -1.16 * r;
  const fenderFrontX = 1.15 * r;
  const fenderW = fenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -fenderOuterY : (hullHalfW - 0.04 * r);
    // Main flat fender slab covering the track deck
    roundRectPath(ctx, fenderRearX, fy, fenderFrontX - fenderRearX, fenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Angled front mudguard flap crease
    const fTipY = side < 0 ? -fenderOuterY : fenderOuterY;
    const fInY = side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r);
    ctx.beginPath();
    ctx.moveTo(0.94 * r, fy + (side < 0 ? r * 0.01 : fenderW - r * 0.01));
    ctx.lineTo(1.13 * r, fy + (side < 0 ? r * 0.01 : fenderW - r * 0.01));
    ctx.lineTo(1.13 * r, fInY);
    ctx.lineTo(0.94 * r, fInY);
    ctx.closePath();
    fillDarkPlate();
    ctx.stroke();

    // Crisp side skirt panel division seams
    ctx.beginPath();
    for (const sx of [-0.68, -0.22, 0.24, 0.68]) {
      ctx.moveTo(sx * r, fTipY);
      ctx.lineTo(sx * r, fInY);
    }
    ctx.lineWidth = Math.max(0.85, barrelStrokeW * 0.62);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // --- Bow Hull Auto Cannon (front-right glacis, pivots on hullAngle) ---
  const bowMgX = hullFrontX - 0.01 * r;
  const bowMgY = 0.27 * r;
  const bowRelAngle = Math.atan2(
    Math.sin(bowCannonWorldAngle - (hullAngle || 0)),
    Math.cos(bowCannonWorldAngle - (hullAngle || 0))
  );
  const bowRecoilShift = Math.min(r * 0.11, Math.max(0, bowCannonRecoilPx));

  ctx.save();
  ctx.translate(bowMgX, bowMgY);
  ctx.rotate(bowRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -0.02 * r - bowRecoilShift, -0.055 * r, 0.33 * r, 0.11 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Boxy Eisenwolf Armored Hull ---
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.07);
  ctx.fill();
  ctx.stroke();

  // --- Front Glacis Plate Band & Driver's Hatch ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.72 * r, -hullHalfW + r * 0.035, 0.27 * r, hullHalfW * 2 - r * 0.07, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  roundRectPath(ctx, 0.44 * r, -0.49 * r, 0.25 * r, 0.24 * r, r * 0.07);
  fillDarkPlate();
  ctx.stroke();

  // --- Rear Engine Deck Plate ---
  roundRectPath(ctx, hullRearX + 0.06 * r, -0.71 * r, 0.56 * r, 1.42 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // --- Twin Rear Engine Radiator Vents with Louver Slats ---
  const ventX = hullRearX + 0.12 * r;
  const ventW = 0.42 * r;
  const ventH = 0.30 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const vy = side < 0 ? -0.64 * r : 0.34 * r;
    roundRectPath(ctx, ventX, vy, ventW, ventH, r * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 2; i++) {
      const ly = vy + (ventH * i) / 3;
      ctx.moveTo(ventX + r * 0.03, ly);
      ctx.lineTo(ventX + ventW - r * 0.03, ly);
    }
    ctx.stroke();
  }

  // --- Twin Circular Cooling Fan Grilles (between rear radiator vents) ---
  for (const side of [-1, 1]) {
    const fy = side * 0.155 * r;
    ctx.beginPath();
    ctx.arc(hullRearX + 0.33 * r, fy, 0.125 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hullRearX + 0.33 * r, fy, 0.05 * r, 0, Math.PI * 2);
    ctx.fillStyle = trackCleat;
    ctx.fill();
    ctx.stroke();
  }

  // --- Clean Circular Bow Ball-Mount Cap (drawn over front glacis seam) ---
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(bowMgX, bowMgY, 0.105 * r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- Subtle Dark Turret Ring Collar ---
  ctx.beginPath();
  ctx.arc(0, 0, 0.65 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING TIGER TURRET & 8.8 CM GUN (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- 8.8 cm Main Cannon (classic Diep.io gray gun + Tiger muzzle brake) ---
  const recoilShift = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.50 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.36 * r, -0.08 * r, 1.46 * r, 0.16 * r);
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.125 * r, 0.42 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Iconic blocky Tiger muzzle brake
  const mbX = gunBaseX + 1.76 * r;
  roundRectPath(ctx, mbX, -0.125 * r, 0.30 * r, 0.25 * r, r * 0.045);
  ctx.fill();
  ctx.stroke();

  // Crisp muzzle brake center band
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.125 * r, -0.095 * r, 0.055 * r, 0.19 * r);

  // --- Coaxial MG-34 Barrel (heat-tinted under sustained fire) ---
  const coaxRecoil = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.52 * r - coaxRecoil;
  const coaxY = 0.22 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.04 * r, 0.42 * r, 0.08 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rear Turret Stowage Bin (solid bold Rommelkiste silhouette) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(-0.52 * r, -0.35 * r);
  ctx.lineTo(-0.80 * r, -0.25 * r);
  ctx.lineTo(-0.80 * r, 0.25 * r);
  ctx.lineTo(-0.52 * r, 0.35 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // --- Iconic Horseshoe / U-Shaped Tiger I Turret ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.49 * r, -0.40 * r);
  ctx.lineTo(0.18 * r, -0.565 * r);
  ctx.arc(0, 0, 0.595 * r, -Math.PI * 0.40, Math.PI * 0.40, true);
  ctx.lineTo(0.49 * r, 0.40 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // --- Loader's Round Roof Hatch ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.arc(0.06 * r, 0.27 * r, 0.12 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // --- Bold Solid Front Gun Mantlet ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.92;
  roundRectPath(ctx, 0.46 * r, -0.43 * r, 0.16 * r, 0.86 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();

  // --- Commander's Cupola Auto Turret (classic Diep.io Auto-Turret look) ---
  const cupX = -0.20 * r;
  const cupY = -0.27 * r;
  const cupMountR = 0.145 * r;
  const cupolaRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (turretAngle || 0)),
    Math.cos(cupolaWorldAngle - (turretAngle || 0))
  );
  const cupolaRecoilShift = Math.min(r * 0.11, Math.max(0, cupolaRecoilPx));

  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupolaRelAngle);

  // Auto-turret barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.rect(0.02 * r - cupolaRecoilShift, -0.055 * r, 0.29 * r, 0.11 * r);
  ctx.fill();
  ctx.stroke();

  // Diep-style round auto-turret cap
  ctx.beginPath();
  ctx.arc(0, 0, cupMountR, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.95;
  ctx.stroke();

  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Tiger I for Shop/UI cards.
 */
export function buildRealTankSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.05 } : { turretLighten: 0.05 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-34" y="-10.5" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-34" y="7.1" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-32" y="-26" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
        <rect x="-32" y="16" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
        <rect x="-30" y="-24.6" width="59.8" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="24.2" y="-24.6" width="5.2" height="4.2" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-17.5" y1="-24.4" x2="-17.5" y2="-20.2" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-5.6" y1="-24.4" x2="-5.6" y2="-20.2" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="6.2" y1="-24.4" x2="6.2" y2="-20.2" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="17.6" y1="-24.4" x2="17.6" y2="-20.2" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-30" y="19.8" width="59.8" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="24.2" y="20.4" width="5.2" height="4.2" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-17.5" y1="20.2" x2="-17.5" y2="24.4" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-5.6" y1="20.2" x2="-5.6" y2="24.4" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="6.2" y1="20.2" x2="6.2" y2="24.4" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="17.6" y1="20.2" x2="17.6" y2="24.4" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="25" y="5.2" width="9" height="3.6" rx="1" fill="#999999" stroke="#555555" stroke-width="1.8"/>
        <rect x="-30" y="-21" width="56" height="42" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
        <rect x="18" y="-20" width="7" height="40" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="11" y="-12.5" width="6" height="5.8" rx="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-28.5" y="-18" width="14.5" height="36" rx="1.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-26.5" y="-16" width="10.5" height="7.5" rx="1.2" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <rect x="-26.5" y="8.5" width="10.5" height="7.5" rx="1.2" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <circle cx="-21" cy="-3.9" r="3.1" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <circle cx="-21" cy="3.9" r="3.1" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <path d="M 25.5,4.2 A 2.8 2.8 0 0 1 25.5,9.8 Z" fill="#999999" stroke="#555555" stroke-width="1.6"/>
        <circle cx="0" cy="0" r="16.5" fill="#464a50" stroke="#383b40" stroke-width="1.8"/>
        <g transform="rotate(0)">
          <rect x="22" y="-2.2" width="38" height="4.4" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="13" y="-3.4" width="12" height="6.8" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="58" y="-3.5" width="8.5" height="7" rx="1.4" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="13" y="4.5" width="11" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.5"/>
          <path d="M -13,-9 L -21,-6.5 L -21,6.5 L -13,9 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M 13,-10 L 5,-14.5 A 15.5 15.5 0 1 0 5,14.5 L 13,10 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.6"/>
          <circle cx="1.5" cy="7.0" r="3.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="12" y="-11" width="4.4" height="22" rx="1.5" fill="${hullMid}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-5" y="-8.4" width="8.5" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.6"/>
          <circle cx="-5.2" cy="-6.8" r="4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'tiger');
}

/**
 * Draws the Reinhard heavy railway siege carriage top-down in a clean, bold
 * Diep.io geometric style matching the Otherworld line: twin railway bogies,
 * twin rear exhaust pipes with muffler shrouds, front cheek plates, rear
 * slatted cooling vents, simple rail-equipped loading bay, clean stepped
 * heavy cannon, and four flank twin auto turrets.
 */
export function drawGustavChassis(ctx, x, y, radius, angle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 40);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = Math.min(r * 0.65, Math.max(0, (opts.mainRecoil || 0) * (r / 25)));
  const strokeWidth = opts.strokeWidth ?? Math.max(1.8, Math.min(4.0, r * 0.068));
  const barrelStrokeW = Math.max(1.4, strokeWidth * 0.88);
  const centerVisual = Boolean(opts.centerVisual);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const bayFill = applyTint('#464a50', detailFlash);
  const ventFill = applyTint('#3d4147', detailFlash);
  const railFill = applyTint('#7b818a', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.9);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.9);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.19)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (centerVisual) {
    // Shift elongated visual bounding box so previews center cleanly in cards
    ctx.translate(-0.60 * r, 0);
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // =========================================================================
  // 1. TWIN REAR EXHAUST PIPES & PARALLEL RAILWAY BOGIES
  // =========================================================================
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const ey = side * 0.42 * r;
    roundRectPath(ctx, -2.20 * r, ey - 0.068 * r, 0.26 * r, 0.136 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -2.10 * r, ey - 0.102 * r, 0.14 * r, 0.204 * r, r * 0.04);
    ctx.fill();
    ctx.stroke();
  }

  const drawBogieStrip = (sideSign, phasePx) => {
    const yInner = sideSign < 0 ? -0.98 * r : 0.50 * r;
    const bogieW = 0.48 * r;
    const spacing = r * 0.21;
    const axleW = Math.max(1.4, r * 0.055);
    const wrapped = ((phasePx % spacing) + spacing) % spacing;

    // Front protruding bogie (+1.32r to +2.04r)
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, 1.32 * r, yInner, 0.72 * r, bogieW, r * 0.05);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, 1.36 * r, yInner + 0.04 * r, 0.64 * r, bogieW - 0.08 * r, r * 0.03);
    ctx.clip();
    ctx.fillStyle = trackCleat;
    for (let tx = 1.32 * r - spacing + wrapped; tx < 2.08 * r; tx += spacing) {
      ctx.fillRect(tx, yInner + 0.055 * r, axleW, bogieW - 0.11 * r);
    }
    ctx.restore();

    // Rear protruding bogie (-2.14r to -1.78r)
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, -2.14 * r, yInner + 0.015 * r, 0.36 * r, bogieW - 0.03 * r, r * 0.05);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, -2.11 * r, yInner + 0.05 * r, 0.30 * r, bogieW - 0.10 * r, r * 0.03);
    ctx.clip();
    ctx.fillStyle = trackCleat;
    for (let tx = -2.16 * r - spacing + wrapped; tx < -1.74 * r; tx += spacing) {
      ctx.fillRect(tx, yInner + 0.065 * r, axleW, bogieW - 0.13 * r);
    }
    ctx.restore();
  };

  drawBogieStrip(-1, trackOffsetL);
  drawBogieStrip(1, trackOffsetR);

  // =========================================================================
  // 2. ELONGATED PLAYER-COLORED CARRIAGE DECK (Clean Balanced Detailing)
  // =========================================================================
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-2.02 * r, -1.02 * r);
  ctx.lineTo(1.38 * r, -1.02 * r);
  ctx.lineTo(1.38 * r, -0.50 * r);
  ctx.lineTo(0.76 * r, -0.50 * r);
  ctx.lineTo(0.76 * r, 0.50 * r);
  ctx.lineTo(1.38 * r, 0.50 * r);
  ctx.lineTo(1.38 * r, 1.02 * r);
  ctx.lineTo(-2.02 * r, 1.02 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sloped front cheek bands on each forward arm
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.99 * r : 0.53 * r;
    roundRectPath(ctx, 1.08 * r, fy, 0.28 * r, 0.46 * r, r * 0.04);
    fillMidPlate();
    ctx.stroke();
  }

  // Rear engine deck plate
  roundRectPath(ctx, -1.96 * r, -0.96 * r, 0.30 * r, 1.92 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Twin clean shaded side spine bars
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const gy = side < 0 ? -0.88 * r : 0.60 * r;
    roundRectPath(ctx, -1.88 * r, gy, 2.94 * r, 0.28 * r, r * 0.045);
    fillDarkPlate();
    ctx.stroke();

    // Rear slatted cooling vent
    const vx = -1.90 * r;
    const vy = side < 0 ? -0.86 * r : 0.62 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.78;
    roundRectPath(ctx, vx, vy, 0.22 * r, 0.24 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 2; s++) {
      const sy = vy + (0.24 * r * s) / 3;
      ctx.moveTo(vx + 0.035 * r, sy);
      ctx.lineTo(vx + 0.185 * r, sy);
    }
    ctx.lineWidth = Math.max(1.0, r * 0.034);
    ctx.stroke();
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.85;
  }

  // Recessed dark rear loading bay with twin simple ammo rails & cradle
  ctx.fillStyle = bayFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  roundRectPath(ctx, -1.72 * r, -0.44 * r, 1.06 * r, 0.88 * r, r * 0.05);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = railFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.65);
  for (const side of [-1, 1]) {
    ctx.fillRect(-1.64 * r, side * 0.22 * r - 0.032 * r, 0.90 * r, 0.064 * r);
    ctx.strokeRect(-1.64 * r, side * 0.22 * r - 0.032 * r, 0.90 * r, 0.064 * r);
  }

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.40 * r, -0.19 * r, 0.48 * r, 0.38 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  // =========================================================================
  // 3. WIDE STEPPED RAILWAY SIEGE CANNON (Clean Diep Gray)
  // =========================================================================
  const rx = -mainRecoilPx;

  // Twin slim flanking recoil dampers
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, -0.06 * r, -0.50 * r, 0.92 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.06 * r, 0.38 * r, 0.92 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Outer rifled gun tube (extends to +3.36r; mouth spans ±0.34r = 0.68r wide)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(1.66 * r + rx, -0.36 * r);
  ctx.lineTo(3.36 * r + rx, -0.34 * r);
  ctx.lineTo(3.36 * r + rx, 0.34 * r);
  ctx.lineTo(1.66 * r + rx, 0.36 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Single muzzle collar band
  roundRectPath(ctx, 3.16 * r + rx, -0.365 * r, 0.20 * r, 0.73 * r, r * 0.04);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.stroke();

  // Mid-barrel stepped jacket
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.28 * r + rx, -0.415 * r);
  ctx.lineTo(1.70 * r + rx, -0.375 * r);
  ctx.lineTo(1.70 * r + rx, 0.375 * r);
  ctx.lineTo(0.28 * r + rx, 0.415 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Single mid-tube collar band
  roundRectPath(ctx, 1.50 * r + rx, -0.40 * r, 0.22 * r, 0.80 * r, r * 0.04);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();

  // Clean breech block
  roundRectPath(ctx, -0.46 * r + rx, -0.40 * r, 0.80 * r, 0.80 * r, r * 0.05);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();

  // =========================================================================
  // 4. FOUR FLANK TWIN AUTO TURRETS (Clean Shielded Style)
  // =========================================================================
  const barbetteFill = applyTint('#6f757d', detailFlash);
  const drawSideTwinAutoTurret = (mountX, sideSign, worldAimAngle, recoil0, recoil1) => {
    const mountY = sideSign * 0.74 * r;
    const defaultAngle = (angle || 0) + sideSign * (Math.PI * 0.5);
    const resolvedAim = Number.isFinite(worldAimAngle) ? worldAimAngle : defaultAngle;
    const relAim = Math.atan2(
      Math.sin(resolvedAim - (angle || 0)),
      Math.cos(resolvedAim - (angle || 0))
    );

    const bWidth = 0.132 * r;
    const bLen = 0.34 * r;
    const bYOff = 0.084 * r;
    const turretR = 0.178 * r;
    const barbetteR = 0.215 * r;
    const shieldFrontX = 0.10 * r;
    const sleeveEnd = 0.185 * r;
    const r0 = Math.min(bLen * 0.38, Math.max(0, (recoil0 || 0) * (r / 25)));
    const r1 = Math.min(bLen * 0.38, Math.max(0, (recoil1 || 0) * (r / 25)));

    ctx.save();
    ctx.translate(mountX, mountY);

    ctx.beginPath();
    ctx.arc(0, 0, barbetteR, 0, Math.PI * 2);
    ctx.fillStyle = barbetteFill;
    ctx.fill();
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.8;
    ctx.stroke();

    ctx.rotate(relAim);

    const drawTurretBarrel = (yCenter, recoilPx) => {
      const len = Math.max(shieldFrontX + 0.05 * r, bLen - recoilPx);
      const yTop = yCenter - bWidth * 0.5;
      ctx.fillStyle = gunFill;
      ctx.strokeStyle = gunStroke;
      ctx.lineWidth = barrelStrokeW * 0.85;
      ctx.beginPath();
      ctx.rect(0, yTop, len, bWidth);
      ctx.fill();
      ctx.stroke();

      const sEnd = Math.min(len, sleeveEnd - recoilPx * 0.25);
      if (sEnd > shieldFrontX + 0.015 * r) {
        ctx.fillStyle = gunDarkFill;
        ctx.beginPath();
        ctx.rect(shieldFrontX - 0.01 * r, yTop, sEnd - (shieldFrontX - 0.01 * r), bWidth);
        ctx.fill();
        ctx.stroke();
      }
    };

    drawTurretBarrel(-bYOff, r0);
    drawTurretBarrel(bYOff, r1);

    ctx.beginPath();
    ctx.arc(0, 0, turretR, Math.PI * 0.5, Math.PI * 1.5);
    ctx.lineTo(shieldFrontX, -turretR);
    ctx.lineTo(shieldFrontX, turretR);
    ctx.closePath();
    ctx.fillStyle = gunFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.9;
    ctx.stroke();

    ctx.restore();
  };

  drawSideTwinAutoTurret(0.44 * r, -1, opts.leftTurretAngle, opts.leftRecoil0, opts.leftRecoil1);
  drawSideTwinAutoTurret(0.44 * r, 1, opts.rightTurretAngle, opts.rightRecoil0, opts.rightRecoil1);
  drawSideTwinAutoTurret(-1.24 * r, -1, opts.rearLeftTurretAngle, opts.rearLeftRecoil0, opts.rearLeftRecoil1);
  drawSideTwinAutoTurret(-1.24 * r, 1, opts.rearRightTurretAngle, opts.rearRightRecoil0, opts.rearRightRecoil1);

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of Reinhard
 * for Shop/UI cards matching its balanced in-game detailing.
 */
export function buildGustavSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullMid, hullDark, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-66 -66 132 132" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90) translate(-10.5, 0)">
        <rect x="-39.6" y="-8.8" width="4.7" height="2.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-37.8" y="-9.5" width="2.5" height="3.8" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-39.6" y="6.4" width="4.7" height="2.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-37.8" y="5.7" width="2.5" height="3.8" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="23.8" y="-17.6" width="13.0" height="8.6" rx="1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="23.8" y="9.0" width="13.0" height="8.6" rx="1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-38.5" y="-17.3" width="6.6" height="8.2" rx="1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-38.5" y="9.1" width="6.6" height="8.2" rx="1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <path d="M -36.4,-18.4 L 24.8,-18.4 L 24.8,-9.0 L 13.7,-9.0 L 13.7,9.0 L 24.8,9.0 L 24.8,18.4 L -36.4,18.4 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="19.4" y="-17.8" width="5.0" height="8.3" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="19.4" y="9.5" width="5.0" height="8.3" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-35.3" y="-17.3" width="5.4" height="34.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-33.8" y="-15.8" width="52.9" height="5.0" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="-33.8" y="10.8" width="52.9" height="5.0" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="-34.2" y="-15.5" width="4.0" height="4.3" rx="0.5" fill="#3d4147" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-34.2" y="11.2" width="4.0" height="4.3" rx="0.5" fill="#3d4147" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-31.0" y="-7.9" width="19.1" height="15.8" rx="1" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <rect x="-29.5" y="-4.5" width="16.2" height="1.2" fill="#7b818a" stroke="#383b40" stroke-width="0.9"/>
        <rect x="-29.5" y="3.3" width="16.2" height="1.2" fill="#7b818a" stroke="#383b40" stroke-width="0.9"/>
        <rect x="-25.2" y="-3.4" width="8.6" height="6.8" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-1.1" y="-9.0" width="16.6" height="2.2" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.4"/>
        <rect x="-1.1" y="6.8" width="16.6" height="2.2" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.4"/>
        <polygon points="29.9,-6.5 60.5,-6.1 60.5,6.1 29.9,6.5" fill="#999999" stroke="#555555" stroke-width="1.9"/>
        <rect x="56.9" y="-6.6" width="3.6" height="13.2" rx="0.8" fill="#999999" stroke="#555555" stroke-width="1.7"/>
        <polygon points="5.0,-7.5 30.6,-6.8 30.6,6.8 5.0,7.5" fill="#999999" stroke="#555555" stroke-width="1.9"/>
        <rect x="27.0" y="-7.2" width="4.0" height="14.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
        <rect x="-8.3" y="-7.2" width="14.4" height="14.4" rx="1.0" fill="#848484" stroke="#555555" stroke-width="1.9"/>
        <g transform="translate(7.9, -13.3) rotate(-90)">
          <circle cx="0" cy="0" r="3.9" fill="#6f757d" stroke="#383b40" stroke-width="1.3"/>
          <rect x="0" y="-2.7" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="0" y="0.3" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="1.6" y="-2.7" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="1.6" y="0.3" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <path d="M 1.8,-3.2 L 0,-3.2 A 3.2,3.2 0 0 0 0,3.2 L 1.8,3.2 Z" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        </g>
        <g transform="translate(7.9, 13.3) rotate(90)">
          <circle cx="0" cy="0" r="3.9" fill="#6f757d" stroke="#383b40" stroke-width="1.3"/>
          <rect x="0" y="-2.7" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="0" y="0.3" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="1.6" y="-2.7" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="1.6" y="0.3" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <path d="M 1.8,-3.2 L 0,-3.2 A 3.2,3.2 0 0 0 0,3.2 L 1.8,3.2 Z" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        </g>
        <g transform="translate(-22.3, -13.3) rotate(-90)">
          <circle cx="0" cy="0" r="3.9" fill="#6f757d" stroke="#383b40" stroke-width="1.3"/>
          <rect x="0" y="-2.7" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="0" y="0.3" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="1.6" y="-2.7" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="1.6" y="0.3" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <path d="M 1.8,-3.2 L 0,-3.2 A 3.2,3.2 0 0 0 0,3.2 L 1.8,3.2 Z" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        </g>
        <g transform="translate(-22.3, 13.3) rotate(90)">
          <circle cx="0" cy="0" r="3.9" fill="#6f757d" stroke="#383b40" stroke-width="1.3"/>
          <rect x="0" y="-2.7" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="0" y="0.3" width="6.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <rect x="1.6" y="-2.7" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="1.6" y="0.3" width="1.7" height="2.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <path d="M 1.8,-3.2 L 0,-3.2 A 3.2,3.2 0 0 0 0,3.2 L 1.8,3.2 Z" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `;
}

/**
 * Draws the Vickers 6-Ton Type B top-down in a clean, bold Diep.io geometric
 * style matching Tiger: narrow outer tracks, elongated hull with raised
 * fighting compartment, port-side driver hood, louvered rear engine deck,
 * circular turret with tapered rear bustle, offset 47mm cannon, and coax MG.
 */
export function drawVickersChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  // Classic Diep.io barrel & hardware palette (matching Tiger)
  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.05), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  // =========================================================================
  // 1. ELONGATED HULL & NARROW OUTER TRACKS (rotated by hullAngle)
  // =========================================================================
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.vickers;

  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.22 * r;
  const hullFrontX = 1.18 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.72 * r;
  const trackRearX = -1.28 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.90 * r;
  const trackInnerY = 0.62 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.21);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Rear exhaust pipes & muffler (protruding neatly from tail)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, hullRearX - 0.14 * r, side * 0.36 * r - 0.06 * r, 0.20 * r, 0.12 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Side track covers / flat mudguard fenders (Jackal / Vickers 6-Ton)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  const vFenderOuterY = 0.86 * r;
  const vFenderRearX = -1.24 * r;
  const vFenderFrontX = 1.22 * r;
  const vFenderW = vFenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -vFenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, vFenderRearX, fy, vFenderFrontX - vFenderRearX, vFenderW, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Rounded front & rear fender tip creases
    ctx.beginPath();
    ctx.moveTo(0.96 * r, fy + r * 0.01);
    ctx.lineTo(0.96 * r, fy + vFenderW - r * 0.01);
    ctx.moveTo(-0.96 * r, fy + r * 0.01);
    ctx.lineTo(-0.96 * r, fy + vFenderW - r * 0.01);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
    ctx.stroke();

    // Small center fender stowage box
    ctx.lineWidth = barrelStrokeW * 0.72;
    roundRectPath(ctx, -0.30 * r, side < 0 ? -0.835 * r : 0.715 * r, 0.56 * r, 0.12 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Main player-colored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.065);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.88 * r, -hullHalfW + r * 0.03, 0.28 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Raised fighting compartment box (subtle mid shade)
  roundRectPath(ctx, -0.56 * r, -0.62 * r, 1.04 * r, 1.24 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Port-side (left / -Y) driver's hood box & starboard inspection hatch
  roundRectPath(ctx, 0.26 * r, -0.52 * r, 0.30 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();

  roundRectPath(ctx, 0.54 * r, 0.24 * r, 0.22 * r, 0.24 * r, r * 0.06);
  fillDarkPlate();
  ctx.stroke();

  // Rear engine deck frame
  roundRectPath(ctx, -1.16 * r, -0.64 * r, 0.58 * r, 1.28 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Rear engine louver vent behind turret
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  roundRectPath(ctx, -1.06 * r, -0.34 * r, 0.42 * r, 0.56 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.0, r * 0.038);
  ctx.beginPath();
  for (let i = 1; i <= 3; i++) {
    const lx = -1.06 * r + (0.42 * r * i) / 4;
    ctx.moveTo(lx, -0.30 * r);
    ctx.lineTo(lx, 0.18 * r);
  }
  ctx.stroke();

  // Small rear-left corner intake box & rear-right fuel cap
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.14 * r, -0.60 * r, 0.22 * r, 0.22 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-0.88 * r, 0.42 * r, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();

  // Subtle dark turret ring collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.53 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING VICKERS TURRET, 47MM GUN & COAX MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Offset 47mm QF 3-Pounder Main Cannon (starboard / +Y, tip at 1.68r) ---
  const recoilShift = Math.min(r * 0.26, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.42 * r - recoilShift;
  const mainY = 0.152 * r;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.26 * r, mainY - 0.068 * r, 1.00 * r, 0.136 * r);
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, mainY - 0.105 * r, 0.30 * r, 0.21 * r);
  ctx.fill();
  ctx.stroke();

  // Subtle muzzle collar band
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, gunBaseX + 1.15 * r, mainY - 0.085 * r, 0.11 * r, 0.17 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial Vickers Water-Cooled MG (port / -Y, tip at 1.04r) ---
  const coaxRecoil = Math.min(r * 0.12, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.42 * r - coaxRecoil;
  const coaxY = -0.128 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.042 * r, 0.62 * r, 0.084 * r);
  ctx.fill();
  ctx.stroke();

  // --- Tapered Rear Bustle Extension ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.92;
  ctx.beginPath();
  ctx.moveTo(-0.34 * r, -0.34 * r);
  ctx.lineTo(-0.88 * r, -0.22 * r);
  ctx.lineTo(-0.88 * r, 0.22 * r);
  ctx.lineTo(-0.34 * r, 0.34 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // --- Circular Main Turret Drum ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.arc(0, 0, 0.50 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // --- Detailed Top Roof Hatch Cue ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.10 * r, 0, 0.24 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.10 * r, 0, 0.155 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- Flat Front Gun Mantlet ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  roundRectPath(ctx, 0.40 * r, -0.25 * r, 0.15 * r, 0.54 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Vickers 6-Ton
 * Type B for Shop/UI cards.
 */
export function buildVickersSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.05 } : { turretLighten: 0.05 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-62 -62 124 124" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-29.9" y="-9.2" width="4.4" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.9" y="6.6" width="4.4" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-28.2" y="-19.8" width="55.4" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.2" y="13.6" width="55.4" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="-18.9" width="54.1" height="4.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-21.1" y1="-18.7" x2="-21.1" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="21.1" y1="-18.7" x2="21.1" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-6.6" y="-18.4" width="12.3" height="2.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-27.3" y="14.9" width="54.1" height="4.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-21.1" y1="15.1" x2="-21.1" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="21.1" y1="15.1" x2="21.1" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-6.6" y="15.8" width="12.3" height="2.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-26.8" y="-15.8" width="52.8" height="31.6" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="19.4" y="-15.2" width="6.2" height="30.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-12.3" y="-13.6" width="22.9" height="27.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
        <rect x="5.7" y="-11.4" width="6.6" height="6.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="11.9" y="5.3" width="4.8" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-25.5" y="-14.1" width="12.8" height="28.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-23.3" y="-7.5" width="9.2" height="12.3" rx="1.0" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <rect x="-25.1" y="-13.2" width="4.8" height="4.8" rx="0.8" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <circle cx="-19.4" cy="9.2" r="2.3" fill="#848484" stroke="#383b40" stroke-width="1.3"/>
        <circle cx="0" cy="0" r="11.7" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="rotate(0)">
          <rect x="15.0" y="1.8" width="22.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.2" y="1.0" width="6.6" height="4.6" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="34.5" y="1.5" width="2.4" height="3.7" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.5"/>
          <rect x="9.2" y="-3.7" width="13.6" height="1.9" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -7.5,-7.5 L -19.4,-4.8 L -19.4,4.8 L -7.5,7.5 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.0"/>
          <circle cx="0" cy="0" r="11.0" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.3"/>
          <circle cx="-2.2" cy="0" r="5.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-2.2" cy="0" r="3.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="8.8" y="-5.5" width="3.3" height="11.9" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'vickers');
}

/**
 * Draws the Panzer III Ausf. L/M top-down in a clean, bold Diep.io geometric
 * style matching Tiger: narrow-medium outer tracks, boxy hull with twin rear
 * vents, angular chamfered central turret, rear stowage bin, circular cupola,
 * spaced front mantlet bar, long centered main cannon, and coaxial MG.
 */
export function drawPanzer3Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  // Classic Diep.io barrel & hardware palette (matching Tiger)
  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.05), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  // =========================================================================
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.panzer3;

  // 1. BOXY PANZER III HULL & OUTER TRACKS (rotated by hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.20 * r;
  const hullFrontX = 1.12 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.72 * r;
  const trackRearX = -1.26 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.90 * r;
  const trackInnerY = 0.62 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.21);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Twin protruding rear exhaust pipes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, hullRearX - 0.15 * r, side * 0.36 * r - 0.062 * r, 0.21 * r, 0.124 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length side track covers / fenders (Stahlfuchs / Panzer III)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  const p3FenderOuterY = 0.86 * r;
  const p3FenderRearX = -1.23 * r;
  const p3FenderFrontX = 1.21 * r;
  const p3FenderW = p3FenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -p3FenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, p3FenderRearX, fy, p3FenderFrontX - p3FenderRearX, p3FenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Dark hinged front mudguard flap
    roundRectPath(ctx, 0.99 * r, side < 0 ? -0.855 * r : (hullHalfW - 0.02 * r), 0.21 * r, p3FenderW - r * 0.025, r * 0.04);
    fillDarkPlate();
    ctx.stroke();

    // Fender bracing ribs / tool clamps
    ctx.beginPath();
    for (const sx of [-0.88, -0.36, 0.16, 0.66]) {
      ctx.moveTo(sx * r, side < 0 ? -p3FenderOuterY : p3FenderOuterY);
      ctx.lineTo(sx * r, side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r));
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Main player-colored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.065);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.84 * r, -hullHalfW + r * 0.03, 0.26 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Twin front driver / radio operator hatches
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.50 * r, side * 0.33 * r - 0.11 * r, 0.22 * r, 0.22 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();
  }

  // Raised fighting compartment deck (subtle mid shade)
  roundRectPath(ctx, -0.56 * r, -0.62 * r, 1.00 * r, 1.24 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Rear engine deck plate
  roundRectPath(ctx, -1.14 * r, -0.64 * r, 0.56 * r, 1.28 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Clean twin rear engine louver vents with slats
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const vy = side < 0 ? -0.60 * r : 0.32 * r;
    roundRectPath(ctx, -1.08 * r, vy, 0.38 * r, 0.28 * r, r * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 2; i++) {
      const ly = vy + (0.28 * r * i) / 3;
      ctx.moveTo(-1.05 * r, ly);
      ctx.lineTo(-0.73 * r, ly);
    }
    ctx.stroke();
  }

  // Center rear engine access hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.02 * r, -0.18 * r, 0.34 * r, 0.36 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();

  // Subtle dark turret ring collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  // --- Forward Bow Hull Ball-Mount Auto Cannon (x = 0.98r, y = 0.34r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.98 * r, 0.34 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(0.05 * r - bowRecoilShift, -0.052 * r, 0.30 * r, 0.104 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.135 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING PANZER III TURRET & LONG MAIN GUN (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long Centered Main Cannon (blueprint L/60 overhang) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.44 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.24 * r, -0.058 * r, 1.50 * r, 0.116 * r);
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.095 * r, 0.28 * r, 0.19 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial MG (right side / +Y, tip at 0.88r matching config) ---
  const coaxRecoil = Math.min(r * 0.12, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.44 * r - coaxRecoil;
  const coaxY = 0.14 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.44 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rear Rounded Stowage Bin (Rommelkiste) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.32 * r);
  ctx.lineTo(-0.80 * r, -0.26 * r);
  ctx.quadraticCurveTo(-0.88 * r, 0, -0.80 * r, 0.26 * r);
  ctx.lineTo(-0.46 * r, 0.32 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // --- Angular Chamfered Panzer III Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.44 * r, -0.34 * r);
  ctx.lineTo(0.10 * r, -0.52 * r);
  ctx.lineTo(-0.34 * r, -0.38 * r);
  ctx.lineTo(-0.48 * r, -0.28 * r);
  ctx.lineTo(-0.48 * r, 0.28 * r);
  ctx.lineTo(-0.34 * r, 0.38 * r);
  ctx.lineTo(0.10 * r, 0.52 * r);
  ctx.lineTo(0.44 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // --- Prominent Circular Rear Commander's Cupola ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0, 0.21 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- Small Forward Turret Roof Hatch ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(0.08 * r, 0.21 * r, 0.10 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // --- Wide Spaced-Armor Front Gun Mantlet Bar with Vision Slots ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  roundRectPath(ctx, 0.42 * r, -0.42 * r, 0.14 * r, 0.84 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  ctx.fillStyle = ventFill;
  for (const side of [-1, 1]) {
    ctx.fillRect(0.45 * r, side * 0.25 * r - 0.065 * r, 0.075 * r, 0.13 * r);
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Panzer III
 * for Shop/UI cards, facing 180 degrees from the old default orientation.
 */
export function buildPanzer3Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.05 } : { turretLighten: 0.05 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-29.7" y="-9.3" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.7" y="6.6" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-27.7" y="-19.8" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="13.6" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.1" y="-18.9" width="53.7" height="4.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.8" y="-18.8" width="4.6" height="3.5" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-19.4" y1="-18.7" x2="-19.4" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-7.9" y1="-18.7" x2="-7.9" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="3.5" y1="-18.7" x2="3.5" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="14.5" y1="-18.7" x2="14.5" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-27.1" y="14.9" width="53.7" height="4.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.8" y="15.3" width="4.6" height="3.5" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-19.4" y1="15.1" x2="-19.4" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-7.9" y1="15.1" x2="-7.9" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="3.5" y1="15.1" x2="3.5" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="14.5" y1="15.1" x2="14.5" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-26.4" y="-15.8" width="51.0" height="31.6" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.5" y="-15.2" width="5.7" height="30.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="11.0" y="-9.7" width="4.8" height="4.8" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="11.0" y="4.9" width="4.8" height="4.8" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-12.3" y="-13.6" width="22.0" height="27.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
        <rect x="-25.1" y="-14.1" width="12.3" height="28.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-23.8" y="-13.2" width="8.4" height="6.2" rx="0.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <rect x="-23.8" y="7.0" width="8.4" height="6.2" rx="0.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <rect x="-22.4" y="-4.0" width="7.5" height="7.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="0" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="translate(21.6, 7.5)">
          <rect x="1.1" y="-1.1" width="6.6" height="2.2" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="3.0" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <g transform="rotate(0)">
          <rect x="15.0" y="-1.3" width="33.0" height="2.6" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.7" y="-2.1" width="6.2" height="4.2" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.7" y="2.2" width="9.7" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -10.1,-7.0 L -17.6,-5.7 Q -19.4,0 -17.6,5.7 L -10.1,7.0 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.0"/>
          <polygon points="9.7,-7.5 2.2,-11.4 -7.5,-8.4 -10.6,-6.2 -10.6,6.2 -7.5,8.4 2.2,11.4 9.7,7.5" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.3"/>
          <circle cx="-7.0" cy="0" r="4.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="-7.0" cy="0" r="3.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="1.8" cy="4.6" r="2.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="9.2" y="-9.2" width="3.1" height="18.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="9.9" y="-6.9" width="1.7" height="2.9" fill="#464a50"/>
          <rect x="9.9" y="4.0" width="1.7" height="2.9" fill="#464a50"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'panzer3');
}

/**
 * Draws the Luchs (Panzer 38(t)-inspired) top-down in a clean, bold Diep.io
 * geometric style matching the Otherworld line: narrow outer steel tracks,
 * compact hull with stepped front glacis, forward-left bow hull auto cannon,
 * sloped rear engine deck with pale twin maintenance hatch and rear-left
 * slatted cooling grille, transverse rear cylindrical muffler drum with
 * right-side outlet pipe, and rounded-front turret tapering to a flat bustle
 * with centered main cannon, coaxial MG, and commander's cupola.
 */
export function drawPz38tChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const hullLightFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.14), bodyFlash);
  const turretRoofFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  // =========================================================================
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.pz38t;

  // 1. COMPACT LUCHS HULL, TRANSVERSE MUFFLER & BOW AUTO CANNON (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.10 * r;
  const hullFrontX = 1.06 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.66 * r;
  const trackRearX = -1.16 * r;
  const trackFrontX = 1.12 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.88 * r;
  const trackInnerY = 0.61 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.205);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Transverse cylindrical rear exhaust muffler drum + right-side outlet pipe
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  // Exit pipe stub on right side (+Y, tip at -1.24r, 0.42r matching exhaust profile)
  roundRectPath(ctx, -1.24 * r, 0.36 * r, 0.14 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  // Horizontal muffler cylinder spanning across rear transom
  roundRectPath(ctx, -1.21 * r, -0.46 * r, 0.15 * r, 0.96 * r, r * 0.07);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.stroke();
  // Muffler end collar bands
  ctx.fillStyle = gunDarkFill;
  ctx.fillRect(-1.20 * r, -0.34 * r, 0.13 * r, 0.08 * r);
  ctx.fillRect(-1.20 * r, 0.26 * r, 0.13 * r, 0.08 * r);

  // Full-length side track covers / fenders (Luchs / Panzer 38(t))
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  const p38FenderOuterY = 0.84 * r;
  const p38FenderRearX = -1.13 * r;
  const p38FenderFrontX = 1.10 * r;
  const p38FenderW = p38FenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -p38FenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, p38FenderRearX, fy, p38FenderFrontX - p38FenderRearX, p38FenderW, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Compact front mudguard lip & fender stowage bar
    ctx.beginPath();
    ctx.moveTo(0.86 * r, fy + r * 0.01);
    ctx.lineTo(0.86 * r, fy + p38FenderW - r * 0.01);
    ctx.moveTo(-0.84 * r, fy + r * 0.01);
    ctx.lineTo(-0.84 * r, fy + p38FenderW - r * 0.01);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
    ctx.stroke();

    ctx.lineWidth = barrelStrokeW * 0.72;
    roundRectPath(ctx, -0.34 * r, side < 0 ? -0.815 * r : 0.685 * r, 0.66 * r, 0.125 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Main player-colored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Stepped front glacis band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.72 * r, -hullHalfW + r * 0.03, 0.31 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Front-right driver's armored visor hatch (+Y)
  roundRectPath(ctx, 0.48 * r, 0.18 * r, 0.20 * r, 0.34 * r, r * 0.05);
  fillDarkPlate();
  ctx.stroke();

  // Rear sloped engine deck
  roundRectPath(ctx, -1.04 * r, -0.58 * r, 0.56 * r, 1.16 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Signature twin-door lighter engine access panel behind the turret
  roundRectPath(ctx, -0.78 * r, -0.31 * r, 0.26 * r, 0.62 * r, r * 0.035);
  ctx.fillStyle = resolveFill(hullLightFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.75;
  ctx.stroke();
  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-0.78 * r, 0);
  ctx.lineTo(-0.52 * r, 0);
  ctx.stroke();

  // Offset square slatted cooling grille on rear-left (-Y, matching blueprint)
  const gx = -1.00 * r;
  const gy = -0.50 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, gx, gy, 0.20 * r, 0.26 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 2; s++) {
    const sy = gy + (0.26 * r * s) / 3;
    ctx.moveTo(gx + 0.03 * r, sy);
    ctx.lineTo(gx + 0.17 * r, sy);
  }
  ctx.lineWidth = Math.max(0.9, r * 0.032);
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.02 * r, 0, 0.50 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Forward-Left Bow Hull Ball-Mount Auto Cannon (x = 0.90r, y = -0.26r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.90 * r, -0.26 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.04 * r - bowRecoilShift, -0.052 * r, 0.28 * r, 0.104 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.13 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING LUCHS TURRET & CANNON (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Centered Main Cannon (tip at 1.78r matching Tier 3 config) ---
  const recoilShift = Math.min(r * 0.28, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.42 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.068 * r, 1.18 * r, 0.136 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.105 * r, 0.22 * r, 0.21 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial MG (right side / +Y, tip at 0.84r matching config) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.38 * r - coaxRecoil;
  const coaxY = 0.155 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.46 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rounded-Front Horseshoe Turret Tapering to Flat Rear Bustle ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.48 * r, -0.25 * r);
  ctx.lineTo(-0.08 * r, -0.44 * r);
  ctx.arc(0.06 * r, 0, 0.44 * r, -Math.PI * 0.55, Math.PI * 0.55, false);
  ctx.lineTo(-0.08 * r, 0.44 * r);
  ctx.lineTo(-0.48 * r, 0.25 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Subtle flat front gun-shield mantlet band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.34 * r, -0.29 * r, 0.16 * r, 0.58 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Prominent circular rear-left commander's cupola with hinge bar
  const cupX = -0.16 * r;
  const cupY = -0.11 * r;
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.19 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.135 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, cupX - 0.16 * r, cupY - 0.03 * r, 0.06 * r, 0.06 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Luchs (Panzer 38(t))
 * for Shop/UI cards, matching the Otherworld orientation.
 */
export function buildPz38tSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-25.5" y="-19.4" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-25.5" y="13.5" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="7.9" width="3.1" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-26.6" y="-10.1" width="3.3" height="21.1" rx="1.5" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        <rect x="-24.9" y="-18.5" width="49.1" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-18.5" y1="-18.3" x2="-18.5" y2="-13.9" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="18.9" y1="-18.3" x2="18.9" y2="-13.9" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-7.5" y="-17.9" width="14.5" height="2.7" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-24.9" y="13.7" width="49.1" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-18.5" y1="13.9" x2="-18.5" y2="18.3" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="18.9" y1="13.9" x2="18.9" y2="18.3" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-7.5" y="15.2" width="14.5" height="2.7" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-24.2" y="-14.5" width="47.5" height="29.0" rx="1.6" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.8" y="-13.9" width="6.8" height="27.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="10.6" y="4.0" width="4.4" height="7.5" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-22.9" y="-12.8" width="12.3" height="25.6" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-17.2" y="-6.8" width="5.7" height="13.6" rx="0.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-22.0" y="-11.0" width="4.4" height="5.7" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <circle cx="0.4" cy="0" r="11.0" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="translate(19.8, -5.7)">
          <rect x="0.9" y="-1.2" width="6.2" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="2.9" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <g transform="rotate(0)">
          <rect x="13.2" y="-1.5" width="26.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.2" y="-2.3" width="4.8" height="4.6" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.4" y="2.6" width="10.1" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -10.6,-5.5 L -1.8,-9.7 A 9.7,9.7 0 0 1 -1.8,9.7 L -10.6,5.5 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="7.5" y="-6.4" width="3.5" height="12.8" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <circle cx="-3.5" cy="-2.4" r="4.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-3.5" cy="-2.4" r="3.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="-7.0" y="-3.1" width="1.4" height="1.4" rx="0.3" fill="#848484" stroke="${stroke}" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'pz38t');
}

/**
 * Draws the Herrscher (King Tiger / Henschel turret) top-down in a clean, bold
 * Diep.io-meets-Otherworld geometric style with wide sloped hull, rear twin
 * circular intake fans, outer cooling grilles, close-set twin exhaust pipes,
 * swept angled turret, cast rounded mantlet, extended muzzle-braked cannon,
 * heat-managed coaxial MG, cupola auto turret, and bow hull auto cannon.
 */
export function drawHerrscherChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const bowCannonRecoilPx = (opts.bowCannonRecoil || 0) * (r / 25);
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const bowCannonWorldAngle = Number.isFinite(opts.bowCannonAngle) ? opts.bowCannonAngle : (hullAngle || 0);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.8, r * 0.078));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.055), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.25);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.25);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.herrscher;

  // =========================================================================
  // 1. WIDE SLOPED ARMORED HULL & TRACKS (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.26 * r;
  const hullFrontX = 1.18 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.84 * r;
  const trackRearX = -1.28 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 1.00 * r;
  const trackInnerY = 0.66 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.21);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.052);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Close-set twin rear exhaust pipes & armored guards (matching King Tiger blueprint)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const ey = side * 0.26 * r;
    roundRectPath(ctx, hullRearX - 0.16 * r, ey - 0.062 * r, 0.22 * r, 0.124 * r, r * 0.028);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, hullRearX - 0.075 * r, ey - 0.098 * r, 0.115 * r, 0.196 * r, r * 0.038);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Heavy segmented side track skirts / fenders (Herrscher / King Tiger)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  const hFenderOuterY = 0.955 * r;
  const hFenderRearX = -1.25 * r;
  const hFenderFrontX = 1.21 * r;
  const hFenderW = hFenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -hFenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, hFenderRearX, fy, hFenderFrontX - hFenderRearX, hFenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Heavy stepped front armored mudguard plate
    const fInY = side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r);
    const fOutY = side < 0 ? -hFenderOuterY : hFenderOuterY;
    roundRectPath(ctx, 0.98 * r, side < 0 ? -0.95 * r : (hullHalfW - 0.02 * r), 0.22 * r, hFenderW - r * 0.02, r * 0.04);
    fillDarkPlate();
    ctx.stroke();

    // Segmented heavy side-skirt plate seams
    ctx.beginPath();
    for (const sx of [-0.78, -0.32, 0.14, 0.58]) {
      ctx.moveTo(sx * r, fOutY);
      ctx.lineTo(sx * r, fInY);
    }
    ctx.lineWidth = Math.max(0.85, barrelStrokeW * 0.64);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // Bow hull auto cannon (front-right sloped glacis, rotates via bowCannonWorldAngle)
  const bowMgX = 1.12 * r;
  const bowMgY = 0.32 * r;
  const bowRelAngle = Math.atan2(
    Math.sin(bowCannonWorldAngle - (hullAngle || 0)),
    Math.cos(bowCannonWorldAngle - (hullAngle || 0))
  );
  const bowRecoilShift = Math.min(r * 0.11, Math.max(0, bowCannonRecoilPx));

  ctx.save();
  ctx.translate(bowMgX, bowMgY);
  ctx.rotate(bowRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -0.02 * r - bowRecoilShift, -0.055 * r, 0.35 * r, 0.11 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main long heavy armored hull body
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis plate band (distinctive heavy wedge across nose)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.80 * r, -hullHalfW + r * 0.035, 0.34 * r, hullHalfW * 2 - r * 0.07, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Subtle side fender trim strips
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.65;
  ctx.beginPath();
  ctx.moveTo(hullRearX + 0.08 * r, -hullHalfW + 0.10 * r);
  ctx.lineTo(0.76 * r, -hullHalfW + 0.10 * r);
  ctx.moveTo(hullRearX + 0.08 * r, hullHalfW - 0.10 * r);
  ctx.lineTo(0.76 * r, hullHalfW - 0.10 * r);
  ctx.stroke();

  // Twin recessed forward crew hatches (driver left, radio operator right)
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.50 * r, side < 0 ? -0.56 * r : 0.30 * r, 0.25 * r, 0.26 * r, r * 0.055);
    fillDarkPlate();
    ctx.stroke();
  }

  // Rear engine deck plate
  roundRectPath(ctx, hullRearX + 0.06 * r, -0.71 * r, 0.68 * r, 1.42 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  // Outer rear rectangular slatted cooling radiator grilles
  const grillX = hullRearX + 0.11 * r;
  const grillW = 0.22 * r;
  const grillH = 0.38 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    const gy = side < 0 ? -0.64 * r : 0.26 * r;
    roundRectPath(ctx, grillX, gy, grillW, grillH, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 3; i++) {
      const ly = gy + (grillH * i) / 4;
      ctx.moveTo(grillX + r * 0.025, ly);
      ctx.lineTo(grillX + grillW - r * 0.025, ly);
    }
    ctx.stroke();
  }

  // Twin large circular engine intake fan grilles forward of the slatted vents
  for (const side of [-1, 1]) {
    const fy = side * 0.45 * r;
    const fx = -0.78 * r;
    ctx.beginPath();
    ctx.arc(fx, fy, 0.165 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx, fy, 0.06 * r, 0, Math.PI * 2);
    ctx.fillStyle = trackCleat;
    ctx.fill();
    ctx.stroke();
  }

  // Central engine access hatch with two small circular vent caps
  roundRectPath(ctx, hullRearX + 0.16 * r, -0.21 * r, 0.48 * r, 0.42 * r, r * 0.04);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  fillDarkPlate();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hullRearX + 0.30 * r, side * 0.095 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.strokeStyle = trackStroke;
    ctx.stroke();
  }

  // Clean semicircular bow ball-mount cap on sloped front glacis
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(bowMgX, bowMgY, 0.10 * r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle dark turret ring collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.63 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. SWEPT HENSCHEL TURRET & EXTENDED HEAVY CANNON (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Extended Heavy Main Cannon (blueprint 88mm L/71 overhang) ---
  const recoilShift = Math.min(r * 0.38, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.56 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Forward barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.84 * r, -0.072 * r, 1.32 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Stepped mid barrel sleeve
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.38 * r, -0.095 * r, 0.50 * r, 0.19 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.132 * r, 0.42 * r, 0.264 * r);
  ctx.fill();
  ctx.stroke();

  // Iconic double-baffle muzzle brake
  const mbX = gunBaseX + 2.10 * r;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.125 * r, 0.32 * r, 0.25 * r, r * 0.045);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.132 * r, -0.095 * r, 0.056 * r, 0.19 * r);

  // --- Coaxial MG (right side / +Y, tip at 1.04r matching config) ---
  const coaxRecoil = Math.min(r * 0.13, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.60 * r - coaxRecoil;
  const coaxY = 0.20 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.44 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // --- Swept Sloped Henschel Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.60 * r, -0.31 * r);
  ctx.lineTo(0.14 * r, -0.58 * r);
  ctx.lineTo(-0.22 * r, -0.55 * r);
  ctx.lineTo(-0.82 * r, -0.28 * r);
  ctx.lineTo(-0.82 * r, 0.28 * r);
  ctx.lineTo(-0.22 * r, 0.55 * r);
  ctx.lineTo(0.14 * r, 0.58 * r);
  ctx.lineTo(0.60 * r, 0.31 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Subtle inner sloped roof plateau defining the angled cheeks
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.moveTo(0.46 * r, -0.21 * r);
  ctx.lineTo(0.06 * r, -0.38 * r);
  ctx.lineTo(-0.62 * r, -0.19 * r);
  ctx.lineTo(-0.62 * r, 0.19 * r);
  ctx.lineTo(0.06 * r, 0.38 * r);
  ctx.lineTo(0.46 * r, 0.21 * r);
  ctx.closePath();
  ctx.stroke();

  // Right-side loader's hatch & small central vent cap
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -0.10 * r, 0.13 * r, 0.25 * r, 0.21 * r, r * 0.06);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.06 * r, -0.04 * r, 0.07 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Cast rounded front Saukopf mantlet
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(0.55 * r, -0.29 * r);
  ctx.quadraticCurveTo(0.80 * r, -0.18 * r, 0.80 * r, 0);
  ctx.quadraticCurveTo(0.80 * r, 0.18 * r, 0.55 * r, 0.29 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Commander's Cupola Auto Turret (-0.25r, -0.24r) ---
  const cupX = -0.25 * r;
  const cupY = -0.24 * r;
  const cupMountR = 0.145 * r;
  const cupRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (turretAngle || 0)),
    Math.cos(cupolaWorldAngle - (turretAngle || 0))
  );
  const cupRecoil = Math.min(r * 0.12, Math.max(0, cupolaRecoilPx));

  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.88;
  ctx.beginPath();
  ctx.rect(cupMountR * 0.2 - cupRecoil, -0.065 * r, 0.31 * r, 0.13 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, cupMountR, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Herrscher (King Tiger)
 * for Shop/UI cards, matching the Otherworld orientation.
 */
export function buildHerrscherSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.8" y="-19.8" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.8" y="12.2" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-31.8" y="-7.3" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-31.8" y="4.5" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-28.6" y="-19.0" width="55.8" height="3.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="-18.9" width="4.8" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-17.5" y1="-18.8" x2="-17.5" y2="-16.0" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-7.2" y1="-18.8" x2="-7.2" y2="-16.0" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="3.1" y1="-18.8" x2="3.1" y2="-16.0" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="13.0" y1="-18.8" x2="13.0" y2="-16.0" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-28.6" y="15.8" width="55.8" height="3.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="16.0" width="4.8" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-17.5" y1="16.0" x2="-17.5" y2="18.8" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-7.2" y1="16.0" x2="-7.2" y2="18.8" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="3.1" y1="16.0" x2="3.1" y2="18.8" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="13.0" y1="16.0" x2="13.0" y2="18.8" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-28.2" y="-16.8" width="54.8" height="33.6" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.2" y="-16.1" width="7.8" height="32.2" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="11.2" y="-11.2" width="5.6" height="5.2" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="11.2" y="6.0" width="5.6" height="5.2" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-26.9" y="-14.2" width="15.2" height="28.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-25.8" y="-12.8" width="4.8" height="7.6" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-25.8" y="5.2" width="4.8" height="7.6" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <circle cx="-17.6" cy="-9.0" r="3.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <circle cx="-17.6" cy="9.0" r="3.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <rect x="-24.6" y="-4.2" width="10.8" height="8.4" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="0" cy="0" r="12.6" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="translate(24.6, 6.4)">
          <rect x="0.6" y="-1.3" width="7.2" height="2.6" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <g transform="rotate(0)">
          <rect x="28.5" y="-1.7" width="31.2" height="3.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="19.5" y="-2.2" width="10.5" height="4.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="12.0" y="-3.0" width="9.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="58.0" y="-2.9" width="7.4" height="5.8" rx="1.1" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="61.0" y="-2.2" width="1.4" height="4.4" fill="#555555"/>
          <rect x="13.2" y="3.4" width="9.8" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <polygon points="13.2,-6.8 3.1,-12.8 -4.8,-12.1 -18.0,-6.2 -18.0,6.2 -4.8,12.1 3.1,12.8 13.2,6.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-2.2" y="2.8" width="5.5" height="4.6" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <path d="M 12.1,-6.4 Q 17.6,-4.0 17.6,0 Q 17.6,4.0 12.1,6.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="2.0"/>
          <g transform="translate(-5.5, -5.3)">
            <rect x="0.8" y="-1.5" width="7.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.4"/>
            <circle cx="0" cy="0" r="3.2" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'herrscher');
}

/**
 * Draws the BT-7 Soviet fast tank top-down in a clean, bold Diep.io-meets-Otherworld
 * geometric style with Christie tracks, swept front mudguards, tapered wedge prow,
 * circular inspection hatch, twin rear radiator grilles and exhaust pipes, conical
 * oval turret, 45mm gun, coaxial DT MG, twin roof hatches, and rear turret auto MG.
 */
export function drawBt7Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle) ? opts.rearTurretAngle : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = (opts.rearRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.25);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.25);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.bt7;

  // =========================================================================
  // 1. STREAMLINED BT-7 CHRISTIE HULL, TAPERED BOW & REAR DECK (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.20 * r;
  const trackFrontX = 1.16 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.85 * r;
  const trackInnerY = 0.56 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.20);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.045);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-width Strela (BT-7) body & flat side fenders with rounded front mudguard domes
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-1.19 * r, -0.79 * r);
  ctx.lineTo(0.96 * r, -0.79 * r);
  ctx.bezierCurveTo(1.24 * r, -0.79 * r, 1.28 * r, -0.49 * r, 0.98 * r, -0.49 * r);
  ctx.lineTo(0.56 * r, -0.49 * r);
  ctx.lineTo(0.56 * r, 0.49 * r);
  ctx.lineTo(0.98 * r, 0.49 * r);
  ctx.bezierCurveTo(1.28 * r, 0.49 * r, 1.24 * r, 0.79 * r, 0.96 * r, 0.79 * r);
  ctx.lineTo(-1.19 * r, 0.79 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle shaded dome curvature on the front fender noses
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0.84 * r, side * 0.79 * r);
    ctx.lineTo(0.96 * r, side * 0.79 * r);
    ctx.bezierCurveTo(1.24 * r, side * 0.79 * r, 1.28 * r, side * 0.49 * r, 0.98 * r, side * 0.49 * r);
    ctx.lineTo(0.84 * r, side * 0.49 * r);
    ctx.quadraticCurveTo(0.96 * r, side * 0.64 * r, 0.84 * r, side * 0.79 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();
  }

  // Front headlights tucked against inner fender shoulders
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(0.82 * r, side * 0.43 * r, 0.068 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunDarkFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.72;
    ctx.stroke();
  }

  // Upper raised hull deck tapering to the blunt beveled front prow
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.95;
  ctx.beginPath();
  ctx.moveTo(-1.17 * r, -0.57 * r);
  ctx.lineTo(0.42 * r, -0.57 * r);
  ctx.lineTo(1.01 * r, -0.24 * r);
  ctx.lineTo(1.06 * r, -0.14 * r);
  ctx.lineTo(1.06 * r, 0.14 * r);
  ctx.lineTo(1.01 * r, 0.24 * r);
  ctx.lineTo(0.42 * r, 0.57 * r);
  ctx.lineTo(-1.17 * r, 0.57 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sloped tapered front glacis plate inset
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.moveTo(0.46 * r, -0.47 * r);
  ctx.lineTo(0.98 * r, -0.18 * r);
  ctx.lineTo(0.98 * r, 0.18 * r);
  ctx.lineTo(0.46 * r, 0.47 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Centered driver's hatch & visor seam on front slope
  roundRectPath(ctx, 0.54 * r, -0.17 * r, 0.25 * r, 0.34 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.665 * r, -0.16 * r);
  ctx.lineTo(0.665 * r, 0.16 * r);
  ctx.stroke();

  // Twin segmented longitudinal fender stowage boxes on both sides
  const drawStowageBox = (bx, by, bw, bh) => {
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, bx, by, bw, bh, r * 0.03);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.28, by);
    ctx.lineTo(bx + bw * 0.28, by + bh);
    ctx.moveTo(bx + bw * 0.72, by);
    ctx.lineTo(bx + bw * 0.72, by + bh);
    ctx.stroke();
  };
  for (const side of [-1, 1]) {
    const by = side < 0 ? -0.75 * r : 0.61 * r;
    drawStowageBox(-0.62 * r, by, 0.52 * r, 0.14 * r);
    drawStowageBox(-0.04 * r, by, 0.52 * r, 0.14 * r);
  }

  // Rear engine deck base behind the turret
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -0.66 * r, -0.52 * r, 0.44 * r, 1.04 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Recessed square engine hatch plate with centered iconic circular inspection cover
  roundRectPath(ctx, -0.61 * r, -0.24 * r, 0.34 * r, 0.48 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.44 * r, 0, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Wide transverse rear mesh cooling radiator grille split down the center
  const grilleX = -0.94 * r;
  const grilleW = 0.25 * r;
  const grilleY = -0.55 * r;
  const grilleH = 1.10 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, grilleX, grilleY, grilleW, grilleH, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Fine horizontal mesh bars inside the wide grille
  ctx.beginPath();
  const meshSteps = 10;
  for (let s = 1; s < meshSteps; s++) {
    const sy = grilleY + (grilleH * s) / meshSteps;
    ctx.moveTo(grilleX + 0.025 * r, sy);
    ctx.lineTo(grilleX + grilleW - 0.025 * r, sy);
  }
  ctx.lineWidth = Math.max(0.7, r * 0.022);
  ctx.stroke();

  // Center dividing hull strap band across the wide radiator grille
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.rect(grilleX - 0.01 * r, -0.032 * r, grilleW + 0.02 * r, 0.064 * r);
  fillMidPlate();
  ctx.stroke();

  // Small side exhaust manifold caps framing the top & bottom of the grille
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.815 * r, side * 0.59 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunDarkFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.72;
    ctx.stroke();
  }

  // Rear transom deck strip behind the grille
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.16 * r, -0.54 * r, 0.21 * r, 1.08 * r, r * 0.025);
  fillMidPlate();
  ctx.stroke();

  // Twin straight horizontal exhaust pipes running from the radiator grille back over the rear deck
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.16 * r, -0.295 * r, 0.25 * r, 0.088 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.16 * r, 0.207 * r, 0.25 * r, 0.088 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.05 * r, 0, 0.45 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. CONICAL BT-7 TURRET, 45MM GUN, COAXIAL MG & REAR AUTO MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Centered 45mm Main Cannon (tip at 1.84r matching config) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.44 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.064 * r, 1.22 * r, 0.128 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.10 * r, 0.22 * r, 0.20 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial DT MG (right side / +Y, tip at 0.84r matching config) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.38 * r - coaxRecoil;
  const coaxY = 0.145 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.46 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rear Turret Ball-Mount DT Auto MG (x = -0.50r, y = 0) ---
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  ctx.save();
  ctx.translate(-0.50 * r, 0);
  ctx.rotate(rearRelAngle);
  const rearRecoilShift = Math.min(r * 0.09, Math.max(0, rearRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.rect(0.03 * r - rearRecoilShift, -0.042 * r, 0.27 * r, 0.084 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Conical Oval-Horseshoe BT-7 Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.50 * r, -0.24 * r);
  ctx.quadraticCurveTo(-0.56 * r, 0, -0.50 * r, 0.24 * r);
  ctx.lineTo(0.06 * r, 0.43 * r);
  ctx.arc(0.08 * r, 0, 0.43 * r, Math.PI * 0.52, -Math.PI * 0.52, true);
  ctx.lineTo(-0.50 * r, -0.24 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Rounded cast front mantlet shield
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  ctx.beginPath();
  ctx.moveTo(0.36 * r, -0.26 * r);
  ctx.quadraticCurveTo(0.55 * r, -0.15 * r, 0.55 * r, 0);
  ctx.quadraticCurveTo(0.55 * r, 0.15 * r, 0.36 * r, 0.26 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Twin side-by-side D-shaped BT-7 roof hatches (flat hinged front edges facing +X)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  for (const side of [-1, 1]) {
    const hy0 = side < 0 ? -0.26 * r : 0.035 * r;
    const hy1 = side < 0 ? -0.035 * r : 0.26 * r;
    const hMid = (hy0 + hy1) * 0.5;
    ctx.beginPath();
    ctx.moveTo(0.01 * r, hy0);
    ctx.lineTo(0.01 * r, hy1);
    ctx.lineTo(-0.14 * r, hy1);
    ctx.quadraticCurveTo(-0.27 * r, hMid, -0.14 * r, hy0);
    ctx.closePath();
    fillDarkPlate();
    ctx.stroke();

    // Small hatch center latch dot
    ctx.beginPath();
    ctx.arc(-0.12 * r, hMid, 0.032 * r, 0, Math.PI * 2);
    fillMidPlate();
    ctx.stroke();
  }

  // Twin small round roof periscope/port domes in front of the hatches
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.16 * r, -0.115 * r, 0.062 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.16 * r, 0.115 * r, 0.062 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the BT-7
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildBt7Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-26.4" y="-18.7" width="51.9" height="6.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.4" y="12.3" width="51.9" height="6.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <path d="M -26.2,-17.4 L 21.1,-17.4 C 27.3,-17.4 28.2,-10.8 21.6,-10.8 L 12.3,-10.8 L 12.3,10.8 L 21.6,10.8 C 28.2,10.8 27.3,17.4 21.1,17.4 L -26.2,17.4 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <path d="M 18.5,-17.4 L 21.1,-17.4 C 27.3,-17.4 28.2,-10.8 21.6,-10.8 L 18.5,-10.8 Q 21.1,-14.1 18.5,-17.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M 18.5,17.4 L 21.1,17.4 C 27.3,17.4 28.2,10.8 21.6,10.8 L 18.5,10.8 Q 21.1,14.1 18.5,17.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="18.0" cy="-9.5" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="18.0" cy="9.5" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <polygon points="-25.7,-12.5 9.2,-12.5 22.2,-5.3 23.3,-3.1 23.3,3.1 22.2,5.3 9.2,12.5 -25.7,12.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
        <polygon points="10.1,-10.3 21.6,-4.0 21.6,4.0 10.1,10.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="11.9" y="-3.7" width="5.5" height="7.4" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="14.6" y1="-3.5" x2="14.6" y2="3.5" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-13.6" y="-16.5" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-0.9" y="-16.5" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-13.6" y="13.4" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-0.9" y="13.4" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-14.5" y="-11.4" width="9.7" height="22.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.4" y="-5.3" width="7.5" height="10.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-9.7" cy="0" r="3.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-20.7" y="-12.1" width="5.5" height="24.2" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-18.9" y1="-11.5" x2="-18.9" y2="11.5" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-17.0" y1="-11.5" x2="-17.0" y2="11.5" stroke="#383b40" stroke-width="0.9"/>
        <rect x="-20.9" y="-0.7" width="5.9" height="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="-17.9" cy="-13.0" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="-17.9" cy="13.0" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-25.5" y="-11.9" width="4.6" height="23.8" rx="0.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-25.5" y="-6.5" width="5.5" height="1.9" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-25.5" y="4.6" width="5.5" height="1.9" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <circle cx="1.1" cy="0" r="9.9" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="13.6" y="-1.4" width="26.8" height="2.8" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.7" y="-2.2" width="4.8" height="4.4" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.4" y="2.4" width="10.1" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-11.0, 0) rotate(180)">
            <rect x="0.7" y="-0.9" width="5.9" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M -11.0,-5.3 Q -12.3,0 -11.0,5.3 L 1.3,9.5 A 9.5,9.5 0 0 0 1.3,-9.5 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M 7.9,-5.7 Q 12.1,-3.3 12.1,0 Q 12.1,3.3 7.9,5.7 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <path d="M 0.2,-5.7 L 0.2,-0.8 L -3.1,-0.8 Q -5.9,-3.25 -3.1,-5.7 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <path d="M 0.2,0.8 L 0.2,5.7 L -3.1,5.7 Q -5.9,3.25 -3.1,0.8 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="-2.6" cy="-3.25" r="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="-2.6" cy="3.25" r="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="3.5" cy="-2.5" r="1.4" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="3.5" cy="2.5" r="1.4" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'bt7');
}

/**
 * Draws the M3 Stuart American light tank top-down in a clean, bold Diep.io-meets-Otherworld
 * geometric style with compact riveted boxy hull, prominent front drive sprockets,
 * front-right bow ball-mount .30 cal auto MG, transverse behind-turret intake grille,
 * twin rear exhaust mufflers, faceted octagonal turret, raised offset commander cupola,
 * rapid 37mm cannon, and coaxial MG.
 */
export function drawM3StuartChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.13), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.m3stuart;

  // =========================================================================
  // 1. COMPACT RIVETED M3 STUART HULL, SPROCKETS & BOW AUTO MG (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.08 * r;
  const hullFrontX = 1.04 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.62 * r;
  const trackRearX = -1.14 * r;
  const trackFrontX = 1.15 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.85 * r;
  const trackInnerY = 0.58 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.07);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.04);
    ctx.clip();

    const spacing = Math.max(5, r * 0.195);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.046);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Twin rear exhaust mufflers (-1.20r, ±0.38r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -1.20 * r, -0.44 * r, 0.16 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.20 * r, 0.32 * r, 0.16 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Full-length flat side track covers / fenders matching the M3 Stuart blueprint
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  const stFenderOuterY = 0.81 * r;
  const stFenderRearX = -1.11 * r;
  const stFenderFrontX = 1.12 * r;
  const stFenderW = stFenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -stFenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, stFenderRearX, fy, stFenderFrontX - stFenderRearX, stFenderW, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Front mudguard lip seam & headlight guard detail
    ctx.beginPath();
    ctx.moveTo(0.88 * r, fy + r * 0.01);
    ctx.lineTo(0.88 * r, fy + stFenderW - r * 0.01);
    ctx.moveTo(-0.74 * r, fy + r * 0.01);
    ctx.lineTo(-0.74 * r, fy + stFenderW - r * 0.01);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0.84 * r, side * 0.71 * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunDarkFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.68;
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Main boxy riveted hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Stepped front glacis & transmission housing band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  roundRectPath(ctx, 0.68 * r, -hullHalfW + r * 0.03, 0.33 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Front-left driver's hatch & visor hood (-Y)
  roundRectPath(ctx, 0.44 * r, -0.46 * r, 0.22 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();

  // Side hull sponson plates
  roundRectPath(ctx, -0.34 * r, -0.57 * r, 0.72 * r, 0.11 * r, r * 0.025);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, -0.34 * r, 0.46 * r, 0.72 * r, 0.11 * r, r * 0.025);
  fillMidPlate();
  ctx.stroke();

  // Signature transverse slatted engine-air intake grille directly behind the turret
  const gx = -0.56 * r;
  const gy = -0.44 * r;
  const gw = 0.18 * r;
  const gh = 0.88 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, gx, gy, gw, gh, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 4; s++) {
    const sy = gy + (gh * s) / 5;
    ctx.moveTo(gx + 0.03 * r, sy);
    ctx.lineTo(gx + gw - 0.03 * r, sy);
  }
  ctx.lineWidth = Math.max(0.85, r * 0.03);
  ctx.stroke();

  // Rear radial-engine flat deck + transom stowage rack
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -1.02 * r, -0.55 * r, 0.43 * r, 1.10 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();
  // Lighter rear engine access hatch
  roundRectPath(ctx, -0.88 * r, -0.28 * r, 0.24 * r, 0.56 * r, r * 0.035);
  ctx.fillStyle = resolveFill(hullLightFill);
  ctx.fill();
  ctx.stroke();
  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fill();
  }
  // Rear tool/stowage bar along transom
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -1.00 * r, -0.42 * r, 0.08 * r, 0.84 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.03 * r, 0, 0.47 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Front-Right Bow Hull Ball-Mount .30 cal Auto MG (x = 0.86r, y = +0.26r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.86 * r, 0.26 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.04 * r - bowRecoilShift, -0.046 * r, 0.26 * r, 0.092 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.12 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. FACETED OCTAGONAL M3 STUART TURRET, 37MM CANNON & CUPOLA (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Centered 37mm Main Cannon (tip at 1.68r matching config) ---
  const recoilShift = Math.min(r * 0.26, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.40 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.16 * r, -0.058 * r, 1.12 * r, 0.116 * r);
  ctx.fill();
  ctx.stroke();

  // Compact base recoil sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.092 * r, 0.20 * r, 0.184 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial .30 cal MG (right side / +Y, tip at 0.80r matching config) ---
  const coaxRecoil = Math.min(r * 0.10, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.36 * r - coaxRecoil;
  const coaxY = 0.14 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.034 * r, 0.44 * r, 0.068 * r);
  ctx.fill();
  ctx.stroke();

  // --- Signature Early M3 Stuart Faceted Octagonal Riveted Turret ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.41 * r, -0.22 * r);
  ctx.lineTo(0.16 * r, -0.43 * r);
  ctx.lineTo(-0.20 * r, -0.43 * r);
  ctx.lineTo(-0.44 * r, -0.22 * r);
  ctx.lineTo(-0.44 * r, 0.22 * r);
  ctx.lineTo(-0.20 * r, 0.43 * r);
  ctx.lineTo(0.16 * r, 0.43 * r);
  ctx.lineTo(0.41 * r, 0.22 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Compact rounded front mantlet
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.34 * r, -0.25 * r, 0.14 * r, 0.50 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();

  // Signature raised faceted commander's cupola offset to rear-right (-0.11r, +0.10r)
  const cupX = -0.11 * r;
  const cupY = 0.10 * r;
  const cupR = 0.215 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const vx = cupX + Math.cos(a) * cupR;
    const vy = cupY + Math.sin(a) * cupR;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // Inner cupola roof hatch
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Compact AA pintle bracket nub on cupola rim
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, cupX - 0.18 * r, cupY + 0.12 * r, 0.20 * r, 0.065 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the M3 Stuart
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildM3StuartSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-66 -66 132 132" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-25.1" y="-18.7" width="50.4" height="5.9" rx="1.5" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-25.1" y="12.8" width="50.4" height="5.9" rx="1.5" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.4" y="-9.7" width="3.5" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-26.4" y="7.1" width="3.5" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-24.4" y="-17.8" width="49.1" height="5.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-16.3" y1="-17.6" x2="-16.3" y2="-13.0" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="19.4" y1="-17.6" x2="19.4" y2="-13.0" stroke="${stroke}" stroke-width="1.0"/>
        <circle cx="18.5" cy="-15.6" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-24.4" y="12.8" width="49.1" height="5.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-16.3" y1="13.0" x2="-16.3" y2="17.6" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="19.4" y1="13.0" x2="19.4" y2="17.6" stroke="${stroke}" stroke-width="1.0"/>
        <circle cx="18.5" cy="15.6" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-23.8" y="-13.6" width="46.7" height="27.2" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.0" y="-13.0" width="7.2" height="26.0" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="9.7" y="-10.1" width="4.8" height="6.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-12.3" y="-9.7" width="4.0" height="19.4" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <rect x="-22.4" y="-12.1" width="9.5" height="24.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="-19.4" y="-6.2" width="5.3" height="12.4" rx="0.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-22.0" y="-9.2" width="1.8" height="18.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="0.7" cy="0" r="10.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="translate(18.9, 5.7)">
          <rect x="0.9" y="-1.0" width="5.7" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <rect x="12.3" y="-1.3" width="24.6" height="2.6" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.8" y="-2.0" width="4.4" height="4.0" fill="#848484" stroke="#555555" stroke-width="1.7"/>
          <rect x="7.9" y="2.3" width="9.7" height="1.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <polygon points="9.0,-4.8 3.5,-9.5 -4.4,-9.5 -9.7,-4.8 -9.7,4.8 -4.4,9.5 3.5,9.5 9.0,4.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="7.5" y="-5.5" width="3.1" height="11.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
          <polygon points="-2.4,-2.5 1.7,-0.1 1.7,4.5 -2.4,6.9 -6.5,4.5 -6.5,-0.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-2.4" cy="2.2" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="-6.4" y="4.8" width="4.4" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'm3stuart');
}

/**
 * Draws the Itachi (Type 95 Ha-Go) Japanese light tank top-down in a clean, bold
 * Diep.io-meets-Otherworld geometric style: compact riveted hull with signature
 * curved mid-hull turret-ring flares over narrow outer treads, port-front bow
 * ball-mount auto MG casemate, starboard driver's visor hood, large starboard-rear
 * perforated muffler drum, port-rear pioneer tool rack, rear louvered radiator
 * grille, asymmetric tapered turret with circular split-hatch commander cupola,
 * armored rectangular 37mm gun mantlet, and rear-right 135-degree turret ball-mount
 * automatic machine gun.
 */
export function drawHaGoChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI * 0.75);
  const rearRecoilPx = (opts.rearRecoil || 0) * (r / 25);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.10), bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.22), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.08), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillLightPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullLightFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.hago;

  // =========================================================================
  // 1. HULL & TRACKS (Oriented by hullAngle, facing +X, -Y port, +Y starboard)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackFront = 1.08 * r;
  const trackRear = -1.10 * r;
  const trackLen = trackFront - trackRear;
  const trackOuterY = 0.86 * r;
  const trackWidth = 0.30 * r;
  const trackInnerY = trackOuterY - trackWidth;
  const cleatSpacing = Math.max(3.0, r * 0.165);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.055);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.058);
    ctx.beginPath();
    for (let cx = trackRear - cleatSpacing + modOff; cx <= trackFront + cleatSpacing; cx += cleatSpacing) {
      ctx.moveTo(cx, yTop + trackWidth * 0.10);
      ctx.lineTo(cx, yTop + trackWidth * 0.90);
    }
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.055);
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = Math.max(1.25, strokeWidth * 0.86);
    ctx.stroke();
  };

  drawSingleTrack(-trackOuterY, trackOffsetL);
  drawSingleTrack(trackInnerY, trackOffsetR);

  // Rear transom crank/vent boss and rear tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(-1.07 * r, 0, 0.095 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Contoured Type 95 Ha-Go side armor profile:
  // Full front mudguard -> front V-notch -> curved mid-hull dome -> open mid-rear track window -> angled rear fender/muffler flare
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(1.25, strokeWidth * 0.80);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.06 * r, side * 0.54 * r);
    ctx.lineTo(1.06 * r, side * 0.86 * r);
    ctx.lineTo(0.76 * r, side * 0.86 * r);
    ctx.lineTo(0.58 * r, side * 0.66 * r);
    ctx.bezierCurveTo(
      0.42 * r, side * 0.84 * r,
      0.12 * r, side * 0.84 * r,
      -0.14 * r, side * 0.58 * r
    );
    ctx.lineTo(-0.56 * r, side * 0.58 * r);
    ctx.lineTo(-0.76 * r, side * 0.86 * r);
    ctx.lineTo(-1.06 * r, side * 0.86 * r);
    ctx.lineTo(-1.06 * r, side * 0.54 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();

    // Subtle inner rivet seam line along the curved turret-ring dome
    ctx.beginPath();
    ctx.moveTo(0.50 * r, side * 0.56 * r);
    ctx.bezierCurveTo(
      0.34 * r, side * 0.72 * r,
      0.08 * r, side * 0.72 * r,
      -0.12 * r, side * 0.56 * r
    );
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = Math.max(0.95, strokeWidth * 0.52);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.25, strokeWidth * 0.80);
  }

  // Main compact riveted Ha-Go armored hull body
  ctx.beginPath();
  ctx.moveTo(-1.04 * r, -0.55 * r);
  ctx.lineTo(0.84 * r, -0.55 * r);
  ctx.lineTo(1.02 * r, -0.34 * r);
  ctx.lineTo(1.02 * r, 0.34 * r);
  ctx.lineTo(0.84 * r, 0.55 * r);
  ctx.lineTo(-1.04 * r, 0.55 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  // Sloped front transmission glacis plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.moveTo(0.64 * r, -0.52 * r);
  ctx.lineTo(0.84 * r, -0.52 * r);
  ctx.lineTo(0.99 * r, -0.32 * r);
  ctx.lineTo(0.99 * r, 0.32 * r);
  ctx.lineTo(0.84 * r, 0.52 * r);
  ctx.lineTo(0.64 * r, 0.52 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Starboard-front (+Y) driver's armored visor hood & vision slit
  roundRectPath(ctx, 0.54 * r, 0.08 * r, 0.30 * r, 0.34 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.76 * r, 0.14 * r);
  ctx.lineTo(0.76 * r, 0.36 * r);
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  ctx.stroke();

  // Port-front (-Y) raised bow MG casemate glacis brow
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.58 * r, -0.44 * r, 0.28 * r, 0.36 * r, r * 0.045);
  fillLightPlate();
  ctx.stroke();

  // Rear engine compartment deck panels
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.98 * r, -0.48 * r, 0.70 * r, 0.96 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  // Iconic square louvered radiator cooling grille on rear engine deck
  const grX = -0.80 * r;
  const grY = -0.22 * r;
  const grW = 0.34 * r;
  const grH = 0.44 * r;
  roundRectPath(ctx, grX, grY, grW, grH, r * 0.035);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.stroke();

  ctx.strokeStyle = trackCleat;
  ctx.lineWidth = Math.max(1.0, r * 0.042);
  ctx.beginPath();
  for (let i = 1; i <= 4; i++) {
    const ly = grY + (grH * i) / 5;
    ctx.moveTo(grX + 0.04 * r, ly);
    ctx.lineTo(grX + grW - 0.04 * r, ly);
  }
  ctx.stroke();

  // Rear deck inspection hatch aft of grille
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -0.94 * r, -0.15 * r, 0.10 * r, 0.30 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();

  // Signature Starboard-Rear (+Y) exhaust collector box, curved manifold pipe, and cylindrical muffler drum
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, -0.52 * r, 0.53 * r, 0.22 * r, 0.10 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Curved exhaust manifold pipe feeding from collector box into muffler
  ctx.beginPath();
  ctx.moveTo(-0.50 * r, 0.58 * r);
  ctx.quadraticCurveTo(-0.56 * r, 0.73 * r, -0.68 * r, 0.73 * r);
  ctx.lineWidth = Math.max(1.8, r * 0.085);
  ctx.strokeStyle = gunStroke;
  ctx.stroke();
  ctx.lineWidth = Math.max(1.1, r * 0.048);
  ctx.strokeStyle = gunFill;
  ctx.stroke();

  // Exhaust tailpipe tip jutting aft
  ctx.lineWidth = Math.max(1.8, r * 0.085);
  ctx.strokeStyle = gunStroke;
  ctx.beginPath();
  ctx.moveTo(-1.04 * r, 0.73 * r);
  ctx.lineTo(-1.14 * r, 0.75 * r);
  ctx.stroke();

  // Large cylindrical muffler drum mounted on the angled starboard-rear flare
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.06 * r, 0.61 * r, 0.44 * r, 0.24 * r, r * 0.09);
  ctx.fill();
  ctx.stroke();
  // Muffler heat-shield band lines
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(-0.94 * r, 0.63 * r);
  ctx.lineTo(-0.94 * r, 0.83 * r);
  ctx.moveTo(-0.74 * r, 0.63 * r);
  ctx.lineTo(-0.74 * r, 0.83 * r);
  ctx.stroke();

  // Port-Rear (-Y) pioneer stowage box & jack mounted on the angled port-rear flare
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -1.02 * r, -0.81 * r, 0.36 * r, 0.17 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(-0.84 * r, -0.80 * r);
  ctx.lineTo(-0.84 * r, -0.65 * r);
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.05 * r, 0, 0.44 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Type 97 Auto MG (x = 0.82r, y = -0.25r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.82 * r, -0.25 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.13, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.042 * r, 0.28 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING ASYMMETRIC HA-GO TURRET, 37MM MANTLET & REAR-RIGHT 135 DEG MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.28, Math.max(0, mainRecoilPx));

  // Main 37mm Type 94/98 cannon barrel (muzzle tip at (15.5 + 23) / 25 = 1.54r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.58 * r - mainKick, -0.056 * r, 0.96 * r, 0.112 * r);
  ctx.fill();
  ctx.stroke();

  // Armored external rectangular gun mantlet & recoil cylinder housing
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.36 * r - mainKick * 0.45, -0.125 * r, 0.30 * r, 0.25 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();

  // Iconic Rear-Right (+135 deg starboard-rear) Turret Ball-Mount Type 97 Auto MG
  // Anchored at (-0.317r, +0.317r) matching angleOffset: 135, xOffset: 11.2
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.13, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.317 * r, 0.317 * r);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.042 * r, 0.28 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Asymmetric tapered conical Type 95 Ha-Go turret body
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.42 * r, -0.19 * r);
  ctx.lineTo(0.14 * r, -0.39 * r);
  ctx.quadraticCurveTo(-0.34 * r, -0.44 * r, -0.44 * r, -0.14 * r);
  ctx.lineTo(-0.44 * r, 0.16 * r);
  ctx.lineTo(-0.18 * r, 0.42 * r);
  ctx.lineTo(0.14 * r, 0.39 * r);
  ctx.lineTo(0.42 * r, 0.19 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Front turret mantlet collar plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.32 * r, -0.21 * r, 0.12 * r, 0.42 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Prominent circular raised commander's cupola with split hatch
  const cupX = -0.06 * r;
  const cupY = 0;
  const cupR = 0.24 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.arc(cupX, cupY, cupR, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Inner cupola hatch lid
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.165 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Split cupola hatch seam & small latch handle
  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.16 * r);
  ctx.lineTo(cupX, cupY + 0.16 * r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cupX - 0.07 * r, cupY, 0.032 * r, 0, Math.PI * 2);
  fillLightPlate();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Type 95 Ha-Go (Itachi)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildHaGoSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-24.2" y="-18.9" width="48.0" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-24.2" y="12.3" width="48.0" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <circle cx="-23.5" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <path d="M 23.3,-11.9 L 23.3,-18.9 L 16.7,-18.9 L 12.8,-14.5 C 9.2,-18.5 2.6,-18.5 -3.1,-12.8 L -12.3,-12.8 L -16.7,-18.9 L -23.3,-18.9 L -23.3,-11.9 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M 23.3,11.9 L 23.3,18.9 L 16.7,18.9 L 12.8,14.5 C 9.2,18.5 2.6,18.5 -3.1,12.8 L -12.3,12.8 L -16.7,18.9 L -23.3,18.9 L -23.3,11.9 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <polygon points="-22.9,-12.1 18.5,-12.1 22.4,-7.5 22.4,7.5 18.5,12.1 -22.9,12.1" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <polygon points="14.1,-11.4 18.5,-11.4 21.8,-7.0 21.8,7.0 18.5,11.4 14.1,11.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="11.9" y="1.8" width="6.6" height="7.5" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="12.8" y="-9.7" width="6.2" height="7.9" rx="1.0" fill="${hullLight}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-21.6" y="-10.6" width="15.4" height="21.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-17.6" y="-4.8" width="7.5" height="9.6" rx="0.8" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <rect x="-23.3" y="13.4" width="9.7" height="5.3" rx="2.0" fill="#999999" stroke="#555555" stroke-width="1.3"/>
        <rect x="-22.4" y="-17.8" width="7.9" height="3.7" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <circle cx="1.1" cy="0" r="9.7" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="translate(18.0, -5.5)">
          <rect x="0.9" y="-0.9" width="6.2" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <rect x="12.8" y="-1.2" width="21.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="7.9" y="-2.7" width="6.6" height="5.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.7"/>
          <g transform="translate(-7.0, 7.0) rotate(135)">
            <rect x="0.9" y="-0.9" width="6.2" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M 9.2,-4.2 L 3.1,-8.6 Q -7.5,-9.7 -9.7,-3.1 L -9.7,3.5 L -4.0,9.2 L 3.1,8.6 L 9.2,4.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="7.0" y="-4.6" width="2.7" height="9.2" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-1.3" cy="0" r="5.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-1.3" cy="0" r="3.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-1.3" y1="-3.5" x2="-1.3" y2="3.5" stroke="${stroke}" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'hago');
}

/**
 * Draws the Shishi (Type 97 Chi-Ha Kai / Shinhoto Chi-Ha) Japanese medium tank
 * top-down with authentic elongated sleek hull proportions (~2.12:1 length-to-width):
 * exposed front sprocket and rear idler track ends, narrowed mid-hull sponsons revealing
 * outer moving treads, twin symmetrical perforated rear fender mufflers, port-front bow
 * ball-mount auto MG beside starboard driver's visor hood, central rear slatted radiator
 * grille, transverse rear pioneer shovel, elongated Shinhoto bustle turret with horseshoe
 * antenna rail, starboard circular commander cupola, twin port loader hatches, protruding
 * rectangular armored mantlet, long high-velocity 47mm Type 1 anti-tank cannon, and
 * straight-rear port-bustle ball-mount automatic machine gun.
 */
export function drawChiHaChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = (opts.rearRecoil || 0) * (r / 25);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.080));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.10), bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.21), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.35);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.35);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.12)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.24)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillLightPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullLightFill;
      ctx.fill();
    }
  };

  // =========================================================================
  // 1. ELONGATED TYPE 97 CHI-HA HULL & TRACKS (~2.12:1 length-to-width ratio)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackFront = 1.44 * r;
  const trackRear = -1.44 * r;
  const trackLen = trackFront - trackRear;
  const trackOuterY = 0.68 * r;
  const trackWidth = 0.20 * r;
  const trackInnerY = trackOuterY - trackWidth;
  const cleatSpacing = Math.max(3.0, r * 0.16);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.045);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.15, r * 0.050);
    ctx.beginPath();
    for (let cx = trackRear - cleatSpacing + modOff; cx <= trackFront + cleatSpacing; cx += cleatSpacing) {
      ctx.moveTo(cx, yTop + trackWidth * 0.10);
      ctx.lineTo(cx, yTop + trackWidth * 0.90);
    }
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.045);
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = Math.max(1.2, strokeWidth * 0.84);
    ctx.stroke();
  };

  drawSingleTrack(-trackOuterY, trackOffsetL);
  drawSingleTrack(trackInnerY, trackOffsetR);

  // Contoured Chi-Ha side fenders:
  // Exposed front sprocket tips -> angled front mudguards -> narrowed mid-hull sponsons (showing outer track teeth) -> angled rear muffler fenders
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(1.2, strokeWidth * 0.78);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.24 * r, side * 0.48 * r);
    ctx.lineTo(1.24 * r, side * 0.68 * r);
    ctx.lineTo(0.64 * r, side * 0.68 * r);
    ctx.lineTo(0.46 * r, side * 0.56 * r);
    ctx.lineTo(-0.46 * r, side * 0.56 * r);
    ctx.lineTo(-0.70 * r, side * 0.68 * r);
    ctx.lineTo(-1.38 * r, side * 0.68 * r);
    ctx.lineTo(-1.38 * r, side * 0.48 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();
  }

  // Main elongated Type 97 Chi-Ha armored hull body
  ctx.beginPath();
  ctx.moveTo(-1.36 * r, -0.49 * r);
  ctx.lineTo(1.28 * r, -0.49 * r);
  ctx.lineTo(1.38 * r, -0.36 * r);
  ctx.lineTo(1.38 * r, 0.36 * r);
  ctx.lineTo(1.28 * r, 0.49 * r);
  ctx.lineTo(-1.36 * r, 0.49 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  // Sloped front transmission glacis & twin bolted inspection hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(0.98 * r, -0.47 * r);
  ctx.lineTo(1.26 * r, -0.47 * r);
  ctx.lineTo(1.35 * r, -0.34 * r);
  ctx.lineTo(1.35 * r, 0.34 * r);
  ctx.lineTo(1.26 * r, 0.47 * r);
  ctx.lineTo(0.98 * r, 0.47 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.04 * r, side < 0 ? -0.37 * r : 0.09 * r, 0.22 * r, 0.28 * r, r * 0.032);
    fillDarkPlate();
    ctx.stroke();
  }

  // Front bow tow clevis knob
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, 1.33 * r, -0.075 * r, 0.09 * r, 0.15 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Asymmetric upper fighting compartment front deck (starboard driver hood + port bow MG casemate)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.62 * r, 0.08 * r, 0.32 * r, 0.34 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  // Starboard driver's forward armored vision slit
  ctx.beginPath();
  ctx.moveTo(0.86 * r, 0.14 * r);
  ctx.lineTo(0.86 * r, 0.36 * r);
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.050);
  ctx.stroke();

  // Port-front (-Y) raised bow MG casemate armor brow
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.66 * r, -0.42 * r, 0.30 * r, 0.34 * r, r * 0.04);
  fillLightPlate();
  ctx.stroke();

  // Rear engine compartment deck plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.30 * r, -0.44 * r, 0.86 * r, 0.88 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Iconic central rectangular slatted radiator cooling grille behind the turret bustle
  const grX = -0.98 * r;
  const grY = -0.21 * r;
  const grW = 0.46 * r;
  const grH = 0.42 * r;
  roundRectPath(ctx, grX, grY, grW, grH, r * 0.032);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.stroke();

  ctx.strokeStyle = trackCleat;
  ctx.lineWidth = Math.max(0.95, r * 0.038);
  ctx.beginPath();
  for (let i = 1; i <= 5; i++) {
    const lx = grX + (grW * i) / 6;
    ctx.moveTo(lx, grY + 0.035 * r);
    ctx.lineTo(lx, grY + grH - 0.035 * r);
  }
  ctx.stroke();

  // Transverse rear-deck pioneer shovel strapped across the stern
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.4, r * 0.062);
  ctx.beginPath();
  ctx.moveTo(-1.24 * r, -0.32 * r);
  ctx.lineTo(-1.24 * r, 0.24 * r);
  ctx.stroke();
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -1.30 * r, 0.22 * r, 0.12 * r, 0.15 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Twin symmetrical perforated cylindrical mufflers & curved exhaust pipes on both rear fenders
  for (const side of [-1, 1]) {
    // Curved exhaust feed pipe from engine deck out to muffler
    ctx.beginPath();
    ctx.moveTo(-0.72 * r, side * 0.44 * r);
    ctx.quadraticCurveTo(-0.74 * r, side * 0.60 * r, -0.84 * r, side * 0.60 * r);
    ctx.lineWidth = Math.max(1.7, r * 0.075);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();
    ctx.lineWidth = Math.max(1.0, r * 0.042);
    ctx.strokeStyle = gunFill;
    ctx.stroke();

    // Exhaust tailpipe tip jutting slightly aft
    ctx.beginPath();
    ctx.moveTo(-1.34 * r, side * 0.60 * r);
    ctx.lineTo(-1.43 * r, side * 0.60 * r);
    ctx.lineWidth = Math.max(1.7, r * 0.075);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();

    // Perforated cylindrical muffler drum
    const mufY = side < 0 ? -0.68 * r : 0.51 * r;
    ctx.fillStyle = gunFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.74;
    roundRectPath(ctx, -1.36 * r, mufY, 0.52 * r, 0.17 * r, r * 0.065);
    ctx.fill();
    ctx.stroke();

    // Perforated muffler shroud band lines
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = Math.max(0.9, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(-1.22 * r, mufY + 0.02 * r);
    ctx.lineTo(-1.22 * r, mufY + 0.15 * r);
    ctx.moveTo(-1.08 * r, mufY + 0.02 * r);
    ctx.lineTo(-1.08 * r, mufY + 0.15 * r);
    ctx.moveTo(-0.94 * r, mufY + 0.02 * r);
    ctx.lineTo(-0.94 * r, mufY + 0.15 * r);
    ctx.stroke();
  }

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.05 * r, 0, 0.44 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Type 97 Auto MG (x = 0.96r, y = -0.24r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.96 * r, -0.24 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.13, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.040 * r, 0.28 * r, 0.080 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // =========================================================================
  // 2. ELONGATED SHINHOTO CHI-HA TURRET, 47MM TYPE 1 GUN & REAR BUSTLE MG
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.34, Math.max(0, mainRecoilPx));

  // Long high-velocity 47mm Type 1 anti-tank cannon barrel (muzzle tip at (17 + 39) / 25 = 2.24r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.72 * r - mainKick, -0.052 * r, 1.52 * r, 0.104 * r);
  ctx.fill();
  ctx.stroke();

  // Sleek muzzle step collar near tip
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(2.12 * r - mainKick, -0.064 * r, 0.12 * r, 0.128 * r);
  ctx.fill();
  ctx.stroke();

  // Protruding rectangular armored external 47mm gun mantlet housing
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.42 * r - mainKick * 0.40, -0.128 * r, 0.36 * r, 0.256 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();

  // Straight-rear port-bustle ball-mount Type 97 Auto MG (anchored at (-0.58r, -0.12r), angleOffset: 180)
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.13, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.58 * r, -0.12 * r);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.040 * r, 0.28 * r, 0.080 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Elongated Shinhoto Chi-Ha ("New Turret") body: rounded front sweeping back into deep flat bustle
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.58 * r, -0.31 * r);
  ctx.lineTo(0.06 * r, -0.42 * r);
  ctx.arc(0.06 * r, 0, 0.42 * r, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.lineTo(-0.58 * r, 0.31 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Front turret bolted mantlet collar plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.38 * r, -0.20 * r, 0.12 * r, 0.40 * r, r * 0.038);
  fillMidPlate();
  ctx.stroke();

  // Iconic horseshoe tubular rail hugging the front-and-side Shinhoto turret edge
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.048);
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.34 * r);
  ctx.lineTo(0.06 * r, -0.45 * r);
  ctx.arc(0.06 * r, 0, 0.45 * r, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.lineTo(-0.46 * r, 0.34 * r);
  ctx.stroke();

  // Starboard-offset (+Y) raised circular split-hatch commander's cupola
  const cupX = 0.02 * r;
  const cupY = 0.14 * r;
  const cupR = 0.195 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.arc(cupX, cupY, cupR, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.135 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.13 * r);
  ctx.lineTo(cupX, cupY + 0.13 * r);
  ctx.stroke();

  // Port-side (-Y) twin rectangular loader's roof hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -0.20 * r, -0.31 * r, 0.34 * r, 0.21 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.03 * r, -0.30 * r);
  ctx.lineTo(-0.03 * r, -0.11 * r);
  ctx.stroke();

  // Rear bustle ammunition/escape roof seam line
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(-0.26 * r, -0.35 * r);
  ctx.lineTo(-0.26 * r, 0.35 * r);
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Shishi (Type 97 Chi-Ha Kai)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildChiHaSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.8" y="-13.6" width="57.6" height="4.0" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-28.8" y="9.6" width="57.6" height="4.0" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <path d="M 24.8,-9.6 L 24.8,-13.6 L 12.8,-13.6 L 9.2,-11.2 L -9.2,-11.2 L -14.0,-13.6 L -27.6,-13.6 L -27.6,-9.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M 24.8,9.6 L 24.8,13.6 L 12.8,13.6 L 9.2,11.2 L -9.2,11.2 L -14.0,13.6 L -27.6,13.6 L -27.6,9.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <polygon points="-27.2,-9.8 25.6,-9.8 27.6,-7.2 27.6,7.2 25.6,9.8 -27.2,9.8" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="19.6,-9.4 25.2,-9.4 27.0,-6.8 27.0,6.8 25.2,9.4 19.6,9.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="12.4" y="1.6" width="6.4" height="6.8" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="13.2" y="-8.4" width="6.0" height="6.8" rx="0.9" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.0" y="-8.8" width="17.2" height="17.6" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-19.6" y="-4.2" width="9.2" height="8.4" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-27.2" y="-13.6" width="10.4" height="3.4" rx="1.3" fill="#999999" stroke="#555555" stroke-width="1.2"/>
        <rect x="-27.2" y="10.2" width="10.4" height="3.4" rx="1.3" fill="#999999" stroke="#555555" stroke-width="1.2"/>
        <circle cx="1.0" cy="0" r="8.8" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="translate(19.2, -4.8)">
          <rect x="0.8" y="-0.8" width="5.6" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <g transform="rotate(0)">
          <rect x="14.4" y="-1.1" width="30.4" height="2.2" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="8.4" y="-2.5" width="7.2" height="5.0" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <g transform="translate(-11.6, -2.4) rotate(180)">
            <rect x="0.8" y="-0.8" width="5.6" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          </g>
          <path d="M -11.6,-6.2 L 1.2,-8.4 A 8.4,8.4 0 0 1 1.2,8.4 L -11.6,6.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <rect x="7.6" y="-4.0" width="2.4" height="8.0" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="0.4" cy="2.8" r="3.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="0.4" cy="2.8" r="2.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="-4.0" y="-6.2" width="6.8" height="4.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `;
}

/**
 * Draws the Taka (Type 3 Chi-Nu) medium tank top-down to exact blueprint
 * proportions (~2.28:1 hull length-to-width): narrow exposed mid-hull steel
 * treads, wide front mudguards with headlamps and starboard bedroll, angled
 * superstructure shoulders, twin front transmission hatches, port-front bow
 * hull ball-mount auto cannon, slatted rear radiator deck with twin louvered
 * fender mufflers, wide flat-sided hexagonal welded turret, long 75mm Type 3
 * cannon with recuperator sleeve and flanged muzzle collar, and a 360-degree
 * autonomous pintle auto turret atop the starboard commander's cupola.
 */
export function drawChiNuChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.078));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.10), bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.21), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.42);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.42);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.12)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.24)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillLightPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullLightFill;
      ctx.fill();
    }
  };

  // =========================================================================
  // 1. TYPE 3 CHI-NU ELONGATED HULL & EXPOSED-SIDE TRACKS (~2.28:1 L/W)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackFront = 1.46 * r;
  const trackRear = -1.50 * r;
  const trackLen = trackFront - trackRear;
  const trackOuterY = 0.65 * r;
  const trackWidth = 0.19 * r;
  const trackInnerY = trackOuterY - trackWidth;
  const cleatSpacing = Math.max(3.0, r * 0.155);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.042);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.15, r * 0.048);
    ctx.beginPath();
    for (let cx = trackRear - cleatSpacing + modOff; cx <= trackFront + cleatSpacing; cx += cleatSpacing) {
      ctx.moveTo(cx, yTop + trackWidth * 0.08);
      ctx.lineTo(cx, yTop + trackWidth * 0.92);
    }
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.042);
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = Math.max(1.2, strokeWidth * 0.84);
    ctx.stroke();
  };

  drawSingleTrack(-trackOuterY, trackOffsetL);
  drawSingleTrack(trackInnerY, trackOffsetR);

  // Contoured Chi-Nu side fenders:
  // Rectangular front mudguards -> diagonal inward cut -> narrowed mid-hull sponsons (showing track teeth) -> rear muffler fenders
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(1.2, strokeWidth * 0.78);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.42 * r, side * 0.45 * r);
    ctx.lineTo(1.42 * r, side * 0.65 * r);
    ctx.lineTo(0.88 * r, side * 0.65 * r);
    ctx.lineTo(0.68 * r, side * 0.56 * r);
    ctx.lineTo(-0.74 * r, side * 0.56 * r);
    ctx.lineTo(-0.88 * r, side * 0.65 * r);
    ctx.lineTo(-1.48 * r, side * 0.65 * r);
    ctx.lineTo(-1.48 * r, side * 0.45 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();
  }

  // Twin front fender headlamps (+1.28r, ±0.55r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(1.27 * r, side * 0.55 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Starboard (+Y) front fender stowed canvas bedroll pack
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.94 * r, 0.49 * r, 0.25 * r, 0.13 * r, r * 0.05);
  fillDarkPlate();
  ctx.stroke();

  // Main straight-sided Chi-Nu armored hull body with angled superstructure shoulders
  ctx.beginPath();
  ctx.moveTo(-1.46 * r, -0.47 * r);
  ctx.lineTo(0.66 * r, -0.47 * r);
  ctx.lineTo(0.86 * r, -0.46 * r);
  ctx.lineTo(1.38 * r, -0.46 * r);
  ctx.lineTo(1.38 * r, 0.46 * r);
  ctx.lineTo(0.86 * r, 0.46 * r);
  ctx.lineTo(0.66 * r, 0.47 * r);
  ctx.lineTo(-1.46 * r, 0.47 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  // Sloped front transmission glacis deck & twin bolted rectangular inspection hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.86 * r, -0.44 * r, 0.48 * r, 0.88 * r, r * 0.032);
  fillMidPlate();
  ctx.stroke();

  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.96 * r, side < 0 ? -0.37 * r : 0.06 * r, 0.30 * r, 0.31 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
  }

  // Front bow tow clevis
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, 1.34 * r, -0.07 * r, 0.09 * r, 0.14 * r, r * 0.024);
  ctx.fill();
  ctx.stroke();

  // Angled upper fighting compartment front casemate (driver's visor starboard + bow auto-cannon brow port)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(0.54 * r, -0.54 * r);
  ctx.lineTo(0.84 * r, -0.42 * r);
  ctx.lineTo(0.84 * r, 0.42 * r);
  ctx.lineTo(0.54 * r, 0.54 * r);
  ctx.lineTo(0.42 * r, 0.54 * r);
  ctx.lineTo(0.42 * r, -0.54 * r);
  ctx.closePath();
  fillLightPlate();
  ctx.stroke();

  // Starboard (+Y) driver's armored vision slot
  ctx.beginPath();
  ctx.moveTo(0.76 * r, 0.14 * r);
  ctx.lineTo(0.76 * r, 0.34 * r);
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.048);
  ctx.stroke();

  // Rear engine compartment deck plate (-1.42r .. -0.56r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.42 * r, -0.44 * r, 0.86 * r, 0.88 * r, r * 0.036);
  fillMidPlate();
  ctx.stroke();

  // Central slatted rectangular radiator grille flanked by twin side engine hatches
  const grX = -0.96 * r;
  const grY = -0.15 * r;
  const grW = 0.34 * r;
  const grH = 0.30 * r;
  roundRectPath(ctx, grX, grY, grW, grH, r * 0.028);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.stroke();

  ctx.strokeStyle = trackCleat;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  for (let i = 1; i <= 4; i++) {
    const lx = grX + (grW * i) / 5;
    ctx.moveTo(lx, grY + 0.03 * r);
    ctx.lineTo(lx, grY + grH - 0.03 * r);
  }
  ctx.stroke();

  // Twin side inspection hatches beside radiator grille
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -0.94 * r, side < 0 ? -0.39 * r : 0.20 * r, 0.28 * r, 0.19 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
  }

  // Twin rear stern access hatches
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.39 * r, side < 0 ? -0.40 * r : 0.11 * r, 0.27 * r, 0.29 * r, r * 0.028);
    fillDarkPlate();
    ctx.stroke();
  }
  // Small center stern service plate
  roundRectPath(ctx, -1.36 * r, -0.075 * r, 0.18 * r, 0.15 * r, r * 0.022);
  fillDarkPlate();
  ctx.stroke();

  // Pioneer shovel strapped along port (-Y) rear flank fender
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.3, r * 0.056);
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.53 * r);
  ctx.lineTo(-0.92 * r, -0.53 * r);
  ctx.stroke();
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  roundRectPath(ctx, -1.00 * r, -0.57 * r, 0.12 * r, 0.08 * r, r * 0.022);
  ctx.fill();
  ctx.stroke();

  // Twin rear fender louvered muffler cages & exhaust tips
  for (const side of [-1, 1]) {
    const mufY = side < 0 ? -0.64 * r : 0.49 * r;
    // Exhaust tailpipe tip
    ctx.beginPath();
    ctx.moveTo(-1.44 * r, side * 0.565 * r);
    ctx.lineTo(-1.52 * r, side * 0.565 * r);
    ctx.lineWidth = Math.max(1.6, r * 0.070);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();

    // Rectangular perforated muffler shroud
    ctx.fillStyle = gunFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.72;
    roundRectPath(ctx, -1.46 * r, mufY, 0.44 * r, 0.15 * r, r * 0.036);
    ctx.fill();
    ctx.stroke();

    // Shroud grid ribs
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = Math.max(0.85, r * 0.030);
    ctx.beginPath();
    for (let i = 1; i <= 3; i++) {
      const rx = -1.46 * r + (0.44 * r * i) / 4;
      ctx.moveTo(rx, mufY + 0.02 * r);
      ctx.lineTo(rx, mufY + 0.13 * r);
    }
    ctx.stroke();
  }

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.02 * r, 0, 0.46 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Auto Cannon (x = 0.84r, y = -0.22r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.84 * r, -0.22 * r);
  ctx.rotate(bowRelAngle);
  const bowKick = Math.min(r * 0.14, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - bowKick, -0.046 * r, 0.30 * r, 0.092 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  // Compact auto-cannon muzzle sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.fillRect(0.27 * r - bowKick, -0.056 * r, 0.07 * r, 0.112 * r);
  ctx.strokeRect(0.27 * r - bowKick, -0.056 * r, 0.07 * r, 0.112 * r);
  // Armored ball socket
  ctx.beginPath();
  ctx.arc(0, 0, 0.112 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // =========================================================================
  // 2. LARGE HEXAGONAL CHI-NU TURRET, 75MM TYPE 3 CANNON & 360° AUTO TURRET
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.36, Math.max(0, mainRecoilPx));

  // Long tapered 75mm Type 3 tank cannon (muzzle tip at (20 + 39) / 25 = 2.36r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainKick, -0.072 * r);
  ctx.lineTo(2.26 * r - mainKick, -0.055 * r);
  ctx.lineTo(2.26 * r - mainKick, 0.055 * r);
  ctx.lineTo(0.76 * r - mainKick, 0.072 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Characteristic Type 3 75mm flanged cylindrical muzzle ring collar (2.24r .. 2.36r)
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 2.24 * r - mainKick, -0.076 * r, 0.12 * r, 0.152 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Heavy cylindrical recoil recuperator jacket forward of mantlet (0.68r .. 1.16r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.68 * r - mainKick * 0.45, -0.095 * r, 0.48 * r, 0.190 * r, r * 0.028);
  ctx.fill();
  ctx.stroke();

  // Protruding bolted rectangular gun mantlet housing (0.48r .. 0.72r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.48 * r - mainKick * 0.25, -0.165 * r, 0.24 * r, 0.330 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();

  // Large flat-sided hexagonal welded Type 3 Chi-Nu turret outer shell
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.58 * r, -0.24 * r);
  ctx.lineTo(0.16 * r, -0.49 * r);
  ctx.lineTo(-0.76 * r, -0.33 * r);
  ctx.lineTo(-0.76 * r, 0.33 * r);
  ctx.lineTo(0.16 * r, 0.49 * r);
  ctx.lineTo(0.58 * r, 0.24 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
  }

  // Sloped turret roof deck bevel (inner hexagonal roof plate)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(0.48 * r, -0.18 * r);
  ctx.lineTo(0.14 * r, -0.39 * r);
  ctx.lineTo(-0.66 * r, -0.25 * r);
  ctx.lineTo(-0.66 * r, 0.25 * r);
  ctx.lineTo(0.14 * r, 0.39 * r);
  ctx.lineTo(0.48 * r, 0.18 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Front turret roof ventilator dome
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.32 * r, 0, 0.072 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Port-side (-Y) rectangular loader's roof hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.14 * r, -0.34 * r, 0.32 * r, 0.22 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.02 * r, -0.33 * r);
  ctx.lineTo(0.02 * r, -0.13 * r);
  ctx.stroke();

  // Rear turret bustle seam line
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(-0.34 * r, -0.31 * r);
  ctx.lineTo(-0.34 * r, 0.31 * r);
  ctx.stroke();

  // Starboard (+Y) raised circular commander's cupola (0.02r, 0.20r)
  const cupX = 0.02 * r;
  const cupY = 0.20 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.19 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.135 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- 360-Degree Autonomous Commander's Cupola Auto Turret (0.02r, 0.20r) ---
  const cupRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  const cupKick = Math.min(r * 0.14, Math.max(0, cupolaRecoilPx));
  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.03 * r - cupKick, -0.044 * r, 0.36 * r, 0.088 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.102 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Taka (Type 3 Chi-Nu)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildChiNuSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90) translate(-4, 0)">
        <rect x="-30.0" y="-13.0" width="59.2" height="3.8" rx="0.9" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.0" y="9.2" width="59.2" height="3.8" rx="0.9" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <path d="M 28.4,-9.0 L 28.4,-13.0 L 17.6,-13.0 L 13.6,-11.2 L -14.8,-11.2 L -17.6,-13.0 L -29.6,-13.0 L -29.6,-9.0 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M 28.4,9.0 L 28.4,13.0 L 17.6,13.0 L 13.6,11.2 L -14.8,11.2 L -17.6,13.0 L -29.6,13.0 L -29.6,9.0 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="25.4" cy="-11.0" r="1.1" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <circle cx="25.4" cy="11.0" r="1.1" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <rect x="18.8" y="9.8" width="5.0" height="2.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <polygon points="-29.2,-9.4 13.2,-9.4 17.2,-9.2 27.6,-9.2 27.6,9.2 17.2,9.2 13.2,9.4 -29.2,9.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="17.2" y="-8.8" width="9.6" height="17.6" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="19.2" y="-7.4" width="6.0" height="6.2" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="19.2" y="1.2" width="6.0" height="6.2" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <polygon points="10.8,-10.8 16.8,-8.4 16.8,8.4 10.8,10.8 8.4,10.8 8.4,-10.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-28.4" y="-8.8" width="17.2" height="17.6" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-19.2" y="-3.0" width="6.8" height="6.0" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <rect x="-27.8" y="-8.0" width="5.4" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.8" y="2.2" width="5.4" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-29.2" y="-12.8" width="8.8" height="3.0" rx="0.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
        <rect x="-29.2" y="9.8" width="8.8" height="3.0" rx="0.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
        <circle cx="0.4" cy="0" r="9.2" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="translate(16.8, -4.4)">
          <rect x="0.8" y="-0.9" width="6.0" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.2" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <g transform="rotate(0)">
          <polygon points="15.2,-1.44 45.2,-1.1 45.2,1.1 15.2,1.44" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="44.8" y="-1.52" width="2.4" height="3.04" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="13.6" y="-1.9" width="9.6" height="3.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          <rect x="9.6" y="-3.3" width="4.8" height="6.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <polygon points="11.6,-4.8 3.2,-9.8 -15.2,-6.6 -15.2,6.6 3.2,9.8 11.6,4.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <polygon points="9.6,-3.6 2.8,-7.8 -13.2,-5.0 -13.2,5.0 2.8,7.8 9.6,3.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="6.4" cy="0" r="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="-2.8" y="-6.8" width="6.4" height="4.4" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="0.4" cy="4.0" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <g transform="translate(0.4, 4.0)">
            <rect x="0.6" y="-0.9" width="7.2" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.0" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `;
}

/**
 * Draws the Kuro (Type 5 Chi-Ri) Tier 6 medium-heavy tank top-down in a clean,
 * bold Diep.io-meets-Otherworld style at true blueprint proportions (~2.3:1):
 * long narrow hull with exposed outer side track treads, rectangular front
 * mudguards with starboard pioneer shovel and headlamp, port-front 37mm bow
 * hull auto cannon, split slatted rear engine grilles with starboard coiled
 * tow cables, wide transverse rear cylindrical muffler with twin curved pipes,
 * massive flat-sided hexagonal autoloader turret, port turret wall MG detail,
 * port octagonal commander's cupola with 360-degree auto turret, and a long
 * high-velocity 75mm Type 5 cannon with heavy recoil jacket and muzzle collar.
 */
export function drawChiRiChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill
    ? fillColor
    : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const hullLightFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.14), bodyFlash);
  const turretRoofFill = isGradFill
    ? fillColor
    : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.4);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.4);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillLightPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullLightFill;
      ctx.fill();
    }
  };

  // =========================================================================
  // 1. TYPE 5 CHI-RI HULL, EXPOSED SIDE TRACKS, TRANSVERSE MUFFLER & 37MM BOW
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.54 * r;
  const trackFrontX = 1.50 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.66 * r;
  const trackInnerY = 0.47 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.025, yTop + r * 0.02, trackLen - r * 0.05, trackW - r * 0.04, r * 0.025);
    ctx.clip();

    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.1, r * 0.044);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.02);
      ctx.lineTo(tx, yTop + trackW - r * 0.02);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Twin curved rear exhaust pipes feeding the iconic transverse Chi-Ri muffler
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(2.0, r * 0.088);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.46 * r, side * 0.24 * r);
    ctx.quadraticCurveTo(-1.58 * r, side * 0.30 * r, -1.59 * r, side * 0.41 * r);
    ctx.stroke();
  }
  ctx.strokeStyle = gunFill;
  ctx.lineWidth = Math.max(1.1, r * 0.044);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.46 * r, side * 0.24 * r);
    ctx.quadraticCurveTo(-1.58 * r, side * 0.30 * r, -1.59 * r, side * 0.41 * r);
    ctx.stroke();
  }

  // Wide perforated transverse cylindrical muffler spanning the rear bulkhead (-1.66r .. -1.53r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, -1.66 * r, -0.44 * r, 0.13 * r, 0.88 * r, r * 0.055);
  ctx.fill();
  ctx.stroke();
  // Muffler center mesh shield & end band rings
  ctx.fillStyle = ventFill;
  ctx.fillRect(-1.64 * r, -0.30 * r, 0.09 * r, 0.60 * r);
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(0.85, r * 0.028);
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) {
    const sy = i * 0.11 * r;
    ctx.moveTo(-1.65 * r, sy);
    ctx.lineTo(-1.54 * r, sy);
  }
  ctx.stroke();

  // Contoured side fenders: wide rectangular front mudguards + narrowed mid-hull sponsons
  // exposing the outer serrated track treads along both flanks, plus short rear track caps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.46 * r, side * 0.47 * r);
    ctx.lineTo(1.46 * r, side * 0.66 * r);
    ctx.lineTo(0.96 * r, side * 0.66 * r);
    ctx.lineTo(0.74 * r, side * 0.56 * r);
    ctx.lineTo(-1.40 * r, side * 0.56 * r);
    ctx.lineTo(-1.44 * r, side * 0.66 * r);
    ctx.lineTo(-1.52 * r, side * 0.66 * r);
    ctx.lineTo(-1.52 * r, side * 0.47 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();
  }

  // Starboard (+Y) front fender pioneer shovel & diagonal front headlamp bracket
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.68);
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 1.00 * r, 0.545 * r, 0.24 * r, 0.045 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.23 * r, 0.525 * r);
  ctx.lineTo(1.37 * r, 0.568 * r);
  ctx.lineTo(1.23 * r, 0.610 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal headlamp / fender tool mount near starboard front shoulder (+Y)
  ctx.save();
  ctx.translate(0.92 * r, 0.54 * r);
  ctx.rotate(-0.68);
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, -0.07 * r, -0.048 * r, 0.14 * r, 0.096 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main long rectangular Type 5 Chi-Ri armored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-1.50 * r, -0.52 * r);
  ctx.lineTo(0.74 * r, -0.52 * r);
  ctx.lineTo(0.96 * r, -0.47 * r);
  ctx.lineTo(1.44 * r, -0.47 * r);
  ctx.lineTo(1.44 * r, 0.47 * r);
  ctx.lineTo(0.96 * r, 0.47 * r);
  ctx.lineTo(0.74 * r, 0.52 * r);
  ctx.lineTo(-1.50 * r, 0.52 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin front bow tow hooks on nose plate
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.40 * r, side * 0.26 * r - 0.036 * r, 0.08 * r, 0.072 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // Sloped front transmission deck with twin bolted inspection hatches (+0.92r .. +1.40r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.92 * r, -0.44 * r, 0.48 * r, 0.88 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const hy of [-0.36 * r, 0.08 * r]) {
    roundRectPath(ctx, 1.05 * r, hy, 0.28 * r, 0.28 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
  }

  // Stepped upper front glacis breastplate (+0.62r .. +0.94r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.50 * r);
  ctx.lineTo(0.74 * r, -0.50 * r);
  ctx.lineTo(0.92 * r, -0.43 * r);
  ctx.lineTo(0.92 * r, 0.43 * r);
  ctx.lineTo(0.74 * r, 0.50 * r);
  ctx.lineTo(0.62 * r, 0.50 * r);
  ctx.closePath();
  fillLightPlate();
  ctx.stroke();

  // Starboard (+Y) driver's armored visor housing & forward hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.66 * r, 0.11 * r, 0.24 * r, 0.29 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.84 * r, 0.16 * r, 0.045 * r, 0.19 * r);

  // Rear engine deck plate (-1.46r .. -0.68r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, -1.46 * r, -0.49 * r, 0.78 * r, 0.98 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Split central slatted radiator cooling grilles (larger front grille + rear secondary grille)
  const drawSlattedGrille = (gx, gy, gw, gh, slats) => {
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.74;
    roundRectPath(ctx, gx, gy, gw, gh, r * 0.025);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= slats; s++) {
      const sx = gx + (gw * s) / (slats + 1);
      ctx.moveTo(sx, gy + r * 0.02);
      ctx.lineTo(sx, gy + gh - r * 0.02);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.022);
    ctx.stroke();
  };
  drawSlattedGrille(-1.10 * r, -0.22 * r, 0.34 * r, 0.44 * r, 4);
  drawSlattedGrille(-1.41 * r, -0.22 * r, 0.24 * r, 0.38 * r, 3);

  // Port (-Y) rear deck round filler caps & access hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, -1.16 * r, -0.45 * r, 0.34 * r, 0.18 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  for (const cxCap of [-1.27 * r, -1.39 * r]) {
    ctx.beginPath();
    ctx.arc(cxCap, -0.36 * r, 0.048 * r, 0, Math.PI * 2);
    fillDarkPlate();
    ctx.stroke();
  }

  // Starboard (+Y) rear deck coiled steel tow cable loops & shackles (signature Chi-Ri detail)
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.038);
  ctx.beginPath();
  ctx.moveTo(-0.80 * r, 0.34 * r);
  ctx.quadraticCurveTo(-0.98 * r, 0.48 * r, -1.18 * r, 0.38 * r);
  ctx.quadraticCurveTo(-1.34 * r, 0.28 * r, -1.36 * r, 0.42 * r);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.82 * r, 0.42 * r);
  ctx.quadraticCurveTo(-1.08 * r, 0.28 * r, -1.32 * r, 0.44 * r);
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  for (const sx of [-0.82 * r, -1.35 * r]) {
    ctx.beginPath();
    ctx.arc(sx, 0.38 * r, 0.042 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Turret ring seat
  ctx.beginPath();
  ctx.arc(0.02 * r, 0, 0.48 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.stroke();

  // --- Front-Left (-Y) 37mm Type 1 Secondary Hull Auto Cannon (anchored at (0.90r, -0.22r)) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.90 * r, -0.22 * r);
  ctx.rotate(bowRelAngle);
  const bowKick = Math.min(r * 0.16, Math.max(0, bowRecoilPx));
  // Long 37mm hull gun barrel extending cleanly past front glacis (0.04r .. 0.64r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.moveTo(0.04 * r - bowKick, -0.044 * r);
  ctx.lineTo(0.64 * r - bowKick, -0.032 * r);
  ctx.lineTo(0.64 * r - bowKick, 0.032 * r);
  ctx.lineTo(0.04 * r - bowKick, 0.044 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Stepped 37mm recoil sleeve & muzzle ring
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 0.04 * r - bowKick * 0.55, -0.062 * r, 0.21 * r, 0.124 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(0.57 * r - bowKick, -0.042 * r, 0.07 * r, 0.084 * r);
  ctx.strokeRect(0.57 * r - bowKick, -0.042 * r, 0.07 * r, 0.084 * r);
  // Armored ball-mount base socket
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // =========================================================================
  // 2. MASSIVE HEXAGONAL CHI-RI AUTOLOADER TURRET, 75MM CANNON & CUPOLA AUTO
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.38, Math.max(0, mainRecoilPx));

  // Long high-velocity 75mm Type 5 L/56.4 cannon barrel (muzzle tip at (24 + 43) / 25 = 2.68r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.80 * r - mainKick, -0.076 * r);
  ctx.lineTo(2.58 * r - mainKick, -0.054 * r);
  ctx.lineTo(2.58 * r - mainKick, 0.054 * r);
  ctx.lineTo(0.80 * r - mainKick, 0.076 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Compact flanged cylindrical muzzle collar (2.56r .. 2.68r)
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 2.56 * r - mainKick, -0.076 * r, 0.12 * r, 0.152 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Prominent stepped cylindrical recoil recuperator jacket forward of mantlet (0.72r .. 1.34r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.72 * r - mainKick * 0.45, -0.104 * r, 0.62 * r, 0.208 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  // Upper recoil cylinder ridge line
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainKick * 0.45, 0);
  ctx.lineTo(1.30 * r - mainKick * 0.45, 0);
  ctx.lineWidth = Math.max(0.85, r * 0.026);
  ctx.stroke();

  // Heavy protruding bolted rectangular gun mantlet housing (0.50r .. 0.78r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.50 * r - mainKick * 0.22, -0.180 * r, 0.28 * r, 0.360 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();

  // Port (-Y) turret cheek defensive ball-mount MG detail (distinctive Chi-Ri blueprint feature)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.save();
  ctx.translate(0.11 * r, -0.49 * r);
  ctx.rotate(-1.38);
  roundRectPath(ctx, 0, -0.032 * r, 0.21 * r, 0.064 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.065 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Massive angular flat-sided hexagonal Type 5 Chi-Ri turret with elongated autoloader bustle
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.25 * r);
  ctx.lineTo(0.18 * r, -0.52 * r);
  ctx.lineTo(-0.84 * r, -0.34 * r);
  ctx.lineTo(-0.84 * r, 0.34 * r);
  ctx.lineTo(0.18 * r, 0.52 * r);
  ctx.lineTo(0.62 * r, 0.25 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
  }

  // Inner beveled hexagonal roof deck
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(0.52 * r, -0.19 * r);
  ctx.lineTo(0.15 * r, -0.41 * r);
  ctx.lineTo(-0.74 * r, -0.26 * r);
  ctx.lineTo(-0.74 * r, 0.26 * r);
  ctx.lineTo(0.15 * r, 0.41 * r);
  ctx.lineTo(0.52 * r, 0.19 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Rear autoloader bustle seam & recessed service panel
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  ctx.beginPath();
  ctx.moveTo(-0.36 * r, -0.32 * r);
  ctx.lineTo(-0.36 * r, 0.32 * r);
  ctx.stroke();

  // Forward-right (+Y) turret ventilator / periscope dome
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.26 * r, 0.16 * r, 0.076 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Forward-left (-Y) twin rectangular roof access ports ahead of cupola
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.25 * r, -0.19 * r, 0.21 * r, 0.17 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.355 * r, -0.18 * r);
  ctx.lineTo(0.355 * r, -0.03 * r);
  ctx.stroke();

  // Port (-Y) raised octagonal commander's cupola (-0.06r, -0.22r)
  const cupX = -0.06 * r;
  const cupY = -0.22 * r;
  const drawOctagon = (cx, cy, rad) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  drawOctagon(cupX, cupY, 0.21 * r);
  fillDarkPlate();
  ctx.stroke();

  drawOctagon(cupX, cupY, 0.145 * r);
  fillMidPlate();
  ctx.stroke();

  // --- 360-Degree Autonomous Commander's Cupola Pintle Auto Turret (-0.06r, -0.22r) ---
  const cupRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  const cupKick = Math.min(r * 0.14, Math.max(0, cupolaRecoilPx));
  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.04 * r - cupKick, -0.044 * r, 0.42 * r, 0.088 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.12 * r - cupKick * 0.5, -0.068 * r, 0.25 * r, 0.136 * r, r * 0.024);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Kuro (Type 5 Chi-Ri)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildChiRiSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-78 -78 156 156" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90) translate(-10, 0)">
        <rect x="-30.8" y="-13.2" width="60.8" height="3.8" rx="0.9" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.8" y="9.4" width="60.8" height="3.8" rx="0.9" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <path d="M -29.2,-4.8 Q -31.6,-6.0 -31.8,-8.2" fill="none" stroke="#555555" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M -29.2,4.8 Q -31.6,6.0 -31.8,8.2" fill="none" stroke="#555555" stroke-width="2.0" stroke-linecap="round"/>
        <rect x="-33.2" y="-8.8" width="2.6" height="17.6" rx="1.1" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-32.8" y="-6.0" width="1.8" height="12.0" fill="#464a50"/>
        <path d="M 29.2,-9.4 L 29.2,-13.2 L 19.2,-13.2 L 14.8,-11.2 L -28.0,-11.2 L -28.8,-13.2 L -30.4,-13.2 L -30.4,-9.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M 29.2,9.4 L 29.2,13.2 L 19.2,13.2 L 14.8,11.2 L -28.0,11.2 L -28.8,13.2 L -30.4,13.2 L -30.4,9.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.0" y="10.9" width="4.8" height="0.9" rx="0.3" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <polygon points="24.6,10.5 27.4,11.35 24.6,12.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <polygon points="-30.0,-10.4 14.8,-10.4 19.2,-9.4 28.8,-9.4 28.8,9.4 19.2,9.4 14.8,10.4 -30.0,10.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="18.4" y="-8.8" width="9.6" height="17.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.0" y="-7.2" width="5.6" height="5.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="21.0" y="1.6" width="5.6" height="5.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <polygon points="12.4,-10.0 14.8,-10.0 18.4,-8.6 18.4,8.6 14.8,10.0 12.4,10.0" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="13.2" y="2.2" width="4.8" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="16.8" y="3.2" width="0.9" height="3.8" fill="#464a50"/>
        <rect x="-29.2" y="-9.8" width="15.6" height="19.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-22.0" y="-4.4" width="6.8" height="8.8" rx="0.5" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <rect x="-28.2" y="-4.4" width="4.8" height="7.6" rx="0.5" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <rect x="-23.2" y="-9.0" width="6.8" height="3.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <path d="M -16.0,6.8 Q -19.6,9.6 -23.6,7.6 Q -26.8,5.6 -27.2,8.4" fill="none" stroke="#555555" stroke-width="1.2"/>
        <circle cx="0.4" cy="0" r="9.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="translate(18.0, -4.4)">
          <polygon points="0.8,-0.88 12.8,-0.64 12.8,0.64 0.8,0.88" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <rect x="0.8" y="-1.24" width="4.2" height="2.48" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.3" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <g transform="rotate(0)">
          <polygon points="16.0,-1.52 51.6,-1.08 51.6,1.08 16.0,1.52" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="51.2" y="-1.52" width="2.4" height="3.04" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="14.4" y="-2.08" width="12.4" height="4.16" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          <rect x="10.0" y="-3.6" width="5.6" height="7.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <g transform="translate(2.2, -9.8) rotate(-79)">
            <rect x="0" y="-0.64" width="4.2" height="1.28" rx="0.3" fill="#999999" stroke="#555555" stroke-width="1.0"/>
            <circle cx="0" cy="0" r="1.3" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          </g>
          <polygon points="12.4,-5.0 3.6,-10.4 -16.8,-6.8 -16.8,6.8 3.6,10.4 12.4,5.0" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <polygon points="10.4,-3.8 3.0,-8.2 -14.8,-5.2 -14.8,5.2 3.0,8.2 10.4,3.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-7.2" y1="-6.4" x2="-7.2" y2="6.4" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="5.2" cy="3.2" r="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="5.0" y="-3.8" width="4.2" height="3.4" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <polygon points="2.7,-2.8 0.4,-0.5 -2.8,-0.5 -5.1,-2.8 -5.1,-6.0 -2.8,-8.3 0.4,-8.3 2.7,-6.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <g transform="translate(-1.2, -4.4)">
            <rect x="0.8" y="-0.88" width="8.4" height="1.76" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <rect x="-2.4" y="-1.36" width="5.0" height="2.72" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `;
}

/**
 * Draws the Mustang (M4 Sherman) medium tank top-down in a clean, bold
 * Diep.io-meets-Otherworld style with full-width welded hull and side track
 * sponsons, rounded front transmission nose, twin forward crew hatches,
 * front-right bow auto MG, louvered rear engine doors, cast rounded turret
 * with rear bustle, wide rotor mantlet, split-hatch commander cupola,
 * quick-cycling main cannon, and coaxial MG.
 */
export function drawShermanChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.25);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.25);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.sherman;

  // =========================================================================
  // 1. FULL-WIDTH M4 SHERMAN HULL, SPONSON COVERS & BOW AUTO MG (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.20 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.88 * r;
  const trackInnerY = 0.58 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.065);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.035);
    ctx.clip();

    const spacing = Math.max(5, r * 0.205);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Twin rear exhaust deflectors at transom (-1.26r, ±0.32r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -1.26 * r, -0.38 * r, 0.14 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.26 * r, 0.26 * r, 0.14 * r, 0.12 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-width welded Sherman hull & overhanging side track covers
  const hullRearX = -1.20 * r;
  const hullFrontX = 1.12 * r;
  const hullHalfW = 0.83 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Side track sponson cover panels with subtle seam dividers
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  for (const side of [-1, 1]) {
    const sy = side < 0 ? -0.82 * r : 0.62 * r;
    roundRectPath(ctx, -1.18 * r, sy, 2.26 * r, 0.20 * r, r * 0.04);
    fillMidPlate();
    ctx.stroke();

    // Front mudguard lip seam & rear tool rack seam
    ctx.beginPath();
    ctx.moveTo(0.84 * r, sy);
    ctx.lineTo(0.84 * r, sy + 0.20 * r);
    ctx.moveTo(-0.56 * r, sy);
    ctx.lineTo(-0.56 * r, sy + 0.20 * r);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.58);
    ctx.stroke();

    // Front fender headlight dome
    ctx.beginPath();
    ctx.arc(0.96 * r, side * 0.72 * r, 0.056 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunDarkFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.68;
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.78;
  }

  // Rounded cast/bolted front transmission nose cover
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  ctx.beginPath();
  ctx.moveTo(0.88 * r, -0.62 * r);
  ctx.lineTo(1.06 * r, -0.62 * r);
  ctx.quadraticCurveTo(1.17 * r, -0.58 * r, 1.17 * r, -0.44 * r);
  ctx.lineTo(1.17 * r, 0.44 * r);
  ctx.quadraticCurveTo(1.17 * r, 0.58 * r, 1.06 * r, 0.62 * r);
  ctx.lineTo(0.88 * r, 0.62 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Sloped upper front glacis plate band
  roundRectPath(ctx, 0.54 * r, -0.61 * r, 0.34 * r, 1.22 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Twin recessed forward crew hatches (driver left -Y, bow gunner right +Y)
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.46 * r : 0.22 * r;
    roundRectPath(ctx, 0.56 * r, hy, 0.23 * r, 0.24 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();
  }

  // Rear engine deck base behind turret
  roundRectPath(ctx, -1.16 * r, -0.61 * r, 0.62 * r, 1.22 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Twin side-by-side rectangular rear engine access doors
  for (const side of [-1, 1]) {
    const dy = side < 0 ? -0.52 * r : 0.04 * r;
    roundRectPath(ctx, -0.92 * r, dy, 0.33 * r, 0.48 * r, r * 0.035);
    fillDarkPlate();
    ctx.stroke();
  }

  // Transverse slatted rear radiator/air grille across the transom deck
  const rgx = -1.13 * r;
  const rgy = -0.52 * r;
  const rgw = 0.16 * r;
  const rgh = 1.04 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, rgx, rgy, rgw, rgh, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 6; s++) {
    const sy = rgy + (rgh * s) / 7;
    ctx.moveTo(rgx + 0.025 * r, sy);
    ctx.lineTo(rgx + rgw - 0.025 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.026);
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Front-Right Bow Hull Ball-Mount Auto MG (x = 0.98r, y = +0.36r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.98 * r, 0.36 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.03 * r - bowRecoilShift, -0.044 * r, 0.28 * r, 0.088 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. CAST ROUNDED SHERMAN TURRET, MAIN CANNON & COAXIAL MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Balanced Main Cannon (tip at 1.88r matching config) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.52 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.072 * r, 1.18 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.108 * r, 0.24 * r, 0.216 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial MG (right side / +Y, tip at 0.84r matching config) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.42 * r - coaxRecoil;
  const coaxY = 0.14 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.42 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // --- Cast Rounded Sherman Turret with Rear Radio Bustle ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.62 * r, -0.26 * r);
  ctx.quadraticCurveTo(-0.70 * r, 0, -0.62 * r, 0.26 * r);
  ctx.lineTo(-0.24 * r, 0.48 * r);
  ctx.arc(0.02 * r, 0, 0.51 * r, Math.PI * 0.62, -Math.PI * 0.62, true);
  ctx.lineTo(-0.62 * r, -0.26 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Wide rectangular cast rotor gun mantlet shield across turret front
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.40 * r, -0.32 * r, 0.17 * r, 0.64 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();

  // Prominent circular commander's split-hatch cupola on starboard-rear (+Y)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.14 * r, 0.20 * r, 0.195 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.14 * r, 0.20 * r, 0.135 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.27 * r, 0.20 * r);
  ctx.lineTo(-0.01 * r, 0.20 * r);
  ctx.stroke();

  // Circular loader's hatch on port-rear (-Y)
  ctx.beginPath();
  ctx.arc(-0.22 * r, -0.18 * r, 0.125 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Front roof ventilator / periscope cap
  ctx.beginPath();
  ctx.arc(0.18 * r, -0.02 * r, 0.068 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Mustang (M4 Sherman)
 * aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildShermanSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-27.7" y="-8.4" width="3.1" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-27.7" y="5.8" width="3.1" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-26.4" y="-19.4" width="53.7" height="6.6" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.4" y="12.8" width="53.7" height="6.6" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.4" y="-18.3" width="51.0" height="36.6" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="-26.0" y="-18.0" width="49.7" height="4.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-26.0" y="13.6" width="49.7" height="4.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="21.1" cy="-15.8" r="1.25" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="21.1" cy="15.8" r="1.25" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M 19.4,-13.6 L 23.3,-13.6 Q 25.7,-12.8 25.7,-9.7 L 25.7,9.7 Q 25.7,12.8 23.3,13.6 L 19.4,13.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="11.9" y="-13.4" width="7.5" height="26.8" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="12.3" y="-10.1" width="5.1" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="12.3" y="4.8" width="5.1" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-25.5" y="-13.4" width="13.6" height="26.8" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-20.2" y="-11.4" width="7.3" height="10.6" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-20.2" y="0.9" width="7.3" height="10.6" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-24.9" y="-11.4" width="3.5" height="22.8" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="translate(21.6, 7.9)">
          <rect x="0.8" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <rect x="15.4" y="-1.6" width="26.0" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="11.4" y="-2.4" width="5.3" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.2" y="2.3" width="9.2" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <path d="M -13.6,-5.7 Q -15.4,0 -13.6,5.7 L -5.3,10.6 A 11.2,11.2 0 1 0 -5.3,-10.6 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="8.8" y="-7.0" width="3.7" height="14.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <circle cx="-3.1" cy="4.4" r="4.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-3.1" cy="4.4" r="3.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-6.0" y1="4.4" x2="-0.2" y2="4.4" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-4.8" cy="-4.0" r="2.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="4.0" cy="-0.4" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'sherman');
}

/**
 * Draws the Volk (T-34-85) medium tank top-down in a clean, bold
 * Diep.io-meets-Otherworld style with sloped hull armor, rounded front and
 * rear mudguards, external cylindrical side fuel drums, spare track rack,
 * sloped bow with driver hatch and front-right bow auto MG, louvered rear
 * engine deck with circular transom cover and twin rear exhaust pipes,
 * elongated teardrop cast turret, long high-velocity main cannon, coaxial MG,
 * raised commander cupola, loader hatch, and twin roof ventilator domes.
 */
export function drawT34Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.28);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.28);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.t34;

  // =========================================================================
  // 1. SLOPED T-34 HULL, MUDGUARDS, FUEL DRUMS & REAR ENGINE DECK (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.24 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.90 * r;
  const trackInnerY = 0.58 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.06);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.21);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length sloped side track covers with rounded front & square rear mudguard flaps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.87 * r : 0.62 * r;
    const fw = 0.25 * r;
    // Main side fender rail covering upper track run
    roundRectPath(ctx, -1.22 * r, fy, 2.40 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Signature curved front mudguard flap over track nose
    roundRectPath(ctx, 0.96 * r, side < 0 ? -0.88 * r : 0.61 * r, 0.29 * r, 0.27 * r, r * 0.08);
    fillDarkPlate();
    ctx.stroke();

    // Compact rear mudguard flap
    roundRectPath(ctx, -1.25 * r, side < 0 ? -0.88 * r : 0.61 * r, 0.19 * r, 0.27 * r, r * 0.04);
    fillDarkPlate();
    ctx.stroke();
  }

  // Main sloped T-34 armored hull body
  const hullRearX = -1.22 * r;
  const hullFrontX = 1.15 * r;
  const hullHalfW = 0.72 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Sloped upper side cheek bevel lines
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(-1.02 * r, -0.58 * r);
  ctx.lineTo(0.68 * r, -0.58 * r);
  ctx.lineTo(1.13 * r, -0.70 * r);
  ctx.moveTo(-1.02 * r, 0.58 * r);
  ctx.lineTo(0.68 * r, 0.58 * r);
  ctx.lineTo(1.13 * r, 0.70 * r);
  ctx.stroke();

  // Steeply sloped front glacis plate band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.moveTo(0.66 * r, -0.58 * r);
  ctx.lineTo(1.12 * r, -0.68 * r);
  ctx.lineTo(1.12 * r, 0.68 * r);
  ctx.lineTo(0.66 * r, 0.58 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Driver's front-left rectangular armored hatch (-Y)
  roundRectPath(ctx, 0.62 * r, -0.44 * r, 0.27 * r, 0.30 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();

  // Front tow-hook cleats on lower nose
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 1.03 * r, -0.42 * r, 0.09 * r, 0.11 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 1.03 * r, 0.31 * r, 0.09 * r, 0.11 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // External cylindrical side fuel drums (2 on starboard +Y, 1 on port -Y)
  const drawFuelDrum = (dx, dy, dw, dh) => {
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.78;
    roundRectPath(ctx, dx, dy, dw, dh, r * 0.055);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx + dw * 0.25, dy);
    ctx.lineTo(dx + dw * 0.25, dy + dh);
    ctx.moveTo(dx + dw * 0.75, dy);
    ctx.lineTo(dx + dw * 0.75, dy + dh);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
    ctx.stroke();
  };
  drawFuelDrum(-0.96 * r, 0.66 * r, 0.35 * r, 0.19 * r);
  drawFuelDrum(-0.56 * r, 0.66 * r, 0.35 * r, 0.19 * r);
  drawFuelDrum(-0.84 * r, -0.85 * r, 0.38 * r, 0.19 * r);

  // Spare track link stowage strip on forward starboard fender (+Y)
  ctx.fillStyle = trackFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.14 * r, 0.69 * r, 0.50 * r, 0.14 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Rear engine deck frame behind turret
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.02 * r, -0.54 * r, 0.60 * r, 1.08 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Central engine-bay inspection hatch flanked by narrow dark side intake louvers
  roundRectPath(ctx, -0.72 * r, -0.23 * r, 0.27 * r, 0.46 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.71 * r, -0.44 * r, 0.25 * r, 0.14 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.71 * r, 0.30 * r, 0.25 * r, 0.14 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Wide multi-slat rear cooling transmission grille
  const tgx = -0.99 * r;
  const tgy = -0.45 * r;
  const tgw = 0.22 * r;
  const tgh = 0.90 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, tgx, tgy, tgw, tgh, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 5; s++) {
    const sy = tgy + (tgh * s) / 6;
    ctx.moveTo(tgx + 0.025 * r, sy);
    ctx.lineTo(tgx + tgw - 0.025 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.026);
  ctx.stroke();

  // Sloped rear transom strip with iconic circular bolted inspection cover & twin exhausts
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.20 * r, -0.54 * r, 0.18 * r, 1.08 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-1.11 * r, 0, 0.10 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Twin rear exhaust pipes emerging from the sloped transom (-1.24r, ±0.26r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.24 * r, -0.31 * r, 0.21 * r, 0.10 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.24 * r, 0.21 * r, 0.21 * r, 0.10 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.06 * r, 0, 0.54 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Front-Right Bow Hull Ball-Mount Auto MG (x = 0.98r, y = +0.34r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.98 * r, 0.34 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.03 * r - bowRecoilShift, -0.044 * r, 0.28 * r, 0.088 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. TEARDROP CAST T-34 TURRET, LONG CANNON & COAXIAL MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long High-Velocity Main Cannon (blueprint 85mm overhang) ---
  const recoilShift = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.60 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.068 * r, 1.82 * r, 0.136 * r);
  ctx.fill();
  ctx.stroke();

  // Barrel recoil collar sleeve & subtle muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.11 * r, 0.24 * r, 0.22 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(gunBaseX + 1.88 * r, -0.082 * r, 0.11 * r, 0.164 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial MG (right side / +Y, tip at 0.90r matching config) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.48 * r - coaxRecoil;
  const coaxY = 0.14 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.42 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // --- Elongated Teardrop Cast T-34 Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.66 * r, -0.22 * r);
  ctx.quadraticCurveTo(-0.74 * r, 0, -0.66 * r, 0.22 * r);
  ctx.quadraticCurveTo(-0.34 * r, 0.50 * r, 0.06 * r, 0.49 * r);
  ctx.quadraticCurveTo(0.46 * r, 0.45 * r, 0.54 * r, 0.22 * r);
  ctx.quadraticCurveTo(0.59 * r, 0, 0.54 * r, -0.22 * r);
  ctx.quadraticCurveTo(0.46 * r, -0.45 * r, 0.06 * r, -0.49 * r);
  ctx.quadraticCurveTo(-0.34 * r, -0.50 * r, -0.66 * r, -0.22 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner sloped cast turret roof rim inset
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.moveTo(-0.54 * r, -0.16 * r);
  ctx.quadraticCurveTo(-0.60 * r, 0, -0.54 * r, 0.16 * r);
  ctx.quadraticCurveTo(-0.26 * r, 0.39 * r, 0.06 * r, 0.38 * r);
  ctx.quadraticCurveTo(0.36 * r, 0.34 * r, 0.42 * r, 0.17 * r);
  ctx.lineTo(0.42 * r, -0.17 * r);
  ctx.quadraticCurveTo(0.36 * r, -0.34 * r, 0.06 * r, -0.38 * r);
  ctx.quadraticCurveTo(-0.26 * r, -0.39 * r, -0.54 * r, -0.16 * r);
  ctx.closePath();
  ctx.stroke();

  // Cast rounded front gun mantlet housing
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.42 * r, -0.22 * r, 0.24 * r, 0.44 * r, r * 0.08);
  fillMidPlate();
  ctx.stroke();

  // Raised circular commander's cupola (port-rear / -Y)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.14 * r, -0.18 * r, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.14 * r, -0.18 * r, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Circular loader's hatch (starboard-mid / +Y)
  ctx.beginPath();
  ctx.arc(-0.02 * r, 0.17 * r, 0.145 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Twin small round roof ventilator domes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  ctx.beginPath();
  ctx.arc(0.20 * r, -0.12 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.20 * r, 0.12 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Volk (T-34-85)
 * aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildT34Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-27.3" y="-19.8" width="54.6" height="7.0" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="12.8" width="54.6" height="7.0" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.8" y="-19.1" width="52.8" height="5.5" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.1" y="-19.4" width="6.4" height="5.9" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-27.5" y="-19.4" width="4.2" height="5.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.8" y="13.6" width="52.8" height="5.5" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.1" y="13.5" width="6.4" height="5.9" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-27.5" y="13.5" width="4.2" height="5.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.8" y="-15.8" width="52.1" height="31.6" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <polygon points="14.5,-12.8 24.6,-15.0 24.6,15.0 14.5,12.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="13.6" y="-9.7" width="5.9" height="6.6" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-21.1" y="14.5" width="7.7" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-12.3" y="14.5" width="7.7" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-18.5" y="-18.7" width="8.4" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-3.1" y="15.2" width="11.0" height="3.1" rx="0.7" fill="#585c63" stroke="#383b40" stroke-width="1.1"/>
        <rect x="-22.4" y="-11.9" width="13.2" height="23.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-15.8" y="-5.1" width="5.9" height="10.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-21.8" y="-9.9" width="4.8" height="19.8" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <rect x="-26.4" y="-11.9" width="4.0" height="23.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-24.4" cy="0" r="2.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.3" y="-6.8" width="4.6" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-27.3" y="4.6" width="4.6" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <circle cx="1.3" cy="0" r="11.9" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="translate(21.6, 7.5)">
          <rect x="0.8" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <rect x="17.2" y="-1.5" width="40.1" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="13.2" y="-2.4" width="5.3" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="54.6" y="-1.8" width="2.4" height="3.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="10.6" y="2.3" width="9.2" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <path d="M -14.5,-4.8 Q -16.3,0 -14.5,4.8 Q -7.5,11.0 1.3,10.8 Q 10.1,9.9 11.9,4.8 Q 13.0,0 11.9,-4.8 Q 10.1,-9.9 1.3,-10.8 Q -7.5,-11.0 -14.5,-4.8 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="9.2" y="-4.8" width="5.3" height="9.6" rx="1.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <circle cx="-3.1" cy="-4.0" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-3.1" cy="-4.0" r="2.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="-0.4" cy="3.7" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="4.4" cy="-2.6" r="1.25" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="4.4" cy="2.6" r="1.25" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 't34');
}

/**
 * Draws the Bronya (KV-1) heavy breakthrough tank chassis in a Diep.io aesthetic:
 * long slab-sided armored hull over broad covered treads with pairs of rear fender
 * stowage lockers, front-left bow ball-mount auto gun, twin circular rear transmission
 * inspection hatches, angular hexagonal welded turret with rounded gun mantlet,
 * coaxial MG with thermal glow, and a rear-turret ball-mount defensive auto MG.
 */
export function drawKv1Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = opts.mainRecoil || 0;
  const secondaryRecoilPx = opts.secondaryRecoil || 0;
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = opts.rearRecoil || 0;
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle)
    ? opts.bowTurretAngle
    : (hullAngle || 0);
  const bowRecoilPx = opts.bowRecoil || 0;
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.6, r * 0.072));
  const barrelStrokeW = Math.max(1.5, strokeWidth * 0.85);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = isGradFill
    ? (Array.isArray(fillColor.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1')
    : (typeof fillColor === 'string' ? fillColor : '#00b2e1');
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.32);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.32);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.kv1;

  // =========================================================================
  // 1. SLAB-SIDED KV-1 HULL, COVERED TREADS, STOWAGE LOCKERS & ENGINE DECK
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.28 * r;
  const trackFrontX = 1.28 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
  const trackInnerY = 0.58 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.025);
    ctx.clip();

    const spacing = Math.max(5, r * 0.20);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length heavy track covers with front structural ribs & twin rear stowage boxes
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.61 * r;
    const fw = 0.31 * r;
    // Main flat-top steel fender deck
    roundRectPath(ctx, -1.24 * r, fy, 2.48 * r, fw, r * 0.04);
    fillMidPlate();
    ctx.stroke();

    // Front sloped mudguard crease strip
    roundRectPath(ctx, 1.08 * r, fy, 0.16 * r, fw, r * 0.03);
    fillDarkPlate();
    ctx.stroke();

    // Two transverse reinforcing fender support ribs on the front half
    ctx.beginPath();
    ctx.moveTo(0.76 * r, fy + r * 0.02);
    ctx.lineTo(0.76 * r, fy + fw - r * 0.02);
    ctx.moveTo(0.28 * r, fy + r * 0.02);
    ctx.lineTo(0.28 * r, fy + fw - r * 0.02);
    ctx.lineWidth = Math.max(1.1, barrelStrokeW * 0.72);
    ctx.stroke();

    // Pair of large hinged rectangular stowage boxes along the rear half of each fender
    ctx.lineWidth = barrelStrokeW * 0.78;
    const boxY = side < 0 ? -0.91 * r : 0.63 * r;
    const boxH = 0.28 * r;
    roundRectPath(ctx, -0.64 * r, boxY, 0.48 * r, boxH, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, -1.16 * r, boxY, 0.48 * r, boxH, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
  }

  // Main long slab-sided KV-1 hull box
  const hullRearX = -1.24 * r;
  const hullFrontX = 1.18 * r;
  const hullHalfW = 0.64 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.045);
  ctx.fill();
  ctx.stroke();

  // Front glacis plate and stepped nose overhang strip
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.86 * r, -0.61 * r, 0.30 * r, 1.22 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.84 * r, -0.61 * r, 0.11 * r, 1.22 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();

  // Center-right armored driver's visor block & front-right fender headlight
  roundRectPath(ctx, 0.76 * r, 0.04 * r, 0.14 * r, 0.14 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.98 * r, 0.34 * r, 0.065 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.fill();
  ctx.stroke();

  // Front-left circular hull access hatch behind bow MG
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.68 * r, -0.34 * r, 0.135 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Rear engine deck & transmission compartment behind the turret
  roundRectPath(ctx, -1.20 * r, -0.58 * r, 0.72 * r, 1.16 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Mid-deck square radiator/cooling panel directly behind turret bustle
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.78 * r, -0.32 * r, 0.30 * r, 0.64 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 3; s++) {
    const sy = -0.32 * r + (0.64 * r * s) / 4;
    ctx.moveTo(-0.75 * r, sy);
    ctx.lineTo(-0.51 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.026);
  ctx.stroke();

  // Flanking cylindrical exhaust mufflers tucked along engine deck edges
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.82 * r, -0.57 * r, 0.32 * r, 0.13 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.82 * r, 0.44 * r, 0.32 * r, 0.13 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  // Rear transmission deck plate with iconic twin large circular inspection hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.18 * r, -0.56 * r, 0.36 * r, 1.12 * r, r * 0.025);
  fillMidPlate();
  ctx.stroke();

  for (const hy of [-0.28 * r, 0.28 * r]) {
    ctx.beginPath();
    ctx.arc(-1.01 * r, hy, 0.145 * r, 0, Math.PI * 2);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-1.01 * r, hy, 0.095 * r, 0, Math.PI * 2);
    fillMidPlate();
    ctx.stroke();
  }

  // Dark turret ring seat (slightly forward of hull center)
  const turretCenterX = 0.08 * r;
  ctx.beginPath();
  ctx.arc(turretCenterX, 0, 0.50 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Front-Left Bow Hull Ball-Mount Auto Gun (x = 1.04r, y = -0.32r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.04 * r, -0.32 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.14, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.048 * r, 0.30 * r, 0.096 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.12 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING KV-1 ANGULAR WELDED TURRET, ROUNDED MANTLET & REAR AUTO MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.32, Math.max(0, mainRecoilPx));
  const coaxKick = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));

  // Main heavy cannon barrel (tip at 1.84r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.76 * r - mainKick, -0.072 * r, 1.08 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Heavy recoil sleeve collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.60 * r - mainKick * 0.55, -0.115 * r, 0.34 * r, 0.23 * r);
  ctx.fill();
  ctx.stroke();

  // Coaxial MG barrel (y = -0.20r) with thermal heat glow
  const heatRatio = coaxOverheated ? 1.0 : Math.max(0, (coaxHeat - 25) / 75);
  let coaxBarrelFill = gunFill;
  if (heatRatio > 0.02) {
    const rCh = Math.round(153 + (242 - 153) * heatRatio);
    const gCh = Math.round(153 + (92 - 153) * heatRatio);
    const bCh = Math.round(153 + (42 - 153) * heatRatio);
    coaxBarrelFill = `rgb(${rCh}, ${gCh}, ${bCh})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.rect(0.46 * r - coaxKick, -0.235 * r, 0.42 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // Rear-turret ball-mount defensive auto MG (anchored at turret rear bustle (-0.78r, 0))
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.14, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.78 * r, 0);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.045 * r, 0.30 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Iconic angular hexagonal/trapezoidal KV-1 welded turret outer hull
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.34 * r);
  ctx.lineTo(0.24 * r, -0.52 * r);
  ctx.lineTo(-0.08 * r, -0.52 * r);
  ctx.lineTo(-0.74 * r, -0.39 * r);
  ctx.lineTo(-0.74 * r, 0.39 * r);
  ctx.lineTo(-0.08 * r, 0.52 * r);
  ctx.lineTo(0.24 * r, 0.52 * r);
  ctx.lineTo(0.62 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner turret roof bevel plate showing thick angled side armor walls
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.moveTo(0.54 * r, -0.27 * r);
  ctx.lineTo(0.20 * r, -0.41 * r);
  ctx.lineTo(-0.10 * r, -0.41 * r);
  ctx.lineTo(-0.65 * r, -0.31 * r);
  ctx.lineTo(-0.65 * r, 0.31 * r);
  ctx.lineTo(-0.10 * r, 0.41 * r);
  ctx.lineTo(0.20 * r, 0.41 * r);
  ctx.lineTo(0.54 * r, 0.27 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Heavy rounded cylindrical KV-1 gun mantlet shield on turret front
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.56 * r, -0.31 * r, 0.20 * r, 0.62 * r, r * 0.08);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.64 * r, -0.14 * r, 0.16 * r, 0.28 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();

  // Large central-rear circular commander/loader roof hatch
  ctx.beginPath();
  ctx.arc(-0.22 * r, 0, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.22 * r, 0, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Forward smaller round periscope hatch ring
  ctx.beginPath();
  ctx.arc(0.26 * r, 0, 0.105 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.26 * r, 0, 0.062 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Flanking forward periscope domes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.24 * r, -0.24 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.24 * r, 0.24 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four corner roof periscope/lifting pads
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const [px, py] of [[-0.02, -0.29], [-0.02, 0.29], [-0.48, -0.22], [-0.48, 0.22]]) {
    roundRectPath(ctx, (px - 0.055) * r, (py - 0.045) * r, 0.11 * r, 0.09 * r, r * 0.02);
    fillDarkPlate();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Bronya (KV-1)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildKv1Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.2" y="-20.7" width="56.4" height="7.9" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.2" y="12.8" width="56.4" height="7.9" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="-20.2" width="54.6" height="6.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="23.8" y="-20.2" width="3.5" height="6.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-14.1" y="-20.0" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-25.5" y="-20.0" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.3" y="13.4" width="54.6" height="6.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="23.8" y="13.4" width="3.5" height="6.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-14.1" y="13.8" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-25.5" y="13.8" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.3" y="-14.1" width="53.2" height="28.2" rx="1.1" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.9" y="-13.4" width="6.6" height="26.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="15.0" cy="-7.5" r="3.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.4" y="-12.8" width="15.8" height="25.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-17.2" y="-7.0" width="6.6" height="14.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-18.0" y="-12.5" width="7.0" height="2.9" rx="0.9" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-18.0" y="9.6" width="7.0" height="2.9" rx="0.9" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <circle cx="-22.2" cy="-6.2" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-22.2" cy="6.2" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="1.8" cy="0" r="11.0" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="translate(22.9, -7.0)">
          <rect x="0.9" y="-1.1" width="6.6" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <rect x="16.7" y="-1.6" width="23.8" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="13.2" y="-2.5" width="7.5" height="5.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="10.1" y="-5.2" width="9.2" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-17.2, 0) rotate(180)">
            <rect x="0.9" y="-1.0" width="6.6" height="2.0" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <polygon points="13.6,-7.5 5.3,-11.4 -1.8,-11.4 -16.3,-8.6 -16.3,8.6 -1.8,11.4 5.3,11.4 13.6,7.5" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="11.9,-5.9 4.4,-9.0 -2.2,-9.0 -14.3,-6.8 -14.3,6.8 -2.2,9.0 4.4,9.0 11.9,5.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="12.3" y="-6.8" width="4.4" height="13.6" rx="1.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="-4.8" cy="0" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="5.7" cy="0" r="2.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="5.3" cy="-5.3" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="5.3" cy="5.3" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'kv1');
}

/**
 * Draws the Grizzly (M26 Pershing) heavy assault tank chassis in a Diep.io aesthetic:
 * broad low-slung hull over wide covered treads with triple side stowage boxes and
 * diagonal-braced rear fenders, dual slatted rear engine grilles, front-right bow
 * ball-mount auto gun, sculpted cast teardrop turret with wide mantlet, long main
 * cannon with twin-baffle T-shaped muzzle brake, coaxial MG with thermal glow,
 * right-rear commander's cupola, loader's hatch, and a 360-degree top roof pintle
 * heavy machine gun auto turret.
 */
export function drawPershingChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = opts.mainRecoil || 0;
  const secondaryRecoilPx = opts.secondaryRecoil || 0;
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = opts.cupolaRecoil || 0;
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle)
    ? opts.bowTurretAngle
    : (hullAngle || 0);
  const bowRecoilPx = opts.bowRecoil || 0;
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.6, r * 0.072));
  const barrelStrokeW = Math.max(1.5, strokeWidth * 0.85);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = isGradFill
    ? (Array.isArray(fillColor.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1')
    : (typeof fillColor === 'string' ? fillColor : '#00b2e1');
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.32);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.32);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  // =========================================================================
  // 1. PERSHING HULL, SIDE STOWAGE FENDERS, DUAL REAR GRILLES & BOW AUTO GUN
  // =========================================================================
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.pershing;

  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.26 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
  const trackInnerY = 0.56 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.20);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length side track covers with curved front mudflaps, 3 side stowage boxes & X-braced rear flaps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.60 * r;
    const fw = 0.32 * r;
    // Main fender run
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Rounded front mudguard flap
    roundRectPath(ctx, 0.92 * r, fy, 0.32 * r, fw, r * 0.08);
    fillDarkPlate();
    ctx.stroke();

    // Triple rectangular side stowage lockers along each fender
    ctx.lineWidth = barrelStrokeW * 0.74;
    const boxY = side < 0 ? -0.90 * r : 0.63 * r;
    const boxH = 0.27 * r;
    for (const [bx, bw] of [[0.32, 0.38], [-0.14, 0.42], [-0.66, 0.48]]) {
      roundRectPath(ctx, bx * r, boxY, bw * r, boxH, r * 0.025);
      fillDarkPlate();
      ctx.stroke();
    }

    // X-braced rear fender plate
    const rx = -1.22 * r;
    const rw = 0.38 * r;
    roundRectPath(ctx, rx, fy, rw, fw, r * 0.04);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx + r * 0.04, fy + r * 0.04);
    ctx.lineTo(rx + rw - r * 0.04, fy + fw - r * 0.04);
    ctx.moveTo(rx + rw - r * 0.04, fy + r * 0.04);
    ctx.lineTo(rx + r * 0.04, fy + fw - r * 0.04);
    ctx.lineWidth = Math.max(0.85, r * 0.028);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Main broad Pershing armored hull body
  const hullRearX = -1.18 * r;
  const hullFrontX = 1.12 * r;
  const hullHalfW = 0.64 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis deck plate & driver/co-driver hatches
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.68 * r, -0.59 * r, 0.42 * r, 1.18 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.68 * r, -0.45 * r, 0.22 * r, 0.24 * r, r * 0.05);
  fillDarkPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.68 * r, 0.21 * r, 0.22 * r, 0.24 * r, r * 0.05);
  fillDarkPlate();
  ctx.stroke();

  // Mid-deck air intake grille strip right behind turret bustle
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -0.66 * r, -0.54 * r, 0.22 * r, 1.08 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Rear engine deck plate with twin prominent louvered cooling grilles
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.16 * r, -0.56 * r, 0.46 * r, 1.12 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  for (const gyTop of [-0.50 * r, 0.09 * r]) {
    const gx = -1.11 * r;
    const gw = 0.36 * r;
    const gh = 0.41 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, gx, gyTop, gw, gh, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 4; s++) {
      const sx = gx + (gw * s) / 5;
      ctx.moveTo(sx, gyTop + r * 0.025);
      ctx.lineTo(sx, gyTop + gh - r * 0.025);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.024);
    ctx.stroke();
  }

  // Twin rear exhaust stubs at transom center-rear
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -1.24 * r, -0.22 * r, 0.14 * r, 0.10 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.24 * r, 0.12 * r, 0.14 * r, 0.10 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.06 * r, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  // --- Front-Right Bow Hull Ball-Mount Auto Gun (x = 1.00r, y = +0.35r) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.00 * r, 0.35 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.14, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.048 * r, 0.30 * r, 0.096 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING SCULPTED CAST PERSHING TURRET, MUZZLE BRAKE & TOP AUTO TURRET
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const coaxKick = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));

  // Long tapered high-velocity Pershing 90mm cannon barrel (blueprint overhang)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainKick, -0.082 * r);
  ctx.lineTo(2.52 * r - mainKick, -0.058 * r);
  ctx.lineTo(2.52 * r - mainKick, 0.058 * r);
  ctx.lineTo(0.76 * r - mainKick, 0.082 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy recoil recuperator collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.68 * r - mainKick * 0.55, -0.108 * r, 0.26 * r, 0.216 * r);
  ctx.fill();
  ctx.stroke();

  // Signature Pershing twin-baffle T-shaped muzzle brake (2.48r .. 2.70r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 2.48 * r - mainKick, -0.088 * r, 0.22 * r, 0.176 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  // Twin transverse baffle ears
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 2.53 * r - mainKick, -0.145 * r, 0.055 * r, 0.29 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 2.63 * r - mainKick, -0.145 * r, 0.055 * r, 0.29 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Coaxial MG barrel (y = +0.20r) with thermal heat glow
  const heatRatio = coaxOverheated ? 1.0 : Math.max(0, (coaxHeat - 25) / 75);
  let coaxBarrelFill = gunFill;
  if (heatRatio > 0.02) {
    const rCh = Math.round(153 + (242 - 153) * heatRatio);
    const gCh = Math.round(153 + (92 - 153) * heatRatio);
    const bCh = Math.round(153 + (42 - 153) * heatRatio);
    coaxBarrelFill = `rgb(${rCh}, ${gCh}, ${bCh})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.rect(0.50 * r - coaxKick, 0.165 * r, 0.42 * r, 0.070 * r);
  ctx.fill();
  ctx.stroke();

  // External starboard turret grab/stowage rail (matches top-down Pershing detail)
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.2, barrelStrokeW * 0.72);
  ctx.beginPath();
  ctx.moveTo(0.28 * r, 0.56 * r);
  ctx.lineTo(0.18 * r, 0.65 * r);
  ctx.lineTo(-0.22 * r, 0.62 * r);
  ctx.lineTo(-0.28 * r, 0.52 * r);
  ctx.stroke();

  // Sculpted cast M26 Pershing teardrop-oval turret body
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.56 * r, -0.36 * r);
  ctx.quadraticCurveTo(0.32 * r, -0.58 * r, -0.04 * r, -0.54 * r);
  ctx.quadraticCurveTo(-0.48 * r, -0.49 * r, -0.76 * r, -0.30 * r);
  ctx.quadraticCurveTo(-0.85 * r, 0, -0.76 * r, 0.30 * r);
  ctx.quadraticCurveTo(-0.48 * r, 0.49 * r, -0.04 * r, 0.54 * r);
  ctx.quadraticCurveTo(0.32 * r, 0.58 * r, 0.56 * r, 0.36 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wide full-width rectangular-rounded cast Pershing gun mantlet shield
  ctx.lineWidth = barrelStrokeW * 0.94;
  roundRectPath(ctx, 0.50 * r, -0.35 * r, 0.25 * r, 0.70 * r, r * 0.06);
  fillMidPlate();
  ctx.stroke();
  // Inner bolted mantlet rotor boss
  roundRectPath(ctx, 0.62 * r, -0.15 * r, 0.14 * r, 0.30 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();

  // Commander's circular vision-block cupola on right-rear roof (cx = -0.08r, cy = +0.26r)
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.08 * r, 0.26 * r, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.08 * r, 0.26 * r, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Loader's oval hinged hatch on left-rear roof (cx = -0.14r, cy = -0.22r)
  ctx.beginPath();
  ctx.ellipse(-0.14 * r, -0.22 * r, 0.15 * r, 0.115 * r, -0.25, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Small turret roof ventilator dome & rear antenna base
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(-0.36 * r, -0.30 * r, 0.055 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.66 * r, 0.20 * r, 0.048 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- 360-Degree Top Roof Pintle Heavy MG Auto Turret (-0.44r, -0.06r) ---
  const topRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  const topRecoil = Math.min(r * 0.14, Math.max(0, cupolaRecoilPx));
  ctx.save();
  ctx.translate(-0.44 * r, -0.06 * r);
  ctx.rotate(topRelAngle);
  // Long heavy MG barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - topRecoil, -0.042 * r, 0.44 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  // Heavy MG receiver body
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - topRecoil * 0.5, -0.072 * r, 0.28 * r, 0.144 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  // Side-mounted rectangular ammunition feed box
  roundRectPath(ctx, -0.06 * r - topRecoil * 0.5, -0.185 * r, 0.15 * r, 0.105 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  // Circular roof pintle mount collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Grizzly (M26 Pershing)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildPershingSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-27.7" y="-20.7" width="55.0" height="8.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="12.3" width="55.0" height="8.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="-20.2" width="54.1" height="7.0" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.2" y="-20.2" width="7.0" height="7.0" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="7.0" y="-19.8" width="8.4" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-3.1" y="-19.8" width="9.2" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-14.5" y="-19.8" width="10.6" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.3" y="13.2" width="54.1" height="7.0" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.2" y="13.2" width="7.0" height="7.0" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="7.0" y="13.9" width="8.4" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-3.1" y="13.9" width="9.2" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-14.5" y="13.9" width="10.6" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-26.0" y="-14.1" width="50.6" height="28.2" rx="1.3" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.0" y="-13.0" width="9.2" height="26.0" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="15.0" y="-9.9" width="4.8" height="5.3" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="15.0" y="4.6" width="4.8" height="5.3" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-14.5" y="-11.9" width="4.8" height="23.8" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-25.5" y="-12.3" width="10.1" height="24.6" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-24.4" y="-11.0" width="7.9" height="9.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-24.4" y="2.0" width="7.9" height="9.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <circle cx="1.3" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="translate(22.0, 7.7)">
          <rect x="0.9" y="-1.1" width="6.6" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <g transform="rotate(0)">
          <polygon points="16.7,-1.8 55.5,-1.3 55.5,1.3 16.7,1.8" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="15.0" y="-2.4" width="5.7" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="54.6" y="-1.9" width="4.8" height="3.8" rx="0.7" fill="#999999" stroke="#555555" stroke-width="1.6"/>
          <rect x="55.7" y="-3.2" width="1.2" height="6.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="57.9" y="-3.2" width="1.2" height="6.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="11.0" y="3.6" width="9.2" height="1.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <path d="M 12.3,-7.9 Q 7.0,-12.8 -0.9,-11.9 Q -10.6,-10.8 -16.7,-6.6 Q -18.7,0 -16.7,6.6 Q -10.6,10.8 -0.9,11.9 Q 7.0,12.8 12.3,7.9 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="11.0" y="-7.7" width="5.5" height="15.4" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <circle cx="-1.8" cy="5.7" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-1.8" cy="5.7" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <ellipse cx="-3.1" cy="-4.8" rx="3.3" ry="2.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <g transform="translate(-9.7, -1.3)">
            <rect x="0.9" y="-0.9" width="9.7" height="1.8" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
            <rect x="-3.1" y="-1.6" width="6.2" height="3.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
            <rect x="-1.3" y="-4.1" width="3.3" height="2.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'pershing');
}

/**
 * Draws the Ironclad (T28 Super Heavy) turretless quad-track casemate tank top-down:
 * dual tracks per side (four tracks total), wide bolted armored side fenders with
 * folding rear lifting davits, low sloped casemate hull tapering to a recessed central
 * rounded gun mantlet, long fixed main cannon with broad double-baffle muzzle brake,
 * hull-front coaxial MG with thermal glow, twin driver periscope sights, forward-left
 * loader cupola, twin slatted rear engine deck grilles, and rear-right commander cupola
 * crowned by a 360-degree pintle-mounted heavy MG auto turret.
 */
export function drawT28Chassis(ctx, x, y, radius, angle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = Math.min(r * 0.36, Math.max(0, opts.mainRecoil || 0));
  const secondaryRecoilPx = Math.min(r * 0.14, Math.max(0, opts.secondaryRecoil || 0));
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (angle || 0);
  const cupolaRecoilPx = Math.min(r * 0.14, Math.max(0, opts.cupolaRecoil || 0));
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const gunRelAngle = Number.isFinite(opts.gunAngle)
    ? Math.atan2(Math.sin(opts.gunAngle - (angle || 0)), Math.cos(opts.gunAngle - (angle || 0)))
    : 0;
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.8, r * 0.068));
  const barrelStrokeW = Math.max(1.4, strokeWidth * 0.86);
  const centerVisual = Boolean(opts.centerVisual);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = isGradFill
    ? (Array.isArray(fillColor.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1')
    : (typeof fillColor === 'string' ? fillColor : '#00b2e1');
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const roofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.48);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.48);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy } = BLUEPRINT_PROPORTIONS.t28;

  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(angle || 0);
  if (centerVisual) {
    rawCtx.translate(-0.72 * r, 0);
  }
  const hullCtx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx = hullCtx;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- 1. Quad Steel Tracks (two side-by-side pairs: outer + inner on each side) ---
  const trackRearX = -1.28 * r;
  const trackFrontX = 1.28 * r;
  const trackLen = trackFrontX - trackRearX;
  const drawTrackBand = (yTop, width, phasePx) => {
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.92;
    roundRectPath(ctx, trackRearX, yTop, trackLen, width, r * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.025, yTop + r * 0.025, trackLen - r * 0.05, width - r * 0.05, r * 0.025);
    ctx.clip();
    const spacing = Math.max(4.5, r * 0.19);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.1, r * 0.046);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.02);
      ctx.lineTo(tx, yTop + width - r * 0.02);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Left pair
  drawTrackBand(-1.16 * r, 0.21 * r, trackOffsetL);
  drawTrackBand(-0.91 * r, 0.21 * r, trackOffsetL);
  // Right pair
  drawTrackBand(0.70 * r, 0.21 * r, trackOffsetR);
  drawTrackBand(0.95 * r, 0.21 * r, trackOffsetR);

  // Twin rear exhaust stubs protruding below rear armor beam
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.32 * r, side * 0.34 * r - 0.055 * r, 0.16 * r, 0.11 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
  }

  // --- 2 & 3. Main Long Casemate Cannon (pivoted at elongated mantlet 0.76*bpHx) & Coax Heavy MG ---
  // Keep main gun at full unscaled crispness anchored on the elongated casemate mantlet.
  rawCtx.save();
  rawCtx.translate(0.76 * r * bpHx, 0);
  rawCtx.rotate(gunRelAngle);
  rawCtx.translate(-0.76 * r, 0);
  ctx = rawCtx;

  const gunBaseX = 0.84 * r - mainRecoilPx;
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  // Tapered main barrel tube
  ctx.beginPath();
  ctx.moveTo(gunBaseX, -0.095 * r);
  ctx.lineTo(gunBaseX + 1.54 * r, -0.068 * r);
  ctx.lineTo(gunBaseX + 1.54 * r, 0.068 * r);
  ctx.lineTo(gunBaseX, 0.095 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy recoil collar sleeve at mantlet exit
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX - 0.06 * r + mainRecoilPx * 0.45, -0.125 * r, 0.30 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Broad T28 double-baffle muzzle brake (2.36r .. 2.60r)
  const mbX = gunBaseX + 1.52 * r;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.125 * r, 0.24 * r, 0.25 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.06 * r, -0.095 * r, 0.042 * r, 0.19 * r);
  ctx.fillRect(mbX + 0.14 * r, -0.095 * r, 0.042 * r, 0.19 * r);

  // Hull-front coaxial heavy MG (y = -0.22r, tip at 1.12r) with thermal heat glow
  const heatRatio = coaxOverheated ? 1.0 : Math.max(0, (coaxHeat - 25) / 75);
  let coaxBarrelFill = gunFill;
  if (heatRatio > 0.02) {
    const rCh = Math.round(153 + (242 - 153) * heatRatio);
    const gCh = Math.round(153 + (92 - 153) * heatRatio);
    const bCh = Math.round(153 + (42 - 153) * heatRatio);
    coaxBarrelFill = `rgb(${rCh}, ${gCh}, ${bCh})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.rect(0.62 * r - secondaryRecoilPx, -0.26 * r, 0.50 * r, 0.08 * r);
  ctx.fill();
  ctx.stroke();

  rawCtx.restore();
  ctx = hullCtx;

  // --- 4. Wide Armored Outer Track Fenders / Skirts covering the Dual Track Pairs ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -1.14 * r : 0.62 * r;
    const fw = 0.52 * r;
    // Broad flat fender deck spanning both track strips
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Angled front glacis track guard overhang
    roundRectPath(ctx, 0.88 * r, fy, 0.36 * r, fw, r * 0.07);
    fillDarkPlate();
    ctx.stroke();

    // Bolted side-skirt cross lines
    ctx.lineWidth = Math.max(0.85, barrelStrokeW * 0.58);
    ctx.beginPath();
    for (const sx of [-0.72, -0.22, 0.30]) {
      ctx.moveTo(sx * r, fy + r * 0.02);
      ctx.lineTo(sx * r, fy + fw - r * 0.02);
    }
    ctx.stroke();

    // Stowed maintenance boxes along the middle fenders
    ctx.lineWidth = barrelStrokeW * 0.72;
    const boxY = side < 0 ? -1.07 * r : 0.79 * r;
    roundRectPath(ctx, -0.58 * r, boxY, 0.36 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, -0.10 * r, boxY, 0.30 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();

    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // --- 5. Iconic Full-Width Low-Profile Sloped T28 Casemate Superstructure ---
  // Solid monolithic casemate armor extending all the way out over the dual tracks (-1.14r..+1.14r)
  ctx.fillStyle = resolveFill(hullMidFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.20 * r, -1.14 * r, 1.96 * r, 2.28 * r, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Sloped outer side armor wings connecting the flat roof edge (±0.58r) seamlessly down to the outer walls (±1.14r)
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.14 * r, side * 0.58 * r);
    ctx.lineTo(0.28 * r, side * 0.58 * r);
    ctx.lineTo(0.74 * r, side * 0.34 * r);
    ctx.lineTo(0.76 * r, side * 1.12 * r);
    ctx.lineTo(-1.18 * r, side * 1.12 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();

    // Diagonal front-glacis slope crease sweeping from roof corner out to outer front fender lip (matches front blueprint)
    ctx.beginPath();
    ctx.moveTo(0.28 * r, side * 0.58 * r);
    ctx.lineTo(0.74 * r, side * 1.11 * r);
    ctx.stroke();

    // Re-draw stowed tool boxes seated cleanly on the wide sloped outer decks
    ctx.lineWidth = barrelStrokeW * 0.7;
    const boxY = side < 0 ? -1.07 * r : 0.83 * r;
    roundRectPath(ctx, -0.58 * r, boxY, 0.36 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, -0.10 * r, boxY, 0.30 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();

    ctx.lineWidth = barrelStrokeW * 0.8;
  }

  // Flat central upper casemate roof deck plate (slopes straight out along the side wings)
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.moveTo(-1.14 * r, -0.58 * r);
  ctx.lineTo(0.28 * r, -0.58 * r);
  ctx.lineTo(0.70 * r, -0.34 * r);
  ctx.lineTo(0.70 * r, 0.34 * r);
  ctx.lineTo(0.28 * r, 0.58 * r);
  ctx.lineTo(-1.14 * r, 0.58 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(roofFill);
  ctx.fill();
  ctx.stroke();

  // Heavy recessed cast rounded central T28 gun mantlet shield
  ctx.lineWidth = strokeWidth * 0.94;
  ctx.beginPath();
  ctx.moveTo(0.60 * r, -0.27 * r);
  ctx.lineTo(0.84 * r, -0.27 * r);
  ctx.quadraticCurveTo(1.04 * r, -0.23 * r, 1.04 * r, 0);
  ctx.quadraticCurveTo(1.04 * r, 0.23 * r, 0.84 * r, 0.27 * r);
  ctx.lineTo(0.60 * r, 0.27 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Inner mantlet gun collar ring (pivots slightly with the barrel)
  rawCtx.save();
  rawCtx.translate(0.76 * r * bpHx, 0);
  rawCtx.rotate(gunRelAngle);
  rawCtx.translate(-0.76 * r, 0);
  ctx = rawCtx;
  ctx.beginPath();
  ctx.ellipse(0.86 * r, 0, 0.10 * r, 0.145 * r, 0, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  rawCtx.restore();
  ctx = hullCtx;

  // Twin armored oval driver/periscope sights on front-left glacis slope
  ctx.lineWidth = barrelStrokeW * 0.76;
  for (const py of [-0.46 * r, -0.30 * r]) {
    ctx.beginPath();
    ctx.ellipse(0.38 * r, py, 0.08 * r, 0.062 * r, 0, 0, Math.PI * 2);
    fillDarkPlate();
    ctx.stroke();
  }

  // Forward-left loader's circular hatch cupola (x = +0.16r, y = -0.34r)
  ctx.beginPath();
  ctx.arc(0.16 * r, -0.34 * r, 0.16 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.16 * r, -0.34 * r, 0.105 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Twin iconic rectangular slatted rear engine deck cooling grilles separated by center divider
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.16 * r, -0.58 * r, 0.68 * r, 1.16 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();
  for (const gyTop of [-0.53 * r, 0.05 * r]) {
    const gx = -1.10 * r;
    const gw = 0.56 * r;
    const gh = 0.48 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, gx, gyTop, gw, gh, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 4; s++) {
      const sx = gx + (gw * s) / 5;
      ctx.moveTo(sx, gyTop + r * 0.025);
      ctx.lineTo(sx, gyTop + gh - r * 0.025);
    }
    ctx.lineWidth = Math.max(0.85, r * 0.028);
    ctx.stroke();
  }

  // Heavy rear transverse crane/engine bar and twin angled lifting davit arms
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.24 * r, -0.62 * r, 0.10 * r, 1.24 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.12 * r, side * 0.62 * r);
    ctx.lineTo(-0.98 * r, side * 0.84 * r);
    ctx.lineTo(-0.88 * r, side * 0.82 * r);
    ctx.lineTo(-1.02 * r, side * 0.58 * r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // --- 6. Rear-Right Commander Cupola & 360-Degree Pintle Heavy MG Auto Turret (-0.17r, +0.28r) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.arc(-0.17 * r, 0.28 * r, 0.21 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.17 * r, 0.28 * r, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  const topRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (angle || 0)),
    Math.cos(cupolaWorldAngle - (angle || 0))
  );
  ctx.save();
  ctx.translate(-0.17 * r, 0.28 * r);
  ctx.rotate(topRelAngle);
  // Heavy MG barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - cupolaRecoilPx, -0.044 * r, 0.44 * r, 0.088 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  // Receiver body
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - cupolaRecoilPx * 0.5, -0.072 * r, 0.28 * r, 0.144 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  // Side ammo box
  roundRectPath(ctx, -0.06 * r - cupolaRecoilPx * 0.5, -0.185 * r, 0.15 * r, 0.105 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  // Pintle collar cap
  ctx.beginPath();
  ctx.arc(0, 0, 0.112 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Ironclad (T28 Super Heavy)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildT28Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.06 } : { turretLighten: 0.06 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-30.7" y="-27.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="-21.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="16.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="22.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-31.7" y="-9.5" width="3.8" height="2.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-31.7" y="6.9" width="3.8" height="2.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <polygon points="20.2,-2.3 57.1,-1.6 57.1,1.6 20.2,2.3" fill="#999999" stroke="#555555" stroke-width="1.9"/>
        <rect x="18.7" y="-3.0" width="7.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
        <rect x="56.6" y="-3.0" width="5.8" height="6.0" rx="0.9" fill="#999999" stroke="#555555" stroke-width="1.6"/>
        <rect x="58.1" y="-2.3" width="1.0" height="4.6" fill="#555555"/>
        <rect x="60.0" y="-2.3" width="1.0" height="4.6" fill="#555555"/>
        <rect x="13.4" y="-6.2" width="11.5" height="1.9" fill="#999999" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.8" y="-27.4" width="59.0" height="12.5" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="21.1" y="-27.4" width="8.6" height="12.5" rx="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.9" y="-25.7" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-2.4" y="-25.7" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-29.8" y="14.9" width="59.0" height="12.5" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="21.1" y="14.9" width="8.6" height="12.5" rx="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.9" y="19.9" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-2.4" y="19.9" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-28.8" y="-27.4" width="47.0" height="54.8" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="-27.4,-13.9 6.7,-13.9 17.8,-8.2 18.2,-26.9 -28.3,-26.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <polygon points="-27.4,13.9 6.7,13.9 17.8,8.2 18.2,26.9 -28.3,26.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="6.7" y1="-13.9" x2="17.8" y2="-26.6" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="6.7" y1="13.9" x2="17.8" y2="26.6" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.9" y="-25.7" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-2.4" y="-25.7" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-13.9" y="19.9" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-2.4" y="19.9" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <polygon points="-27.4,-13.9 6.7,-13.9 16.8,-8.2 16.8,8.2 6.7,13.9 -27.4,13.9" fill="${turretRoof}" stroke="${stroke}" stroke-width="1.5"/>
        <path d="M 14.4,-6.5 L 20.2,-6.5 Q 25.0,-5.5 25.0,0 Q 25.0,5.5 20.2,6.5 L 14.4,6.5 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.9"/>
        <ellipse cx="20.6" cy="0" rx="2.4" ry="3.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <ellipse cx="9.1" cy="-11.0" rx="1.9" ry="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <ellipse cx="9.1" cy="-7.2" rx="1.9" ry="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="3.8" cy="-8.2" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="3.8" cy="-8.2" r="2.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-27.8" y="-13.9" width="16.3" height="27.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-26.4" y="-12.7" width="13.4" height="11.5" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-26.4" y="1.2" width="13.4" height="11.5" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-29.8" y="-14.9" width="2.4" height="29.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <polygon points="-26.9,-14.9 -23.5,-20.2 -21.1,-19.7 -24.5,-13.9" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <polygon points="-26.9,14.9 -23.5,20.2 -21.1,19.7 -24.5,13.9" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <circle cx="-4.1" cy="6.7" r="5.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="-4.1" cy="6.7" r="3.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <g transform="translate(-4.1, 6.7)">
          <rect x="1.0" y="-1.1" width="10.6" height="2.2" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-3.4" y="-1.7" width="6.7" height="3.4" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="-1.4" y="-4.4" width="3.6" height="2.5" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.7" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 't28');
}

/**
 * Draws the Kuznets (IS-2) heavy breakthrough tank top-down in a Diep.io aesthetic:
 * sloped front glacis with centered driver visor slit, wide covered treads with side
 * stowage boxes and rear cylindrical external drums, draped rear tow cables across twin
 * louvered engine deck grilles, elongated cast teardrop turret with heavy rounded mantlet,
 * long heavy cannon with signature slotted double-baffle muzzle brake, coaxial MG with
 * thermal glow, rear-turret ball-mount defensive auto MG, and commander cupola with
 * a 360-degree pintle-mounted heavy MG auto turret.
 */
export function drawIs2Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = Math.min(r * 0.35, Math.max(0, opts.mainRecoil || 0));
  const secondaryRecoilPx = Math.min(r * 0.14, Math.max(0, opts.secondaryRecoil || 0));
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = Math.min(r * 0.14, Math.max(0, opts.rearRecoil || 0));
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = Math.min(r * 0.14, Math.max(0, opts.cupolaRecoil || 0));
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.6, r * 0.072));
  const barrelStrokeW = Math.max(1.5, strokeWidth * 0.85);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = isGradFill
    ? (Array.isArray(fillColor.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1')
    : (typeof fillColor === 'string' ? fillColor : '#00b2e1');
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.38);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.38);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.is2;

  // =========================================================================
  // 1. IS-2 SLOPED HULL, COVERED TREADS, REAR FUEL DRUMS & TOW CABLES
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.26 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
  const trackInnerY = 0.56 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(5, r * 0.20);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length side track covers with curved front fenders, stowage boxes & rear cylindrical fuel drums
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.60 * r;
    const fw = 0.32 * r;
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Rounded front mudguard flap
    roundRectPath(ctx, 0.92 * r, fy, 0.32 * r, fw, r * 0.08);
    fillDarkPlate();
    ctx.stroke();

    // Side cylindrical external fuel drums along rear fenders (signature IS-2 silhouette)
    ctx.lineWidth = barrelStrokeW * 0.72;
    const drumY = side < 0 ? -0.90 * r : 0.64 * r;
    for (const [dx, dw] of [[-0.50, 0.36], [-0.94, 0.38]]) {
      roundRectPath(ctx, dx * r, drumY, dw * r, 0.26 * r, r * 0.08);
      fillDarkPlate();
      ctx.stroke();
    }
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Twin rear transom exhaust stubs
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.28 * r, side * 0.24 * r - 0.048 * r, 0.14 * r, 0.096 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
  }

  // Broad sloped IS-2 armored hull body
  // Solid full-width lower hull plate connecting flush to both front fenders (no side V-notch gap)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -1.18 * r, -0.64 * r, 2.38 * r, 1.28 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();

  // Tapered upper hull & sloped glacis shoulders
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-1.18 * r, -0.64 * r);
  ctx.lineTo(0.84 * r, -0.64 * r);
  ctx.lineTo(1.18 * r, -0.44 * r);
  ctx.lineTo(1.18 * r, 0.44 * r);
  ctx.lineTo(0.84 * r, 0.64 * r);
  ctx.lineTo(-1.18 * r, 0.64 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stepped sloped front glacis plate & centered driver visor slit (no bow MG on IS-2)
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.moveTo(0.64 * r, -0.59 * r);
  ctx.lineTo(0.83 * r, -0.59 * r);
  ctx.lineTo(1.13 * r, -0.40 * r);
  ctx.lineTo(1.13 * r, 0.40 * r);
  ctx.lineTo(0.83 * r, 0.59 * r);
  ctx.lineTo(0.64 * r, 0.59 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  roundRectPath(ctx, 0.72 * r, -0.15 * r, 0.22 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.88 * r, -0.095 * r, 0.045 * r, 0.19 * r);

  // Rear engine deck plate with central fan hatch & twin louvered radiator grilles
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.14 * r, -0.57 * r, 0.72 * r, 1.14 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-0.56 * r, 0, 0.16 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  for (const gyTop of [-0.50 * r, 0.06 * r]) {
    const gx = -1.08 * r;
    const gw = 0.30 * r;
    const gh = 0.44 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, gx, gyTop, gw, gh, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 3; s++) {
      const sx = gx + (gw * s) / 4;
      ctx.moveTo(sx, gyTop + r * 0.025);
      ctx.lineTo(sx, gyTop + gh - r * 0.025);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.024);
    ctx.stroke();
  }

  // Draped rear tow cable arc across the stern deck (matches IS-2 blueprint)
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.4, r * 0.042);
  ctx.beginPath();
  ctx.moveTo(-0.88 * r, -0.60 * r);
  ctx.quadraticCurveTo(-1.26 * r, 0, -0.88 * r, 0.60 * r);
  ctx.stroke();

  // Turret ring collar
  ctx.beginPath();
  ctx.arc(0.08 * r, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ELONGATED CAST IS-2 TURRET, DOUBLE-BAFFLE BRAKE, REAR MG & CUPOLA AUTO MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Long heavy IS-2 122mm cannon barrel (blueprint overhang)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainRecoilPx, -0.092 * r);
  ctx.lineTo(2.86 * r - mainRecoilPx, -0.068 * r);
  ctx.lineTo(2.86 * r - mainRecoilPx, 0.068 * r);
  ctx.lineTo(0.76 * r - mainRecoilPx, 0.092 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thick recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.68 * r - mainRecoilPx * 0.55, -0.125 * r, 0.30 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Signature large slotted double-baffle IS-2 muzzle brake (2.84r .. 3.14r)
  const mbX = 2.84 * r - mainRecoilPx;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.13 * r, 0.30 * r, 0.26 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.075 * r, -0.098 * r, 0.052 * r, 0.196 * r);
  ctx.fillRect(mbX + 0.175 * r, -0.098 * r, 0.052 * r, 0.196 * r);

  // Coaxial MG barrel (y = -0.21r) with thermal heat glow
  const heatRatio = coaxOverheated ? 1.0 : Math.max(0, (coaxHeat - 25) / 75);
  let coaxBarrelFill = gunFill;
  if (heatRatio > 0.02) {
    const rCh = Math.round(153 + (242 - 153) * heatRatio);
    const gCh = Math.round(153 + (92 - 153) * heatRatio);
    const bCh = Math.round(153 + (42 - 153) * heatRatio);
    coaxBarrelFill = `rgb(${rCh}, ${gCh}, ${bCh})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.rect(0.50 * r - secondaryRecoilPx, -0.245 * r, 0.44 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // Rear-turret ball-mount defensive auto MG (anchored at turret rear bustle (-0.82r, 0))
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  ctx.save();
  ctx.translate(-0.82 * r, 0);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - rearRecoilPx, -0.045 * r, 0.30 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Sculpted elongated rounded cast IS-2 teardrop turret
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.34 * r);
  ctx.quadraticCurveTo(0.38 * r, -0.57 * r, -0.06 * r, -0.53 * r);
  ctx.quadraticCurveTo(-0.56 * r, -0.46 * r, -0.80 * r, -0.26 * r);
  ctx.quadraticCurveTo(-0.88 * r, 0, -0.80 * r, 0.26 * r);
  ctx.quadraticCurveTo(-0.56 * r, 0.46 * r, -0.06 * r, 0.53 * r);
  ctx.quadraticCurveTo(0.38 * r, 0.57 * r, 0.62 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thick rounded cast IS-2 front gun mantlet shield
  ctx.lineWidth = barrelStrokeW * 0.94;
  roundRectPath(ctx, 0.56 * r, -0.33 * r, 0.24 * r, 0.66 * r, r * 0.09);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.66 * r, -0.15 * r, 0.15 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();

  // Forward-left loader's round hatch ring & ventilator dome
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.08 * r, -0.24 * r, 0.145 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.18 * r, -0.28 * r, 0.072 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Commander's circular cupola on rear-right roof (-0.32r, +0.18r)
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0.18 * r, 0.19 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0.18 * r, 0.13 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- 360-Degree Top Commander Cupola Pintle Heavy MG Auto Turret (-0.32r, +0.18r) ---
  const topRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  ctx.save();
  ctx.translate(-0.32 * r, 0.18 * r);
  ctx.rotate(topRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - cupolaRecoilPx, -0.042 * r, 0.42 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - cupolaRecoilPx * 0.5, -0.07 * r, 0.27 * r, 0.14 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.055 * r - cupolaRecoilPx * 0.5, -0.18 * r, 0.145 * r, 0.10 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Kuznets (IS-2)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildIs2Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.06 } : { turretLighten: 0.06 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90) translate(-12, 0)">
        <rect x="-30.2" y="-22.6" width="60.0" height="9.1" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-30.2" y="13.5" width="60.0" height="9.1" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-29.8" y="-22.1" width="59.0" height="7.7" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="-22.1" width="7.7" height="7.7" rx="1.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-12.0" y="-21.6" width="8.6" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-22.6" y="-21.6" width="9.1" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-29.8" y="14.4" width="59.0" height="7.7" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="14.4" width="7.7" height="7.7" rx="1.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-12.0" y="15.4" width="8.6" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-22.6" y="15.4" width="9.1" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-30.7" y="-6.9" width="3.4" height="2.3" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-30.7" y="4.6" width="3.4" height="2.3" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-28.3" y="-15.4" width="57.1" height="30.8" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.8"/>
        <polygon points="-28.3,-15.4 20.2,-15.4 28.3,-10.6 28.3,10.6 20.2,15.4 -28.3,15.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <polygon points="15.4,-14.2 19.9,-14.2 27.1,-9.6 27.1,9.6 19.9,14.2 15.4,14.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="17.3" y="-3.6" width="5.3" height="7.2" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="21.1" y="-2.3" width="1.1" height="4.6" fill="#464a50"/>
        <rect x="-27.4" y="-13.7" width="17.3" height="27.4" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="-13.4" cy="0" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-25.9" y="-12.0" width="7.2" height="10.6" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <rect x="-25.9" y="1.4" width="7.2" height="10.6" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <path d="M -21.1,-14.4 Q -30.2,0 -21.1,14.4" fill="none" stroke="#555555" stroke-width="1.5"/>
        <circle cx="1.9" cy="0" r="13.4" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <polygon points="18.2,-2.2 68.7,-1.6 68.7,1.6 18.2,2.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="16.3" y="-3.0" width="7.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="68.2" y="-3.1" width="7.2" height="6.2" rx="0.9" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="70.0" y="-2.4" width="1.3" height="4.8" fill="#555555"/>
          <rect x="72.4" y="-2.4" width="1.3" height="4.8" fill="#555555"/>
          <rect x="12.0" y="-5.9" width="10.6" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-19.7, 0) rotate(180)">
            <rect x="1.0" y="-1.1" width="7.2" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.7" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M 14.9,-8.2 Q 9.1,-13.7 -1.4,-12.7 Q -13.4,-11.0 -19.2,-6.2 Q -21.1,0 -19.2,6.2 Q -13.4,11.0 -1.4,12.7 Q 9.1,13.7 14.9,8.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="13.4" y="-7.9" width="5.8" height="15.8" rx="2.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <circle cx="1.9" cy="-5.8" r="3.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="-4.3" cy="-6.7" r="1.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="-7.7" cy="4.3" r="4.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-7.7" cy="4.3" r="3.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <g transform="translate(-7.7, 4.3)">
            <rect x="1.0" y="-1.0" width="10.1" height="2.0" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
            <rect x="-3.4" y="-1.7" width="6.5" height="3.4" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
            <rect x="-1.3" y="-4.3" width="3.5" height="2.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'is2');
}






