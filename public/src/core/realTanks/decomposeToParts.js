import { darkenHex, lightenHex } from './shared.js';
import { drawRealTankChassis } from './tiger.js';
import { drawGustavChassis } from './gustav.js';
import { drawVickersChassis } from './vickers.js';
import { drawPanzer3Chassis } from './panzer3.js';
import { drawPz38tChassis } from './pz38t.js';
import { drawHerrscherChassis } from './herrscher.js';
import { drawBt7Chassis } from './bt7.js';
import { drawM3StuartChassis } from './m3stuart.js';
import { drawHaGoChassis } from './hago.js';
import { drawChiHaChassis } from './chiha.js';
import { drawChiNuChassis } from './chinu.js';
import { drawChiRiChassis } from './chiri.js';
import { drawShermanChassis } from './sherman.js';
import { drawT34Chassis } from './t34.js';
import { drawKv1Chassis } from './kv1.js';
import { drawPershingChassis } from './pershing.js';
import { drawT28Chassis } from './t28.js';
import { drawIs2Chassis } from './is2.js';
import { drawCrusaderChassis } from './crusader.js';
import { drawCromwellChassis } from './cromwell.js';
import { drawChurchillChassis } from './churchill.js';
import { drawBlackPrinceChassis } from './blackprince.js';

const MODEL_DRAWERS = {
  vickers: drawVickersChassis,
  pz38t: drawPz38tChassis,
  bt7: drawBt7Chassis,
  m3stuart: drawM3StuartChassis,
  crusader: drawCrusaderChassis,
  cromwell: drawCromwellChassis,
  churchill: drawChurchillChassis,
  blackprince: drawBlackPrinceChassis,
  hago: drawHaGoChassis,
  panzer3: drawPanzer3Chassis,
  sherman: drawShermanChassis,
  t34: drawT34Chassis,
  chiha: drawChiHaChassis,
  chinu: drawChiNuChassis,
  chiri: drawChiRiChassis,
  kv1: drawKv1Chassis,
  pershing: drawPershingChassis,
  tiger: drawRealTankChassis,
  herrscher: drawHerrscherChassis,
  is2: drawIs2Chassis,
  t28: drawT28Chassis,
  gustav: drawGustavChassis,
};

const SENTINEL_BASE = '#00b2e1';
const SENTINEL_STROKE = '#0083a8';

