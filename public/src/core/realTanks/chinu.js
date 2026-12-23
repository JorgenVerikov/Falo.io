import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath } from './shared.js';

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
  const cleatSpacing = Math.max(3.0, r * 0.165);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.042);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.15, r * 0.046);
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

  // Rear transom tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.52 * r, side * 0.28 * r - 0.036 * r, 0.09 * r, 0.072 * r, r * 0.018);
    ctx.fill();
    ctx.stroke();
  }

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

  // Starboard (+Y) front fender stowed canvas bedroll pack with tie-down straps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.94 * r, 0.49 * r, 0.25 * r, 0.13 * r, r * 0.05);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.01 * r, 0.50 * r);
  ctx.lineTo(1.01 * r, 0.61 * r);
  ctx.moveTo(1.12 * r, 0.50 * r);
  ctx.lineTo(1.12 * r, 0.61 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.45);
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
    const hy = side < 0 ? -0.37 * r : 0.06 * r;
    roundRectPath(ctx, 0.96 * r, hy, 0.30 * r, 0.31 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1.11 * r, hy + 0.03 * r);
    ctx.lineTo(1.11 * r, hy + 0.28 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.76;
  }

  // Front bow tow clevis
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, 1.34 * r, -0.07 * r, 0.09 * r, 0.14 * r, r * 0.024);
  ctx.fill();
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Auto Cannon (half tucked inside casemate front) ---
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

  // Starboard (+Y) driver's armored visor hood & vision slot
  roundRectPath(ctx, 0.56 * r, 0.10 * r, 0.25 * r, 0.28 * r, r * 0.035);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.67 * r, 0.13 * r);
  ctx.lineTo(0.67 * r, 0.35 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
  ctx.stroke();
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
  ctx.lineWidth = Math.max(0.95, r * 0.034);
  ctx.beginPath();
  for (let i = 1; i <= 5; i++) {
    const lx = grX + (grW * i) / 6;
    ctx.moveTo(lx, grY + 0.03 * r);
    ctx.lineTo(lx, grY + grH - 0.03 * r);
  }
  ctx.stroke();

  // Twin side inspection hatches beside radiator grille with latch hinges
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.39 * r : 0.20 * r;
    roundRectPath(ctx, -0.94 * r, hy, 0.28 * r, 0.19 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.80 * r, hy + 0.025 * r);
    ctx.lineTo(-0.80 * r, hy + 0.165 * r);
    ctx.lineWidth = Math.max(0.68, barrelStrokeW * 0.44);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.70;
  }

  // Twin rear stern access hatches with hinge lines
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.40 * r : 0.11 * r;
    roundRectPath(ctx, -1.39 * r, hy, 0.27 * r, 0.29 * r, r * 0.028);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1.25 * r, hy + 0.03 * r);
    ctx.lineTo(-1.25 * r, hy + 0.26 * r);
    ctx.lineWidth = Math.max(0.68, barrelStrokeW * 0.44);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.70;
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
  ctx.beginPath();
  ctx.moveTo(0.72 * r - mainKick * 0.45, 0);
  ctx.lineTo(1.12 * r - mainKick * 0.45, 0);
  ctx.lineWidth = Math.max(0.8, r * 0.024);
  ctx.stroke();

  // Protruding bolted rectangular gun mantlet housing (0.48r .. 0.72r) with gunner sight slot
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.48 * r - mainKick * 0.25, -0.165 * r, 0.24 * r, 0.330 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.56 * r - mainKick * 0.25, -0.140 * r, 0.08 * r, 0.056 * r);

  // Side turret cheek grab rails
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.1, barrelStrokeW * 0.64);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.08 * r, side * 0.46 * r);
    ctx.lineTo(-0.14 * r, side * 0.51 * r);
    ctx.lineTo(-0.56 * r, side * 0.43 * r);
    ctx.lineTo(-0.60 * r, side * 0.37 * r);
    ctx.stroke();
  }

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

  // Rear turret bustle seam line & radio antenna cap
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(-0.34 * r, -0.31 * r);
  ctx.lineTo(-0.34 * r, 0.31 * r);
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.beginPath();
  ctx.arc(-0.56 * r, 0.14 * r, 0.048 * r, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.13 * r);
  ctx.lineTo(cupX, cupY + 0.13 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.48);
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
        <rect x="-30.4" y="-6.3" width="1.8" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-30.4" y="4.9" width="1.8" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <path d="M 28.4,-9.0 L 28.4,-13.0 L 17.6,-13.0 L 13.6,-11.2 L -14.8,-11.2 L -17.6,-13.0 L -29.6,-13.0 L -29.6,-9.0 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <path d="M 28.4,9.0 L 28.4,13.0 L 17.6,13.0 L 13.6,11.2 L -14.8,11.2 L -17.6,13.0 L -29.6,13.0 L -29.6,9.0 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="25.4" cy="-11.0" r="1.1" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <circle cx="25.4" cy="11.0" r="1.1" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <rect x="18.8" y="9.8" width="5.0" height="2.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="20.2" y1="10.0" x2="20.2" y2="12.2" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="22.4" y1="10.0" x2="22.4" y2="12.2" stroke="${stroke}" stroke-width="0.7"/>
        <polygon points="-29.2,-9.4 13.2,-9.4 17.2,-9.2 27.6,-9.2 27.6,9.2 17.2,9.2 13.2,9.4 -29.2,9.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="17.2" y="-8.8" width="9.6" height="17.6" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="19.2" y="-7.4" width="6.0" height="6.2" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="22.2" y1="-6.8" x2="22.2" y2="-1.8" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="19.2" y="1.2" width="6.0" height="6.2" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="22.2" y1="1.8" x2="22.2" y2="6.8" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="26.8" y="-1.4" width="1.8" height="2.8" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(16.8, -4.4)">
          <rect x="0.8" y="-0.9" width="6.0" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
          <rect x="5.4" y="-1.1" width="1.4" height="2.2" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="0" cy="0" r="2.2" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <polygon points="10.8,-10.8 16.8,-8.4 16.8,8.4 10.8,10.8 8.4,10.8 8.4,-10.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="11.2" y="2.0" width="5.0" height="5.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="13.4" y1="2.6" x2="13.4" y2="7.0" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="15.2" y1="2.8" x2="15.2" y2="6.8" stroke="#383b40" stroke-width="1.1"/>
        <rect x="-28.4" y="-8.8" width="17.2" height="17.6" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-19.2" y="-3.0" width="6.8" height="6.0" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <line x1="-18.1" y1="-2.4" x2="-18.1" y2="2.4" stroke="#767b84" stroke-width="0.7"/>
        <line x1="-16.9" y1="-2.4" x2="-16.9" y2="2.4" stroke="#767b84" stroke-width="0.7"/>
        <line x1="-15.8" y1="-2.4" x2="-15.8" y2="2.4" stroke="#767b84" stroke-width="0.7"/>
        <line x1="-14.7" y1="-2.4" x2="-14.7" y2="2.4" stroke="#767b84" stroke-width="0.7"/>
        <line x1="-13.5" y1="-2.4" x2="-13.5" y2="2.4" stroke="#767b84" stroke-width="0.7"/>
        <rect x="-18.8" y="-7.8" width="5.6" height="3.8" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-16.0" y1="-7.3" x2="-16.0" y2="-4.5" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-18.8" y="4.0" width="5.6" height="3.8" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-16.0" y1="4.5" x2="-16.0" y2="7.3" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-27.8" y="-8.0" width="5.4" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-25.0" y1="-7.4" x2="-25.0" y2="-2.8" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-27.8" y="2.2" width="5.4" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-25.0" y1="2.8" x2="-25.0" y2="7.4" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-27.2" y="-1.5" width="3.6" height="3.0" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-9.2" y1="-10.6" x2="-18.4" y2="-10.6" stroke="#555555" stroke-width="1.2" stroke-linecap="round"/>
        <rect x="-20.0" y="-11.4" width="2.4" height="1.6" rx="0.4" fill="#999999" stroke="#555555" stroke-width="0.8"/>
        <line x1="-28.8" y1="-11.3" x2="-30.4" y2="-11.3" stroke="#555555" stroke-width="1.3" stroke-linecap="round"/>
        <line x1="-28.8" y1="11.3" x2="-30.4" y2="11.3" stroke="#555555" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="-29.2" y="-12.8" width="8.8" height="3.0" rx="0.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
        <line x1="-27.0" y1="-12.4" x2="-27.0" y2="-10.2" stroke="#555555" stroke-width="0.7"/>
        <line x1="-24.8" y1="-12.4" x2="-24.8" y2="-10.2" stroke="#555555" stroke-width="0.7"/>
        <line x1="-22.6" y1="-12.4" x2="-22.6" y2="-10.2" stroke="#555555" stroke-width="0.7"/>
        <rect x="-29.2" y="9.8" width="8.8" height="3.0" rx="0.8" fill="#999999" stroke="#555555" stroke-width="1.1"/>
        <line x1="-27.0" y1="10.2" x2="-27.0" y2="12.4" stroke="#555555" stroke-width="0.7"/>
        <line x1="-24.8" y1="10.2" x2="-24.8" y2="12.4" stroke="#555555" stroke-width="0.7"/>
        <line x1="-22.6" y1="10.2" x2="-22.6" y2="12.4" stroke="#555555" stroke-width="0.7"/>
        <circle cx="0.4" cy="0" r="9.2" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="rotate(0)">
          <polygon points="15.2,-1.44 45.2,-1.1 45.2,1.1 15.2,1.44" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="44.8" y="-1.52" width="2.4" height="3.04" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="13.6" y="-1.9" width="9.6" height="3.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          <line x1="14.4" y1="0" x2="22.4" y2="0" stroke="#555555" stroke-width="0.8"/>
          <rect x="9.6" y="-3.3" width="4.8" height="6.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <rect x="11.2" y="-2.8" width="1.6" height="1.1" fill="#464a50"/>
          <polyline points="-1.6,-9.2 -2.8,-10.2 -11.2,-8.6 -12.0,-7.4" fill="none" stroke="#555555" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="-1.6,9.2 -2.8,10.2 -11.2,8.6 -12.0,7.4" fill="none" stroke="#555555" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <polygon points="11.6,-4.8 3.2,-9.8 -15.2,-6.6 -15.2,6.6 3.2,9.8 11.6,4.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <polygon points="9.6,-3.6 2.8,-7.8 -13.2,-5.0 -13.2,5.0 2.8,7.8 9.6,3.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="6.4" cy="0" r="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="-2.8" y="-6.8" width="6.4" height="4.4" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="0.4" y1="-6.6" x2="0.4" y2="-2.6" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-6.8" y1="-6.2" x2="-6.8" y2="6.2" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-11.2" cy="2.8" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="0.4" cy="4.0" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="0.4" cy="4.0" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="0.4" y1="1.4" x2="0.4" y2="6.6" stroke="${stroke}" stroke-width="0.8"/>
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
