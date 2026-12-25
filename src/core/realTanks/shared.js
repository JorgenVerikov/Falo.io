/**
 * Shared helpers, blueprint proportions, track/exhaust profiles, and SVG scaling
 * utilities used by every individual tank renderer in ./realTanks/*.js.
 */


export function darkenHex(hex, amount = 0.16) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  const raw = hex.slice(1);
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function lightenHex(hex, amount = 0.08) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  const raw = hex.slice(1);
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * amount));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function applyBodyShade(fill, stroke, shade = 0) {
  const amt = Number(shade) || 0;
  if (fill && typeof fill === 'object' && fill.isGradient) {
    let overlayTint = null;
    if (amt <= -0.12) overlayTint = 'rgba(18, 22, 26, 0.20)';
    else if (amt <= -0.04) overlayTint = 'rgba(18, 22, 26, 0.11)';
    else if (amt >= 0.03) overlayTint = 'rgba(255, 255, 255, 0.08)';
    return { fill, stroke, overlayTint };
  }
  if (Math.abs(amt) < 0.005 || typeof fill !== 'string' || !/^#[0-9a-f]{6}$/i.test(fill)) {
    return { fill, stroke, overlayTint: null };
  }
  const shadedFill = amt < 0 ? darkenHex(fill, Math.min(0.45, -amt)) : lightenHex(fill, Math.min(0.45, amt));
  return { fill: shadedFill, stroke, overlayTint: null };
}