function hexToRgb(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function colorDist(a, b) {
  if (!a || !b) return 999;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

const BASE_RGB = hexToRgb(SENTINEL_BASE);
const SENTINEL_STROKE_RGB = hexToRgb(SENTINEL_STROKE);
const MID_RGB = hexToRgb(darkenHex(SENTINEL_BASE, 0.09));
const DARK_RGB = hexToRgb(darkenHex(SENTINEL_BASE, 0.16));
const DARKER_RGB = hexToRgb(darkenHex(SENTINEL_BASE, 0.24));
const ROOF5_RGB = hexToRgb(lightenHex(SENTINEL_BASE, 0.05));
const ROOF6_RGB = hexToRgb(lightenHex(SENTINEL_BASE, 0.06));
const ROOF8_RGB = hexToRgb(lightenHex(SENTINEL_BASE, 0.08));
const ROOF12_RGB = hexToRgb(lightenHex(SENTINEL_BASE, 0.12));

function normalizeSentinelStroke(color) {
  if (typeof color !== 'string') return null;
  const s = color.trim().toLowerCase();
  if (s === SENTINEL_STROKE || s === SENTINEL_BASE) return '__BODY_STROKE__';
  const rgb = hexToRgb(s);
  if (rgb && colorDist(rgb, SENTINEL_STROKE_RGB) <= 14) return '__BODY_STROKE__';
  if (rgb && colorDist(rgb, BASE_RGB) <= 14) return '__BODY_STROKE__';
  return color;
}

function classifyFillColor(fillStr) {
  const s = String(fillStr || '').trim().toLowerCase();
  const rgb = hexToRgb(s);
  if (!rgb) {
    return { role: 'metal', sameColorAsBody: false, bodyShade: 0, color: '#6b7078' };
  }
  const bodyPalette = [
    { role: 'roof', shade: 0.10, rgb: ROOF12_RGB },
    { role: 'roof', shade: 0.07, rgb: ROOF8_RGB },
    { role: 'roof', shade: 0.06, rgb: ROOF6_RGB },
    { role: 'roof', shade: 0.05, rgb: ROOF5_RGB },
    { role: 'body', shade: 0, rgb: BASE_RGB },
    { role: 'hullMid', shade: -0.09, rgb: MID_RGB },
    { role: 'hullDark', shade: -0.16, rgb: DARK_RGB },
    { role: 'hullDark', shade: -0.22, rgb: DARKER_RGB },
  ];
  let best = null;
  let bestD = 999;
  for (const cand of bodyPalette) {
    const d = colorDist(rgb, cand.rgb);
    if (d < bestD) {
      bestD = d;
      best = cand;
    }
  }
  if (best && bestD <= 14) {
    return { role: best.role, sameColorAsBody: true, bodyShade: best.shade, color: SENTINEL_BASE };
  }
  if (s === '#585c63' || s === '#767b84' || s === '#383b40') {
    return { role: 'track', sameColorAsBody: false, bodyShade: 0, color: s };
  }
  if (s === '#464a50' || s === '#3e4248' || s === '#3a3d42') {
    return { role: 'vent', sameColorAsBody: false, bodyShade: 0, color: s };
  }
  if (s === '#999999' || s === '#848484' || s === '#7a7a7a' || s === '#6e6e6e' || s === '#555555') {
    return { role: 'gun', sameColorAsBody: false, bodyShade: 0, color: s };
  }
  return { role: 'metal', sameColorAsBody: false, bodyShade: 0, color: s };
}

function round1(n) {
  const v = Math.round((Number(n) || 0) * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
}

function round2(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return Object.is(v, -0) ? 0 : v;
}

function polyArea(pts) {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(sum) * 0.5;
}

function cleanClosedPolygon(rawPts, minEdgeDist = 0.7, maxVerts = 24) {
  if (!Array.isArray(rawPts) || rawPts.length < 3) return [];
  const dedup = [];
  for (const pt of rawPts) {
    if (!dedup.length) {
      dedup.push([pt[0], pt[1]]);
      continue;
    }
    const prev = dedup[dedup.length - 1];
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= minEdgeDist) {
      dedup.push([pt[0], pt[1]]);
    }
  }
  if (dedup.length >= 2) {
    const first = dedup[0];
    const last = dedup[dedup.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < minEdgeDist) {
      dedup.pop();
    }
  }
  if (dedup.length < 3) return dedup;

  // Prune strictly collinear intermediate points while preserving smooth rounded corners
  let simplified = dedup.slice();
  let changed = true;
  let guard = 0;
  while (changed && simplified.length > 4 && guard < 8) {
    changed = false;
    guard++;
    const next = [];
    const n = simplified.length;
    for (let i = 0; i < n; i++) {
      const prev = simplified[(i - 1 + n) % n];
      const cur = simplified[i];
      const nxt = simplified[(i + 1) % n];
      const ax = cur[0] - prev[0];
      const ay = cur[1] - prev[1];
      const bx = nxt[0] - cur[0];
      const by = nxt[1] - cur[1];
      const al = Math.hypot(ax, ay);
      const bl = Math.hypot(bx, by);
      if (al < 0.01 || bl < 0.01) {
        changed = true;
        continue;
      }
      const dx = nxt[0] - prev[0];
      const dy = nxt[1] - prev[1];
      const segLen = Math.hypot(dx, dy);
      const perp = segLen > 0.01 ? Math.abs(dy * cur[0] - dx * cur[1] + nxt[0] * prev[1] - nxt[1] * prev[0]) / segLen : 0;
      const cosA = (ax * bx + ay * by) / (al * bl);
      if (perp < 0.25 && cosA > 0.96) {
        changed = true;
        continue;
      }
      next.push(cur);
    }
    simplified = next.length >= 3 ? next : simplified;
  }

  while (simplified.length > maxVerts) {
    let minScore = Infinity;
    let dropIdx = 0;
    const n = simplified.length;
    for (let i = 0; i < n; i++) {
      const prev = simplified[(i - 1 + n) % n];
      const cur = simplified[i];
      const nxt = simplified[(i + 1) % n];
      const dx = nxt[0] - prev[0];
      const dy = nxt[1] - prev[1];
      const segLen = Math.hypot(dx, dy) || 1;
      const perp = Math.abs(dy * cur[0] - dx * cur[1] + nxt[0] * prev[1] - nxt[1] * prev[0]) / segLen;
      if (perp < minScore) {
        minScore = perp;
        dropIdx = i;
      }
    }
    simplified.splice(dropIdx, 1);
  }
  return simplified;
}

function detectCircle(rawPts) {
  if (!Array.isArray(rawPts) || rawPts.length < 10) return null;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [px, py] of rawPts) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  if (w < 2 || h < 2) return null;
  const aspect = Math.max(w, h) / Math.min(w, h);
  if (aspect > 1.04) return null;
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  let sumR = 0;
  let minR = Infinity;
  let maxR = -Infinity;
  for (const [px, py] of rawPts) {
    const d = Math.hypot(px - cx, py - cy);
    sumR += d;
    if (d < minR) minR = d;
    if (d > maxR) maxR = d;
  }
  const avgR = sumR / rawPts.length;
  if (avgR <= 0.1 || (maxR - minR) / avgR > 0.04) return null;
  return { cx, cy, r: avgR };
}

function isSameShapeOutline(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let maxD = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
    if (d > maxD) maxD = d;
    if (maxD > 0.8) return false;
  }
  return true;
}

