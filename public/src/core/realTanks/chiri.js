import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath } from './shared.js';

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

  // Port (-Y) front mudguard headlamp & starboard (+Y) front fender pioneer shovel + diagonal headlamp bracket
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.arc(1.26 * r, -0.56 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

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

  // Twin front bow tow hooks & rear transom tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.40 * r, side * 0.26 * r - 0.036 * r, 0.08 * r, 0.072 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.56 * r, side * 0.36 * r - 0.032 * r, 0.08 * r, 0.064 * r, r * 0.018);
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
    ctx.beginPath();
    ctx.moveTo(1.19 * r, hy + 0.03 * r);
    ctx.lineTo(1.19 * r, hy + 0.25 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.72;
  }

  // --- Front-Left (-Y) 37mm Type 1 Secondary Hull Auto Cannon (half tucked inside glacis breastplate) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.92 * r, -0.22 * r);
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

  // Starboard (+Y) driver's armored visor housing, hinge & forward hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.66 * r, 0.11 * r, 0.24 * r, 0.29 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.76 * r, 0.14 * r);
  ctx.lineTo(0.76 * r, 0.37 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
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
  drawSlattedGrille(-1.10 * r, -0.22 * r, 0.34 * r, 0.44 * r, 5);
  drawSlattedGrille(-1.41 * r, -0.22 * r, 0.24 * r, 0.38 * r, 4);

  // Port (-Y) rear deck round filler caps & split access hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, -1.16 * r, -0.45 * r, 0.34 * r, 0.18 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.99 * r, -0.43 * r);
  ctx.lineTo(-0.99 * r, -0.29 * r);
  ctx.lineWidth = Math.max(0.68, barrelStrokeW * 0.44);
  ctx.stroke();
  ctx.lineWidth = barrelStrokeW * 0.70;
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

  // Heavy protruding bolted rectangular gun mantlet housing (0.50r .. 0.78r) with gunner sight port
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.50 * r - mainKick * 0.22, -0.180 * r, 0.28 * r, 0.360 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.60 * r - mainKick * 0.22, -0.155 * r, 0.09 * r, 0.062 * r);

  // Side turret cheek grab rails
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.1, barrelStrokeW * 0.64);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.10 * r, side * 0.48 * r);
    ctx.lineTo(-0.16 * r, side * 0.54 * r);
    ctx.lineTo(-0.64 * r, side * 0.44 * r);
    ctx.lineTo(-0.68 * r, side * 0.38 * r);
    ctx.stroke();
  }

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

  // Rear autoloader bustle seam, recessed ammo loading hatch & antenna cap
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.70;
  ctx.beginPath();
  ctx.moveTo(-0.36 * r, -0.32 * r);
  ctx.lineTo(-0.36 * r, 0.32 * r);
  ctx.stroke();
  roundRectPath(ctx, -0.66 * r, -0.17 * r, 0.24 * r, 0.34 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.54 * r, -0.15 * r);
  ctx.lineTo(-0.54 * r, 0.15 * r);
  ctx.lineWidth = Math.max(0.68, barrelStrokeW * 0.45);
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  ctx.beginPath();
  ctx.arc(-0.68 * r, 0.21 * r, 0.044 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Forward-right (+Y) turret ventilator / periscope dome
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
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
        <line x1="-33.0" y1="-4.4" x2="-30.8" y2="-4.4" stroke="#555555" stroke-width="0.7"/>
        <line x1="-33.0" y1="-2.2" x2="-30.8" y2="-2.2" stroke="#555555" stroke-width="0.7"/>
        <line x1="-33.0" y1="0" x2="-30.8" y2="0" stroke="#555555" stroke-width="0.7"/>
        <line x1="-33.0" y1="2.2" x2="-30.8" y2="2.2" stroke="#555555" stroke-width="0.7"/>
        <line x1="-33.0" y1="4.4" x2="-30.8" y2="4.4" stroke="#555555" stroke-width="0.7"/>
        <path d="M 29.2,-9.4 L 29.2,-13.2 L 19.2,-13.2 L 14.8,-11.2 L -28.0,-11.2 L -28.8,-13.2 L -30.4,-13.2 L -30.4,-9.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="25.2" cy="-11.2" r="1.05" fill="#999999" stroke="#555555" stroke-width="0.8"/>
        <path d="M 29.2,9.4 L 29.2,13.2 L 19.2,13.2 L 14.8,11.2 L -28.0,11.2 L -28.8,13.2 L -30.4,13.2 L -30.4,9.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.0" y="10.9" width="4.8" height="0.9" rx="0.3" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <polygon points="24.6,10.5 27.4,11.35 24.6,12.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(18.4, 10.8) rotate(-39)">
          <rect x="-1.4" y="-1.0" width="2.8" height="2.0" rx="0.5" fill="#999999" stroke="#555555" stroke-width="0.8"/>
        </g>
        <polygon points="-30.0,-10.4 14.8,-10.4 19.2,-9.4 28.8,-9.4 28.8,9.4 19.2,9.4 14.8,10.4 -30.0,10.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="28.0" y="-5.9" width="1.6" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="28.0" y="4.5" width="1.6" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-31.2" y="-7.8" width="1.6" height="1.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-31.2" y="6.5" width="1.6" height="1.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="18.4" y="-8.8" width="9.6" height="17.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.0" y="-7.2" width="5.6" height="5.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="23.8" y1="-6.6" x2="23.8" y2="-2.2" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="21.0" y="1.6" width="5.6" height="5.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="23.8" y1="2.2" x2="23.8" y2="6.6" stroke="${stroke}" stroke-width="0.7"/>
        <g transform="translate(18.4, -4.4)">
          <polygon points="0.8,-0.88 12.8,-0.64 12.8,0.64 0.8,0.88" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <rect x="0.8" y="-1.24" width="4.2" height="2.48" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="11.4" y="-0.84" width="1.4" height="1.68" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="0" cy="0" r="2.3" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <polygon points="12.4,-10.0 14.8,-10.0 18.4,-8.6 18.4,8.6 14.8,10.0 12.4,10.0" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="13.2" y="2.2" width="4.8" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="15.2" y1="2.8" x2="15.2" y2="7.4" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="16.8" y="3.2" width="0.9" height="3.8" fill="#464a50"/>
        <rect x="-29.2" y="-9.8" width="15.6" height="19.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-22.0" y="-4.4" width="6.8" height="8.8" rx="0.5" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <line x1="-20.9" y1="-3.8" x2="-20.9" y2="3.8" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-19.7" y1="-3.8" x2="-19.7" y2="3.8" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-18.6" y1="-3.8" x2="-18.6" y2="3.8" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-17.5" y1="-3.8" x2="-17.5" y2="3.8" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-16.3" y1="-3.8" x2="-16.3" y2="3.8" stroke="#383b40" stroke-width="0.7"/>
        <rect x="-28.2" y="-4.4" width="4.8" height="7.6" rx="0.5" fill="#464a50" stroke="#383b40" stroke-width="1.1"/>
        <line x1="-27.2" y1="-3.8" x2="-27.2" y2="2.6" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-26.3" y1="-3.8" x2="-26.3" y2="2.6" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-25.3" y1="-3.8" x2="-25.3" y2="2.6" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-24.4" y1="-3.8" x2="-24.4" y2="2.6" stroke="#383b40" stroke-width="0.7"/>
        <rect x="-23.2" y="-9.0" width="6.8" height="3.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-19.8" y1="-8.6" x2="-19.8" y2="-5.8" stroke="${stroke}" stroke-width="0.7"/>
        <circle cx="-25.4" cy="-7.2" r="0.95" fill="${hullDark}" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-27.8" cy="-7.2" r="0.95" fill="${hullDark}" stroke="${stroke}" stroke-width="0.8"/>
        <path d="M -16.0,6.8 Q -19.6,9.6 -23.6,7.6 Q -26.8,5.6 -27.2,8.4" fill="none" stroke="#555555" stroke-width="1.2"/>
        <circle cx="-16.4" cy="7.6" r="0.85" fill="#848484" stroke="#555555" stroke-width="0.7"/>
        <circle cx="-27.0" cy="7.6" r="0.85" fill="#848484" stroke="#555555" stroke-width="0.7"/>
        <circle cx="0.4" cy="0" r="9.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="rotate(0)">
          <polygon points="16.0,-1.52 51.6,-1.08 51.6,1.08 16.0,1.52" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="51.2" y="-1.52" width="2.4" height="3.04" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="14.4" y="-2.08" width="12.4" height="4.16" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          <line x1="15.2" y1="0" x2="26.0" y2="0" stroke="#555555" stroke-width="0.8"/>
          <rect x="10.0" y="-3.6" width="5.6" height="7.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <rect x="12.0" y="-3.1" width="1.8" height="1.2" fill="#464a50"/>
          <polyline points="-2.0,-9.6 -3.2,-10.8 -12.8,-8.8 -13.6,-7.6" fill="none" stroke="#555555" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="-2.0,9.6 -3.2,10.8 -12.8,8.8 -13.6,7.6" fill="none" stroke="#555555" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <g transform="translate(2.2, -9.8) rotate(-79)">
            <rect x="0" y="-0.64" width="4.2" height="1.28" rx="0.3" fill="#999999" stroke="#555555" stroke-width="1.0"/>
            <circle cx="0" cy="0" r="1.3" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          </g>
          <polygon points="12.4,-5.0 3.6,-10.4 -16.8,-6.8 -16.8,6.8 3.6,10.4 12.4,5.0" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <polygon points="10.4,-3.8 3.0,-8.2 -14.8,-5.2 -14.8,5.2 3.0,8.2 10.4,3.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-7.2" y1="-6.4" x2="-7.2" y2="6.4" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="-13.2" y="-3.4" width="4.8" height="6.8" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-10.8" y1="-3.0" x2="-10.8" y2="3.0" stroke="${stroke}" stroke-width="0.7"/>
          <circle cx="-13.6" cy="4.2" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="5.2" cy="3.2" r="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="5.0" y="-3.8" width="4.2" height="3.4" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="7.1" y1="-3.6" x2="7.1" y2="-0.6" stroke="${stroke}" stroke-width="0.8"/>
          <polygon points="2.7,-2.8 0.4,-0.5 -2.8,-0.5 -5.1,-2.8 -5.1,-6.0 -2.8,-8.3 0.4,-8.3 2.7,-6.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <polygon points="1.5,-3.3 -0.1,-1.7 -2.3,-1.7 -3.9,-3.3 -3.9,-5.5 -2.3,-7.1 -0.1,-7.1 1.5,-5.5" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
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
