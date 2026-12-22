import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, resolveCustomSvgPaint, roundRectPath } from './shared.js';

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