function createCanvasRecorder(hullA, turretA) {
  const stack = [];
  let mat = [1, 0, 0, 1, 0, 0];
  let rotTag = 'root';
  let path = [];
  let subPaths = [];
  let arcFullCircle = false;
  let curX = 0;
  let curY = 0;
  let fillStyle = '#000000';
  let strokeStyle = '#000000';
  let lineWidth = 1;
  let globalAlpha = 1;
  let order = 0;
  let lastFilledShape = null;
  const shapes = [];
  const lineDetails = [];

  const mul = (m1, m2) => [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
  const tx = (x, y) => [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]];
  const invTx = (wx, wy, ang) => {
    const c = Math.cos(-ang);
    const s = Math.sin(-ang);
    return [wx * c - wy * s, wx * s + wy * c];
  };
  const normAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  const pushShape = (rawPts, kindHint) => {
    if (rawPts.length < 3) return;
    if (typeof fillStyle !== 'string') return;
    if (globalAlpha < 0.2) return;
    const refAng = rotTag === 'turret' ? turretA : hullA;
    const localPts = rawPts.map(([wx, wy]) => invTx(wx, wy, refAng));
    const shape = {
      order: order++,
      rotTag: rotTag === 'turret' ? 'turret' : 'hull',
      fill: fillStyle,
      hasStroke: false,
      strokeColor: null,
      strokeWidth: 0,
      isTrueCircle: kindHint === 'path' && arcFullCircle,
      kindHint,
      rawPts: localPts,
      lastPathPts: rawPts,
      detailLines: [],
    };
    shapes.push(shape);
    lastFilledShape = shape;
  };

  const ctx = {
    get fillStyle() { return fillStyle; },
    set fillStyle(v) { fillStyle = v; },
    get strokeStyle() { return strokeStyle; },
    set strokeStyle(v) { strokeStyle = v; },
    get lineWidth() { return lineWidth; },
    set lineWidth(v) { lineWidth = v; },
    get globalAlpha() { return globalAlpha; },
    set globalAlpha(v) { globalAlpha = v; },
    lineCap: 'round',
    lineJoin: 'round',
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    save() {
      stack.push({ mat: [...mat], rotTag, fillStyle, strokeStyle, lineWidth, globalAlpha });
    },
    restore() {
      const s = stack.pop();
      if (s) {
        mat = s.mat;
        rotTag = s.rotTag;
        fillStyle = s.fillStyle;
        strokeStyle = s.strokeStyle;
        lineWidth = s.lineWidth;
        globalAlpha = s.globalAlpha;
      }
    },
    translate(x, y) {
      mat = mul(mat, [1, 0, 0, 1, x, y]);
    },
    rotate(a) {
      const na = normAng(a);
      if (Math.abs(na - hullA) < 0.002 && rotTag === 'root') rotTag = 'hull';
      else if (Math.abs(na - turretA) < 0.002 && rotTag === 'root') rotTag = 'turret';
      else if (Math.abs(normAng(na - (turretA - hullA))) < 0.002 && rotTag === 'hull') rotTag = 'turret';
      const c = Math.cos(a);
      const s = Math.sin(a);
      mat = mul(mat, [c, s, -s, c, 0, 0]);
    },
    scale(sx, sy) {
      mat = mul(mat, [sx, 0, 0, sy ?? sx, 0, 0]);
    },
    beginPath() {
      path = [];
      subPaths = [];
      arcFullCircle = false;
      curX = 0;
      curY = 0;
    },
    closePath() {},
    moveTo(x, y) {
      arcFullCircle = false;
      const pt = tx(x, y);
      path.push(pt);
      subPaths.push([pt]);
      curX = x;
      curY = y;
    },
    lineTo(x, y) {
      arcFullCircle = false;
      const pt = tx(x, y);
      path.push(pt);
      if (!subPaths.length) subPaths.push([pt]);
      else subPaths[subPaths.length - 1].push(pt);
      curX = x;
      curY = y;
    },
    quadraticCurveTo(cpx, cpy, x, y) {
      arcFullCircle = false;
      const samples = 2;
      for (let i = 1; i <= samples; i++) {
        const t = i / samples;
        const mt = 1 - t;
        const pt = tx(
          mt * mt * curX + 2 * mt * t * cpx + t * t * x,
          mt * mt * curY + 2 * mt * t * cpy + t * t * y
        );
        path.push(pt);
        if (subPaths.length) subPaths[subPaths.length - 1].push(pt);
      }
      curX = x;
      curY = y;
    },
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
      arcFullCircle = false;
      const samples = 3;
      for (let i = 1; i <= samples; i++) {
        const t = i / samples;
        const mt = 1 - t;
        const pt = tx(
          mt * mt * mt * curX + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x,
          mt * mt * mt * curY + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y
        );
        path.push(pt);
        if (subPaths.length) subPaths[subPaths.length - 1].push(pt);
      }
      curX = x;
      curY = y;
    },
    rect(x, y, w, h) {
      arcFullCircle = false;
      const pts = [tx(x, y), tx(x + w, y), tx(x + w, y + h), tx(x, y + h)];
      path.push(...pts);
      subPaths.push([...pts, pts[0]]);
      curX = x;
      curY = y;
    },
    arc(cx, cy, rad, s, e) {
      const span = Math.abs(e - s);
      if (subPaths.length === 0 && span >= Math.PI * 1.99) {
        arcFullCircle = true;
      } else {
        arcFullCircle = false;
      }
      const steps = Math.max(8, Math.min(18, Math.ceil(span / (Math.PI / 8))));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = s + (e - s) * (i / steps);
        pts.push(tx(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad));
      }
      path.push(...pts);
      subPaths.push(pts);
      curX = cx + Math.cos(e) * rad;
      curY = cy + Math.sin(e) * rad;
    },
    ellipse(cx, cy, rx, ry, rot, s, e) {
      arcFullCircle = false;
      const span = Math.abs(e - s);
      const steps = Math.max(8, Math.min(18, Math.ceil(span / (Math.PI / 8))));
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = s + (e - s) * (i / steps);
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        pts.push(tx(cx + lx * cr - ly * sr, cy + lx * sr + ly * cr));
      }
      path.push(...pts);
      subPaths.push(pts);
    },
    clip() {},
    stroke() {
      // If this stroke matches the outline of the immediately-preceding filled shape,
      // update that shape's exact strokeWidth & strokeColor instead of adding duplicate lines!
      if (lastFilledShape && isSameShapeOutline(path, lastFilledShape.lastPathPts)) {
        lastFilledShape.hasStroke = true;
        if (typeof strokeStyle === 'string') {
          const norm = normalizeSentinelStroke(strokeStyle);
          lastFilledShape.strokeColor = norm === '__BODY_STROKE__' ? null : norm;
        }
        lastFilledShape.strokeWidth = round2(Math.max(0.5, Math.min(10, Number(lineWidth) || 2.0)));
        return;
      }
      if (typeof strokeStyle !== 'string' || globalAlpha < 0.2) return;
      const normColor = normalizeSentinelStroke(strokeStyle) || '#333333';
      const refAng = rotTag === 'turret' ? turretA : hullA;
      const tag = rotTag === 'turret' ? 'turret' : 'hull';
      const lw = round2(Math.max(0.7, Math.min(6, Number(lineWidth) || 1.5)));
      for (const sp of subPaths) {
        if (sp.length < 2) continue;
        for (let i = 0; i < sp.length - 1; i++) {
          const p0 = invTx(sp[i][0], sp[i][1], refAng);
          const p1 = invTx(sp[i + 1][0], sp[i + 1][1], refAng);
          if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 0.8) continue;
          lineDetails.push({
            order: order++,
            rotTag: tag,
            x1: p0[0],
            y1: p0[1],
            x2: p1[0],
            y2: p1[1],
            color: normColor,
            lw,
          });
        }
      }
    },
    fillRect(x, y, w, h) {
      pushShape([tx(x, y), tx(x + w, y), tx(x + w, y + h), tx(x, y + h)], 'rect');
    },
    strokeRect() {},
    fill() {
      pushShape(path, 'path');
    },
  };

  return { ctx, shapes, lineDetails };
}