export function resolveCustomSvgPaint(fillColor, strokeColor, extra = null) {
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

export function roundRectPath(ctx, x, y, w, h, r) {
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
  crusader:  { hx: 1.28, hy: 0.77, ts: 0.84, svgViewBox: 72 },
  cromwell:    { hx: 1.24, hy: 0.79, ts: 0.85, svgViewBox: 74 },
  churchill:   { hx: 1.24, hy: 0.78, ts: 0.86, svgViewBox: 76 },
  blackprince: { hx: 1.24, hy: 0.84, ts: 0.90, svgViewBox: 80, svgShiftX: -5 },
  hago:        { hx: 1.24, hy: 0.76, ts: 0.86, svgViewBox: 64 },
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
  gustav:    { hx: 1.00, hy: 1.00, ts: 1.00, svgViewBox: 66 },
  otherworld_blank: { hx: 1.18, hy: 0.80, ts: 1.00, svgViewBox: 68 }
};

/**
 * Lightweight CanvasRenderingContext2D wrapper that rescales hull or turret
 * coordinates to true blueprint proportions without distorting stroke widths,
 * ovalizing circular details, or skewing rotating bow/cupola/rear sub-mounts.
 */
export function createProportionalHullCtx(rawCtx, sx, sy, circleScale = Math.min(sx, sy)) {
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

export function applyBlueprintProportionsToSvg(svgStr, model) {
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
  if (model === 'crusader') return radius * 2.38;
  if (model === 'cromwell') return radius * 2.48;
  if (model === 'churchill') return radius * 2.66;
  if (model === 'blackprince') return radius * 2.96;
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
  if (model === 'otherworld_blank') {
    const lScale = Math.max(0.65, Math.min(1.8, Number(chassis?.realTankPhysics?.hullLengthScale) || 1));
    const wScale = Math.max(0.65, Math.min(1.8, Number(chassis?.realTankPhysics?.hullWidthScale) || 1));
    return radius * 2.25 * Math.max(lScale, wScale);
  }
  if (model) return getRealTankMaxExtent(radius);
  return radius * 1.5;
}

const RAW_TRACK_PROFILES = {
  gustav:    { useHullAngle: true, halfGaugeScale: 0.74,  trackWidthScale: 0.34, rearOffsetScale: 2.08, frontOffsetScale: 1.98 },
  panzer3:   { useHullAngle: true, halfGaugeScale: 0.76,  trackWidthScale: 0.28, rearOffsetScale: 1.18, frontOffsetScale: 1.14 },
  pz38t:     { useHullAngle: true, halfGaugeScale: 0.75,  trackWidthScale: 0.26, rearOffsetScale: 1.13, frontOffsetScale: 1.09 },
  bt7:       { useHullAngle: true, halfGaugeScale: 0.72,  trackWidthScale: 0.25, rearOffsetScale: 1.20, frontOffsetScale: 1.20 },
  m3stuart:  { useHullAngle: true, halfGaugeScale: 0.73,  trackWidthScale: 0.26, rearOffsetScale: 1.12, frontOffsetScale: 1.12 },
  crusader:  { useHullAngle: true, halfGaugeScale: 0.72,  trackWidthScale: 0.26, rearOffsetScale: 1.18, frontOffsetScale: 1.17 },
  cromwell:    { useHullAngle: true, halfGaugeScale: 0.73,  trackWidthScale: 0.28, rearOffsetScale: 1.18, frontOffsetScale: 1.19 },
  churchill:   { useHullAngle: true, halfGaugeScale: 0.69,  trackWidthScale: 0.38, rearOffsetScale: 1.42, frontOffsetScale: 1.28 },
  blackprince: { useHullAngle: true, halfGaugeScale: 0.72,  trackWidthScale: 0.40, rearOffsetScale: 1.40, frontOffsetScale: 1.34 },
  hago:        { useHullAngle: true, halfGaugeScale: 0.71,  trackWidthScale: 0.28, rearOffsetScale: 1.08, frontOffsetScale: 1.06 },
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
  t28:       { useHullAngle: true, halfGaugeScale: 0.92,  trackWidthScale: 0.50, rearOffsetScale: 1.28, frontOffsetScale: 1.28 },
  otherworld_blank: { useHullAngle: true, halfGaugeScale: 0.78, trackWidthScale: 0.32, rearOffsetScale: 1.24, frontOffsetScale: 1.24 }
};

export function getTankTrackProfile(chassis) {
  const model = getCustomChassisModel(chassis);
  const raw = RAW_TRACK_PROFILES[model];
  if (!raw) return null;
  const prop = BLUEPRINT_PROPORTIONS[model];
  const lScale = model === 'otherworld_blank' ? Math.max(0.65, Math.min(1.8, Number(chassis?.realTankPhysics?.hullLengthScale) || 1)) : 1;
  const wScale = model === 'otherworld_blank' ? Math.max(0.65, Math.min(1.8, Number(chassis?.realTankPhysics?.hullWidthScale) || 1)) : 1;
  const hx = (prop ? prop.hx : 1) * lScale;
  const hy = (prop ? prop.hy : 1) * wScale;
  if (hx === 1 && hy === 1) return { ...raw };
  return {
    useHullAngle: raw.useHullAngle,
    halfGaugeScale: Number((raw.halfGaugeScale * hy).toFixed(4)),
    trackWidthScale: Number((raw.trackWidthScale * hy).toFixed(4)),
    rearOffsetScale: Number((raw.rearOffsetScale * hx).toFixed(4)),
    frontOffsetScale: Number((raw.frontOffsetScale * hx).toFixed(4))
  };
}

const RAW_EXHAUST_PROFILES = {
  vickers:   { pipes: [{ x: -1.36, y: -0.36 }, { x: -1.36, y: 0.36 }], puffScale: 0.90 },
  panzer3:   { pipes: [{ x: -1.35, y: -0.36 }, { x: -1.35, y: 0.36 }], puffScale: 1.00 },
  pz38t:     { pipes: [{ x: -1.24, y: 0.42 }],                         puffScale: 0.96 },
  bt7:       { pipes: [{ x: -1.16, y: -0.25 }, { x: -1.16, y: 0.25 }], puffScale: 0.96 },
  m3stuart:  { pipes: [{ x: -1.20, y: -0.38 }, { x: -1.20, y: 0.38 }], puffScale: 0.94 },
  crusader:  { pipes: [{ x: -1.16, y: -0.66 }, { x: -1.16, y: 0.66 }], puffScale: 0.94 },
  cromwell:    { pipes: [{ x: -1.14, y: -0.34 }, { x: -1.14, y: 0.34 }], puffScale: 1.04 },
  churchill:   { pipes: [{ x: -1.36, y: -0.36 }, { x: -1.36, y: 0.36 }], puffScale: 1.24 },
  blackprince: { pipes: [{ x: -1.38, y: -0.34 }, { x: -1.38, y: 0.34 }], puffScale: 1.38 },
  hago:        { pipes: [{ x: -1.14, y: 0.72 }],                         puffScale: 0.90 },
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
  gustav:    { pipes: [{ x: -2.20, y: -0.42 }, { x: -2.20, y: 0.42 }], puffScale: 1.55 },
  otherworld_blank: { pipes: [{ x: -1.20, y: -0.34 }, { x: -1.20, y: 0.34 }], puffScale: 1.00 }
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
