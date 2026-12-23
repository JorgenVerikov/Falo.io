import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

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

    // Front mudguard lip seam, mid rib & rear tool rack seam
    ctx.beginPath();
    for (const fx of [-0.56, 0.14, 0.84]) {
      ctx.moveTo(fx * r, sy);
      ctx.lineTo(fx * r, sy + 0.20 * r);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.58);
    ctx.stroke();

    // Side fender stowage strip
    ctx.lineWidth = barrelStrokeW * 0.68;
    roundRectPath(ctx, -0.50 * r, side < 0 ? -0.79 * r : 0.66 * r, 0.54 * r, 0.13 * r, r * 0.025);
    fillDarkPlate();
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

  // Front & rear tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.13 * r, side * 0.42 * r - 0.044 * r, 0.11 * r, 0.088 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.25 * r, side * 0.54 * r - 0.04 * r, 0.10 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // Rounded cast/bolted front transmission nose cover with differential flange seam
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
  ctx.beginPath();
  ctx.moveTo(1.01 * r, -0.56 * r);
  ctx.lineTo(1.01 * r, 0.56 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // --- Front-Right Bow Hull Ball-Mount Auto MG (half tucked under upper glacis) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.88 * r, 0.36 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.03 * r - bowRecoilShift, -0.044 * r, 0.34 * r, 0.088 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Sloped upper front glacis plate band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.54 * r, -0.61 * r, 0.34 * r, 1.22 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Twin recessed forward crew hatches (driver left -Y, bow gunner right +Y) with visor slits & hinges
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.46 * r : 0.22 * r;
    roundRectPath(ctx, 0.56 * r, hy, 0.23 * r, 0.24 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();
    ctx.fillStyle = ventFill;
    ctx.fillRect(0.73 * r, hy + 0.06 * r, 0.04 * r, 0.12 * r);
    ctx.beginPath();
    ctx.moveTo(0.67 * r, hy + 0.02 * r);
    ctx.lineTo(0.67 * r, hy + 0.22 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Rear engine deck base behind turret
  roundRectPath(ctx, -1.16 * r, -0.61 * r, 0.62 * r, 1.22 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Twin side-by-side rectangular rear engine access doors with recessed seams & filler caps
  for (const side of [-1, 1]) {
    const dy = side < 0 ? -0.52 * r : 0.04 * r;
    roundRectPath(ctx, -0.92 * r, dy, 0.33 * r, 0.48 * r, r * 0.035);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.76 * r, dy + 0.04 * r);
    ctx.lineTo(-0.76 * r, dy + 0.44 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-0.66 * r, dy + 0.24 * r, 0.048 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunDarkFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.64;
    ctx.stroke();
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.84;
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

  // Base recoil sleeve & subtle muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.108 * r, 0.24 * r, 0.216 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, gunBaseX + 1.26 * r, -0.086 * r, 0.10 * r, 0.172 * r, r * 0.022);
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

  // Inner cast turret roof weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
  ctx.beginPath();
  ctx.moveTo(-0.52 * r, -0.19 * r);
  ctx.quadraticCurveTo(-0.58 * r, 0, -0.52 * r, 0.19 * r);
  ctx.lineTo(-0.20 * r, 0.39 * r);
  ctx.arc(0.02 * r, 0, 0.41 * r, Math.PI * 0.62, -Math.PI * 0.62, true);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Wide rectangular cast rotor gun mantlet shield with coax boot & sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.40 * r, -0.32 * r, 0.17 * r, 0.64 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.48 * r, 0.095 * r, 0.11 * r, 0.095 * r, r * 0.022);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.46 * r, -0.195 * r, 0.06 * r, 0.08 * r);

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

  // Circular loader's hatch on port-rear (-Y) with split hinge
  ctx.beginPath();
  ctx.arc(-0.22 * r, -0.18 * r, 0.125 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.32 * r, -0.18 * r);
  ctx.lineTo(-0.12 * r, -0.18 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Front roof ventilator / periscope cap & rear bustle radio antenna base
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.18 * r, -0.02 * r, 0.068 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.48 * r, -0.10 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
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
        <line x1="-12.3" y1="-17.8" x2="-12.3" y2="-13.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="3.1" y1="-17.8" x2="3.1" y2="-13.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="18.5" y1="-17.8" x2="18.5" y2="-13.8" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-11.0" y="-17.4" width="11.9" height="2.9" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-26.0" y="13.6" width="49.7" height="4.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-12.3" y1="13.8" x2="-12.3" y2="17.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="3.1" y1="13.8" x2="3.1" y2="17.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="18.5" y1="13.8" x2="18.5" y2="17.8" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-11.0" y="14.5" width="11.9" height="2.9" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="21.1" cy="-15.8" r="1.25" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="21.1" cy="15.8" r="1.25" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="24.9" y="-10.2" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="24.9" y="8.3" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M 19.4,-13.6 L 23.3,-13.6 Q 25.7,-12.8 25.7,-9.7 L 25.7,9.7 Q 25.7,12.8 23.3,13.6 L 19.4,13.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="22.2" y1="-12.3" x2="22.2" y2="12.3" stroke="${stroke}" stroke-width="0.9"/>
        <g transform="translate(19.4, 7.9)">
          <rect x="0.8" y="-1.0" width="7.5" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="11.9" y="-13.4" width="7.5" height="26.8" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="12.3" y="-10.1" width="5.1" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="16.1" y="-8.8" width="0.9" height="2.6" fill="#464a50"/>
        <line x1="14.7" y1="-9.7" x2="14.7" y2="-5.2" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="12.3" y="4.8" width="5.1" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="16.1" y="6.1" width="0.9" height="2.6" fill="#464a50"/>
        <line x1="14.7" y1="5.2" x2="14.7" y2="9.7" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-25.5" y="-13.4" width="13.6" height="26.8" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-20.2" y="-11.4" width="7.3" height="10.6" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-16.7" y1="-10.6" x2="-16.7" y2="-1.8" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-14.5" cy="-6.2" r="1.05" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-20.2" y="0.9" width="7.3" height="10.6" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-16.7" y1="1.8" x2="-16.7" y2="10.6" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-14.5" cy="6.2" r="1.05" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-24.9" y="-11.4" width="3.5" height="22.8" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-24.3" y1="-8.1" x2="-22.0" y2="-8.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.3" y1="-4.9" x2="-22.0" y2="-4.9" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.3" y1="-1.6" x2="-22.0" y2="-1.6" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.3" y1="1.6" x2="-22.0" y2="1.6" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.3" y1="4.9" x2="-22.0" y2="4.9" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.3" y1="8.1" x2="-22.0" y2="8.1" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="0" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="15.4" y="-1.6" width="26.0" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="11.4" y="-2.4" width="5.3" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="39.2" y="-1.9" width="2.2" height="3.8" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="9.2" y="2.3" width="9.2" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <path d="M -13.6,-5.7 Q -15.4,0 -13.6,5.7 L -5.3,10.6 A 11.2,11.2 0 1 0 -5.3,-10.6 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M -11.4,-4.2 Q -12.8,0 -11.4,4.2 L -4.4,8.6 A 9.0,9.0 0 1 0 -4.4,-8.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="8.8" y="-7.0" width="3.7" height="14.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="10.6" y="2.1" width="2.4" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="10.1" y="-4.3" width="1.3" height="1.8" fill="#464a50"/>
          <circle cx="-3.1" cy="4.4" r="4.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-3.1" cy="4.4" r="3.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-6.0" y1="4.4" x2="-0.2" y2="4.4" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-4.8" cy="-4.0" r="2.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-7.0" y1="-4.0" x2="-2.6" y2="-4.0" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="4.0" cy="-0.4" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="-10.6" cy="-2.2" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'sherman');
}