function getBounds(pts) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [px, py] of pts) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  return {
    minX, maxX, minY, maxY,
    w: maxX - minX,
    h: maxY - minY,
    cx: (minX + maxX) * 0.5,
    cy: (minY + maxY) * 0.5,
  };
}

function isBarrelTubeShape(shape, bounds, hullMaxX, isFixedCasemate) {
  const { cls, rotTag } = shape;
  if (cls.role !== 'gun') return false;
  const fillLower = String(cls.color || '').toLowerCase();
  const minDim = Math.min(bounds.w, bounds.h);
  const maxDim = Math.max(bounds.w, bounds.h);
  const aspect = minDim > 0.1 ? maxDim / minDim : 99;
  const isLightGunGrey = fillLower === '#999999';

  // Only treat actual elongated horizontal gun tubes as replaceable barrels — keep recoil collars,
  // muzzle rings, breech caps, bow MGs, exhausts, shackles, headlights, and mantlet hardware as editable parts!
  const horizAspect = bounds.h > 0.1 ? bounds.w / bounds.h : 0;
  if (rotTag === 'turret' && isLightGunGrey && horizAspect >= 3.2 && bounds.maxX > hullMaxX * 0.45) {
    return true;
  }
  if (isFixedCasemate && rotTag === 'hull' && isLightGunGrey && horizAspect >= 2.8 && bounds.maxX > hullMaxX * 0.92) {
    return true;
  }
  return false;
}

