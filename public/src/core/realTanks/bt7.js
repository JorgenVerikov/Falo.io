import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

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

    const spacing = Math.max(4.5, r * 0.165);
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

  // Centered driver's hatch, visor slit & front prow tow hooks
  roundRectPath(ctx, 0.54 * r, -0.17 * r, 0.25 * r, 0.34 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.665 * r, -0.16 * r);
  ctx.lineTo(0.665 * r, 0.16 * r);
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.73 * r, -0.095 * r, 0.042 * r, 0.19 * r);

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.96 * r, side * 0.18 * r - 0.038 * r, 0.12 * r, 0.076 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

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

  // Recessed square engine hatch plate with centered iconic circular inspection cover & cross-ribs
  roundRectPath(ctx, -0.61 * r, -0.24 * r, 0.34 * r, 0.48 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.44 * r, 0, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.56 * r, 0);
  ctx.lineTo(-0.32 * r, 0);
  ctx.moveTo(-0.44 * r, -0.12 * r);
  ctx.lineTo(-0.44 * r, 0.12 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Rear fender corner ribs & filler caps beside engine deck
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.44 * r, side * 0.39 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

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

  // Base recoil sleeve & subtle muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.10 * r, 0.22 * r, 0.20 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, gunBaseX + 1.31 * r, -0.078 * r, 0.095 * r, 0.156 * r, r * 0.02);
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

  // Inner cast turret roof weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
  ctx.beginPath();
  ctx.moveTo(-0.42 * r, -0.18 * r);
  ctx.quadraticCurveTo(-0.46 * r, 0, -0.42 * r, 0.18 * r);
  ctx.lineTo(0.05 * r, 0.34 * r);
  ctx.arc(0.07 * r, 0, 0.34 * r, Math.PI * 0.52, -Math.PI * 0.52, true);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Rounded cast front mantlet shield with coax boot & sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  ctx.beginPath();
  ctx.moveTo(0.36 * r, -0.26 * r);
  ctx.quadraticCurveTo(0.55 * r, -0.15 * r, 0.55 * r, 0);
  ctx.quadraticCurveTo(0.55 * r, 0.15 * r, 0.36 * r, 0.26 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.43 * r, 0.095 * r, 0.11 * r, 0.095 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.42 * r, -0.155 * r, 0.055 * r, 0.075 * r);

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
        <rect x="16.0" y="-2.1" width="1.0" height="4.2" fill="#464a50"/>
        <rect x="21.1" y="-4.8" width="2.6" height="1.7" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="21.1" y="3.1" width="2.6" height="1.7" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-13.6" y="-16.5" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-10.4" y1="-16.5" x2="-10.4" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.4" y1="-16.5" x2="-5.4" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-0.9" y="-16.5" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="2.3" y1="-16.5" x2="2.3" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="7.3" y1="-16.5" x2="7.3" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-13.6" y="13.4" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-10.4" y1="13.4" x2="-10.4" y2="16.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.4" y1="13.4" x2="-5.4" y2="16.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-0.9" y="13.4" width="11.4" height="3.1" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="2.3" y1="13.4" x2="2.3" y2="16.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="7.3" y1="13.4" x2="7.3" y2="16.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-14.5" y="-11.4" width="9.7" height="22.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.4" y="-5.3" width="7.5" height="10.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-9.7" cy="0" r="3.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-12.3" y1="0" x2="-7.0" y2="0" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-9.7" y1="-2.6" x2="-9.7" y2="2.6" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-9.7" cy="-8.6" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="-9.7" cy="8.6" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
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
          <rect x="38.5" y="-1.7" width="2.1" height="3.4" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="8.4" y="2.4" width="10.1" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-11.0, 0) rotate(180)">
            <rect x="0.7" y="-0.9" width="5.9" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M -11.0,-5.3 Q -12.3,0 -11.0,5.3 L 1.3,9.5 A 9.5,9.5 0 0 0 1.3,-9.5 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M -9.2,-4.0 Q -10.1,0 -9.2,4.0 L 1.1,7.5 A 7.5,7.5 0 0 0 1.1,-7.5 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <path d="M 7.9,-5.7 Q 12.1,-3.3 12.1,0 Q 12.1,3.3 7.9,5.7 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="9.5" y="2.1" width="2.4" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="9.2" y="-3.4" width="1.2" height="1.6" fill="#464a50"/>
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
