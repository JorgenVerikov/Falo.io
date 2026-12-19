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

export function getCustomChassisModel(chassis) {
  if (!chassis) return null;
  if (chassis.customModel) return chassis.customModel;
  if (chassis.realTankPhysics?.model) return chassis.realTankPhysics.model;
  if (chassis.realTankPhysics) return 'tiger';
  return null;
}

export function getRealTankMaxExtent(radius) {
  return radius * 2.3;
}

export function getCustomChassisMaxExtent(chassis, radius) {
  const model = getCustomChassisModel(chassis);
  if (model === 'gustav') return radius * 3.85;
  if (model === 'vickers') return radius * 2.15;
  if (model === 'panzer3') return radius * 2.3;
  if (model === 'pz38t') return radius * 2.18;
  if (model === 'herrscher') return radius * 2.55;
  if (model) return getRealTankMaxExtent(radius);
  return radius * 1.5;
}

export function getTankTrackProfile(chassis) {
  const model = getCustomChassisModel(chassis);
  if (model === 'gustav') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.74,
      trackWidthScale: 0.34,
      rearOffsetScale: 2.08,
      frontOffsetScale: 1.98
    };
  }
  if (model === 'panzer3') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.76,
      trackWidthScale: 0.28,
      rearOffsetScale: 1.18,
      frontOffsetScale: 1.14
    };
  }
  if (model === 'pz38t') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.75,
      trackWidthScale: 0.26,
      rearOffsetScale: 1.13,
      frontOffsetScale: 1.09
    };
  }
  if (model === 'vickers') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.76,
      trackWidthScale: 0.28,
      rearOffsetScale: 1.20,
      frontOffsetScale: 1.16
    };
  }
  if (model === 'tiger') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.805,
      trackWidthScale: 0.32,
      rearOffsetScale: 1.15,
      frontOffsetScale: 1.13
    };
  }
  if (model === 'herrscher') {
    return {
      useHullAngle: true,
      halfGaugeScale: 0.85,
      trackWidthScale: 0.33,
      rearOffsetScale: 1.28,
      frontOffsetScale: 1.24
    };
  }
  return null;
}

/**
 * Returns local-hull exhaust nozzle positions (relative to tank radius, facing +X)
 * for tracked chassis with visible rear exhaust pipes.
 */
export function getTankExhaustProfile(chassis) {
  const model = getCustomChassisModel(chassis);
  if (model === 'vickers') {
    return {
      pipes: [
        { x: -1.36, y: -0.36 },
        { x: -1.36, y: 0.36 }
      ],
      puffScale: 0.90
    };
  }
  if (model === 'panzer3') {
    return {
      pipes: [
        { x: -1.35, y: -0.36 },
        { x: -1.35, y: 0.36 }
      ],
      puffScale: 1.0
    };
  }
  if (model === 'pz38t') {
    return {
      pipes: [
        { x: -1.24, y: 0.42 }
      ],
      puffScale: 0.96
    };
  }
  if (model === 'tiger') {
    return {
      pipes: [
        { x: -1.30, y: -0.34 },
        { x: -1.30, y: 0.34 }
      ],
      puffScale: 1.24
    };
  }
  if (model === 'herrscher') {
    return {
      pipes: [
        { x: -1.42, y: -0.26 },
        { x: -1.42, y: 0.26 }
      ],
      puffScale: 1.38
    };
  }
  if (model === 'gustav') {
    return {
      pipes: [
        { x: -2.20, y: -0.42 },
        { x: -2.20, y: 0.42 }
      ],
      puffScale: 1.55
    };
  }
  return null;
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

  // =========================================================================
  // 1. ARMORED HULL & TRACKS (rotated by hullAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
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

  // =========================================================================
  // 2. INDEPENDENT ROTATING TIGER TURRET & 8.8 CM GUN (turretAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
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
  ctx.rect(gunBaseX + 0.36 * r, -0.08 * r, 0.94 * r, 0.16 * r);
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.125 * r, 0.42 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Iconic blocky Tiger muzzle brake
  const mbX = gunBaseX + 1.24 * r;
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
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(162)">
        <rect x="-34" y="-10.5" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-34" y="7.1" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-32" y="-26" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
        <rect x="-32" y="16" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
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
        <g transform="rotate(-24)">
          <rect x="22" y="-2.2" width="25" height="4.4" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="13" y="-3.4" width="12" height="6.8" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="45" y="-3.5" width="8.5" height="7" rx="1.4" fill="#999999" stroke="#555555" stroke-width="2"/>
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
  `;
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
    // Shift visual bounding box (-2.22r..+3.36r) so previews center cleanly in cards
    ctx.translate(-0.57 * r, 0);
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
      <g transform="rotate(-34) translate(-10.5, 0)">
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
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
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

  // =========================================================================
  // 2. INDEPENDENT ROTATING VICKERS TURRET, 47MM GUN & COAX MG (turretAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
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
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-62 -62 124 124" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(162)">
        <rect x="-29.9" y="-9.2" width="4.4" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.9" y="6.6" width="4.4" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-28.2" y="-19.8" width="55.4" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.2" y="13.6" width="55.4" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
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
        <g transform="rotate(-24)">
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
  `;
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
  // 1. BOXY PANZER III HULL & OUTER TRACKS (rotated by hullAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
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

  // =========================================================================
  // 2. INDEPENDENT ROTATING PANZER III TURRET & LONG MAIN GUN (turretAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long Centered Main Cannon (tip at 2.00r matching config) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.44 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.24 * r, -0.058 * r, 1.32 * r, 0.116 * r);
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
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(162)">
        <rect x="-29.7" y="-9.3" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.7" y="6.6" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-27.7" y="-19.8" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="13.6" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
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
        <g transform="rotate(-24)">
          <rect x="15.0" y="-1.3" width="29.0" height="2.6" fill="#999999" stroke="#555555" stroke-width="1.8"/>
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
  `;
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
  // 1. COMPACT LUCHS HULL, TRANSVERSE MUFFLER & BOW AUTO CANNON (hullAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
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

  // =========================================================================
  // 2. INDEPENDENT ROTATING LUCHS TURRET & CANNON (turretAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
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
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(162)">
        <rect x="-25.5" y="-19.4" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-25.5" y="13.5" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="7.9" width="3.1" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-26.6" y="-10.1" width="3.3" height="21.1" rx="1.5" fill="#999999" stroke="#555555" stroke-width="1.5"/>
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
        <g transform="rotate(-24)">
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
  `;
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

  // =========================================================================
  // 1. WIDE SLOPED ARMORED HULL & TRACKS (hullAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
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

  // =========================================================================
  // 2. SWEPT HENSCHEL TURRET & EXTENDED HEAVY CANNON (turretAngle)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Extended Heavy Main Cannon (tip at 2.38r matching config) ---
  const recoilShift = Math.min(r * 0.38, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.56 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Forward barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.84 * r, -0.072 * r, 0.72 * r, 0.144 * r);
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
  const mbX = gunBaseX + 1.50 * r;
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
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(162)">
        <rect x="-28.8" y="-19.8" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.8" y="12.2" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-31.8" y="-7.3" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-31.8" y="4.5" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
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
        <g transform="rotate(-24)">
          <rect x="28.5" y="-1.7" width="18.0" height="3.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="19.5" y="-2.2" width="10.5" height="4.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="12.0" y="-3.0" width="9.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="44.8" y="-2.9" width="7.4" height="5.8" rx="1.1" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="47.8" y="-2.2" width="1.4" height="4.4" fill="#555555"/>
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
  `;
}