function autoNamePart(shape, bounds, isCircle, counters) {
  const { rotTag, cls } = shape;
  const bump = (label) => {
    counters[label] = (counters[label] || 0) + 1;
    return counters[label] === 1 ? label : `${label} ${counters[label]}`;
  };

  if (cls.role === 'track') {
    const side = bounds.cy < -4 ? 'Left Track' : (bounds.cy > 4 ? 'Right Track' : 'Track');
    return bump(side);
  }
  if (cls.role === 'vent') {
    if (isCircle && bounds.w > 24 && Math.abs(bounds.cx) < 12) return bump('Turret Ring');
    if (bounds.cx < -10) return bump('Engine Vent');
    return bump(rotTag === 'turret' ? 'Turret Vent' : 'Hull Vent');
  }
  if (cls.role === 'gun' || cls.role === 'metal') {
    if (isCircle) {
      if (rotTag === 'turret') return bump('Cupola Hatch');
      if (bounds.cx > 15) return bump('Headlight');
      if (bounds.cx < -15) return bump('Fuel Cap');
      return bump('Rivet');
    }
    if (bounds.cx < -20 && bounds.h < 14) return bump('Exhaust');
    if (rotTag === 'turret') {
      if (bounds.cx > 12) return bump('Recoil Collar');
      return bump('Turret Detail');
    }
    if (bounds.cx > 25 && bounds.h < 16) return bump('Front Shackle');
    if (Math.abs(bounds.cy) > 22 && bounds.w > 20) return bump('Tool Rail');
    return bump('Hull Detail');
  }
  if (rotTag === 'turret') {
    if (cls.role === 'roof') return bump('Turret Roof');
    if (isCircle && bounds.w >= 26) return bump('Turret');
    if (isCircle && bounds.w < 26) return bump('Cupola');
    if (bounds.cx < -14) return bump('Turret Bustle');
    if (bounds.cx > 12 && bounds.h > bounds.w * 1.4) return bump('Mantlet');
    if (cls.role === 'hullDark' && bounds.w >= 24) return bump('Turret');
    return bump('Turret Plate');
  }
  if (cls.role === 'body') return bump(bounds.w > 50 ? 'Hull Body' : 'Hull Plate');
  if (cls.role === 'roof') return bump('Superstructure');
  if (bounds.h < bounds.w * 0.35 && Math.abs(bounds.cy) > 16) {
    return bump(bounds.cy < 0 ? 'Left Fender' : 'Right Fender');
  }
  if (bounds.cx < -22 && bounds.w < 55 && bounds.h > 25) return bump('Engine Deck');
  if (bounds.cx > 25 && bounds.h > 25) return bump('Front Glacis');
  if (isCircle) return bump('Hull Hatch');
  if (bounds.w >= 45 && bounds.h >= 30) return bump('Hull Deck');
  return bump(cls.role === 'hullDark' ? 'Hatch' : 'Hull Panel');
}

function autoNameDetailLine(parentName, index) {
  const n = String(parentName || '').toLowerCase();
  if (n.includes('track')) return `Track Cleat ${index + 1}`;
  if (n.includes('vent')) return `Vent Slat ${index + 1}`;
  if (n.includes('fender')) return `Fender Seam ${index + 1}`;
  if (n.includes('hatch') || n.includes('cupola')) return `Hatch Seam ${index + 1}`;
  if (n.includes('glacis')) return `Glacis Seam ${index + 1}`;
  if (n.includes('bustle')) return `Bustle Seam ${index + 1}`;
  if (n.includes('mantlet')) return `Mantlet Seam ${index + 1}`;
  if (n.includes('deck')) return `Deck Seam ${index + 1}`;
  return `Detail Line ${index + 1}`;
}

function buildDetailLinePart(ld, di, parentPart, parentBounds, parentStrokeW, modelKey, parentOffsetX, parentOffsetY) {
  const x1 = Number(ld.x1) || 0;
  const y1 = Number(ld.y1) || 0;
  const x2 = Number(ld.x2) || 0;
  const y2 = Number(ld.y2) || 0;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.4) return null;

  const lw = round2(Math.max(0.6, Math.min(8, Number(ld.lw) || 1.5)));
  const halfW = Math.max(0.35, lw * 0.5);

  // Trim line endpoints slightly if needed so rounded-cap lines stay cleanly inside the parent border
  const inset = parentStrokeW > 0 ? Math.min(parentStrokeW * 0.45, Math.min(parentBounds.w, parentBounds.h) * 0.14) : 0;
  const clampPt = (px, py) => ([
    Math.max(parentBounds.minX + inset, Math.min(parentBounds.maxX - inset, px)),
    Math.max(parentBounds.minY + inset, Math.min(parentBounds.maxY - inset, py)),
  ]);
  const [cx1, cy1] = inset > 0 ? clampPt(x1, y1) : [x1, y1];
  const [cx2, cy2] = inset > 0 ? clampPt(x2, y2) : [x2, y2];
  const cdx = cx2 - cx1;
  const cdy = cy2 - cy1;
  const cLen = Math.hypot(cdx, cdy);
  const useX1 = cLen >= 0.4 ? cx1 : x1;
  const useY1 = cLen >= 0.4 ? cy1 : y1;
  const useX2 = cLen >= 0.4 ? cx2 : x2;
  const useY2 = cLen >= 0.4 ? cy2 : y2;
  const finalLen = Math.hypot(useX2 - useX1, useY2 - useY1);
  if (finalLen < 0.4) return null;

  const fux = (useX2 - useX1) / finalLen;
  const fuy = (useY2 - useY1) / finalLen;
  const nx = -fuy;
  const ny = fux;
  const mx = (useX1 + useX2) * 0.5;
  const my = (useY1 + useY2) * 0.5;
  const halfLen = Math.max(0.4, finalLen * 0.5);

  // Bake segment rotation into the 4 rectangle vertices and keep angle: 0 so
  // resolveEditorLayerTransform places the child center exactly at (offsetX, offsetY).
  const customVertices = [
    [round1(-fux * halfLen - nx * halfW), round1(-fuy * halfLen - ny * halfW)],
    [round1( fux * halfLen - nx * halfW), round1( fuy * halfLen - ny * halfW)],
    [round1( fux * halfLen + nx * halfW), round1( fuy * halfLen + ny * halfW)],
    [round1(-fux * halfLen + nx * halfW), round1(-fuy * halfLen + ny * halfW)],
  ];
  const isBodyStroke = ld.color === '__BODY_STROKE__';
  const fillColor = isBodyStroke ? SENTINEL_STROKE : (typeof ld.color === 'string' && /^#[0-9a-f]{6}$/i.test(ld.color) ? ld.color : '#333333');

  return {
    id: `${parentPart.id}_d${di + 1}`,
    kind: 'part',
    name: autoNameDetailLine(parentPart.name, di).slice(0, 32),
    parentId: parentPart.id,
    zOrder: 0,
    sides: 0,
    isStar: false,
    size: round1(Math.max(0.8, Math.min(240, Math.hypot(halfLen, halfW)))),
    angle: 0,
    pivotX: 0,
    pivotY: 0,
    offsetX: round1(mx - parentOffsetX),
    offsetY: round1(my - parentOffsetY),
    customVertices,
    rotationMode: parentPart.rotationMode,
    spinSpeed: 0,
    sameColorAsBody: false,
    bodyShade: 0,
    color: fillColor,
    ...(isBodyStroke ? { useBodyStroke: true } : {}),
    strokeColor: null,
    strokeWidth: 0,
    detailLines: null,
    partType: 'looks',
    hitbox: {
      damage: 1,
      damageStat: 'bodyDamage',
      knockback: 1,
      hitsGoTo: 'tank',
      damageTakenPct: 100,
      health: 50,
      healthStat: 'maxHp',
      regenAfter: 10,
      regenStat: 'none',
      showHealthBar: true
    },
    aura: {
      effect: 'damage',
      strength: 1,
      stat: 'bodyDamage',
      opacity: 0.25
    },
  };
}

/**
 * Translates any historical Otherworld tank blueprint into a 1:1 set of real,
 * editable `part` layers — capturing exact rounded vertices, native circles,
 * per-part stroke widths/colors, and grouped editable child parts for interior
 * line details (track cleats, engine louver slats, fender seams, hatch hinges,
 * visor slits) plus exact `barrelSpecs` so editable barrels match the original
 * proportions cleanly.
 */
export function decomposeOtherworldModelToParts(modelKey, bodySize = 50, { maxParts = 64 } = {}) {
  const drawer = MODEL_DRAWERS[modelKey];
  if (!drawer) return null;

  const r = Math.max(20, Math.min(300, Number(bodySize) || 50));
  const scaleFactor = r / 50;
  const hullA = 0.7;
  const turretA = 1.9;
  const rec = createCanvasRecorder(hullA, turretA);

  drawer(rec.ctx, 0, 0, r, hullA, turretA, SENTINEL_BASE, SENTINEL_STROKE, {
    cupolaAngle: turretA,
    bowCannonAngle: hullA,
    bowTurretAngle: hullA,
    rearTurretAngle: turretA,
    rearHullAngle: hullA,
    centerVisual: modelKey === 'gustav',
    strokeWidth: Math.max(1.6, Math.min(3.6, r * 0.082)),
  });

  if (!rec.shapes.length) return null;

  const isFixedCasemate = modelKey === 't28' || modelKey === 'gustav';

  let hullMaxX = r * 1.1;
  for (const s of rec.shapes) {
    if (s.rotTag !== 'hull') continue;
    const cls = classifyFillColor(s.fill);
    if (cls.role === 'body' || cls.role === 'hullMid' || cls.role === 'track') {
      const b = getBounds(s.rawPts);
      if (b.w >= r * 1.2 && b.maxX > hullMaxX) hullMaxX = b.maxX;
    }
  }

  const minArea = 2.5 * scaleFactor * scaleFactor;
  const minDimFloor = 0.9 * scaleFactor;
  const candidates = [];
  const barrelSpecs = [];

  for (const s of rec.shapes) {
    const cls = classifyFillColor(s.fill);
    const bounds = getBounds(s.rawPts);
    const area = polyArea(s.rawPts);
    const minDim = Math.min(bounds.w, bounds.h);
    const enriched = { ...s, cls, bounds, area };

    if (isBarrelTubeShape(enriched, bounds, hullMaxX, isFixedCasemate)) {
      barrelSpecs.push({
        rotTag: s.rotTag,
        gap: round1(bounds.minX),
        offset: round1(bounds.cy),
        length: round1(bounds.w),
        width: round1(bounds.h),
        strokeWidth: s.strokeWidth,
      });
      continue;
    }
    if (cls.role !== 'track' && (area < minArea || minDim < minDimFloor)) continue;
    candidates.push(enriched);
  }

  // Attach every stroke()-only detail line (track cleats, louver slats, fender ribs,
  // hatch hinges, visor slits) to its owning shape in exact painter's order!
  for (const ld of rec.lineDetails) {
    const mx = (ld.x1 + ld.x2) * 0.5;
    const my = (ld.y1 + ld.y2) * 0.5;
    let owner = null;
    const pad = 2.2 * scaleFactor;
    for (let i = candidates.length - 1; i >= 0; i--) {
      const c = candidates[i];
      if (c.rotTag !== ld.rotTag || c.order >= ld.order) continue;
      const b = c.bounds;
      if (mx >= b.minX - pad && mx <= b.maxX + pad && my >= b.minY - pad && my <= b.maxY + pad) {
        owner = c;
        break;
      }
    }
    if (owner) {
      owner.detailLines.push(ld);
    }
  }

  let kept = candidates;
  if (candidates.length > maxParts) {
    const scorePart = (s) => {
      if (s.cls.role === 'track') return 100000 + s.area;
      if (s.detailLines.length > 0) return 60000 + s.area;
      if (s.cls.role === 'body' || s.cls.role === 'roof') return 50000 + s.area;
      if (s.rotTag === 'turret' && s.area > minArea * 4) return 20000 + s.area;
      return s.area;
    };
    const ranked = candidates
      .map((s, idx) => ({ s, idx, score: scorePart(s) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, maxParts)
      .sort((a, b) => a.s.order - b.s.order);
    kept = ranked.map(x => x.s);
  }

  const hullGroups = [];
  const turretGroups = [];
  const counters = {};
  const minEdgeDist = Math.max(0.45, 0.7 * scaleFactor);

  kept.forEach((s, i) => {
    const circle = s.isTrueCircle ? detectCircle(s.rawPts) : null;
    const isCircle = Boolean(circle);
    const name = autoNamePart(s, s.bounds, isCircle, counters);
    let offsetX, offsetY, size, customVertices;

    if (isCircle) {
      offsetX = round1(circle.cx);
      offsetY = round1(circle.cy);
      size = round1(Math.max(0.8, Math.min(240, circle.r)));
      customVertices = null;
    } else {
      const cleaned = cleanClosedPolygon(s.rawPts, minEdgeDist, 24);
      if (cleaned.length < 3) return;
      const b = getBounds(cleaned);
      offsetX = round1(b.cx);
      offsetY = round1(b.cy);
      let maxD = 0.8;
      customVertices = cleaned.map(([px, py]) => {
        const lx = round1(px - b.cx);
        const ly = round1(py - b.cy);
        const d = Math.hypot(lx, ly);
        if (d > maxD) maxD = d;
        return [lx, ly];
      });
      size = round1(Math.max(0.8, Math.min(240, maxD)));
    }

    const parentStrokeW = s.hasStroke ? round2(Math.max(0.5, Math.min(8, s.strokeWidth))) : 0;
    const part = {
      id: `ow_${modelKey}_p${i + 1}`,
      kind: 'part',
      name: name.slice(0, 32),
      parentId: null,
      zOrder: 0,
      sides: 0,
      isStar: false,
      size,
      angle: 0,
      pivotX: 0,
      pivotY: 0,
      offsetX,
      offsetY,
      customVertices,
      rotationMode: s.rotTag === 'turret' ? 'aim' : 'hull',
      spinSpeed: 0,
      sameColorAsBody: s.cls.sameColorAsBody,
      bodyShade: s.cls.bodyShade,
      color: s.cls.color,
      strokeColor: (s.cls.sameColorAsBody || !s.hasStroke) ? null : (s.strokeColor || null),
      strokeWidth: parentStrokeW,
      detailLines: null,
      partType: 'looks',
      hitbox: {
        damage: 1,
        damageStat: 'bodyDamage',
        knockback: 1,
        hitsGoTo: 'tank',
        damageTakenPct: 100,
        health: 50,
        healthStat: 'maxHp',
        regenAfter: 10,
        regenStat: 'none',
        showHealthBar: true
      },
      aura: {
        effect: 'damage',
        strength: 1,
        stat: 'bodyDamage',
        opacity: 0.25
      },
    };

    const children = [];
    if (s.detailLines.length > 0) {
      const sliced = s.detailLines.slice(0, 64);
      for (let di = 0; di < sliced.length; di++) {
        const childPart = buildDetailLinePart(sliced[di], di, part, s.bounds, parentStrokeW, modelKey, offsetX, offsetY);
        if (childPart) children.push(childPart);
      }
    }

    const group = { part, children };
    if (s.rotTag === 'turret') turretGroups.push(group);
    else hullGroups.push(group);
  });

  const hullOut = [];
  hullGroups.forEach((g, idx) => {
    const parentZ = -(hullGroups.length - idx);
    hullOut.push({ ...g.part, zOrder: parentZ });
    g.children.forEach((c, ci) => {
      hullOut.push({ ...c, zOrder: Number((parentZ + 0.001 * (ci + 1)).toFixed(4)) });
    });
  });

  const turretOut = [];
  turretGroups.forEach((g, idx) => {
    const parentZ = 10 + idx;
    turretOut.push({ ...g.part, zOrder: parentZ });
    g.children.forEach((c, ci) => {
      turretOut.push({ ...c, zOrder: Number((parentZ + 0.001 * (ci + 1)).toFixed(4)) });
    });
  });

  // Sort barrel specs longest-first so main cannon matches Barrel 1, coax MG matches Barrel 2
  barrelSpecs.sort((a, b) => b.length - a.length);

  return {
    hullParts: hullOut,
    turretParts: turretOut,
    barrelSpecs,
    isFixedCasemate,
  };
}
