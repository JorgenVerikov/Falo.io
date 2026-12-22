import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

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

    // Front/mid/rear mudguard lip seams & headlight guard detail
    ctx.beginPath();
    for (const fx of [-0.74, -0.18, 0.36, 0.88]) {
      ctx.moveTo(fx * r, fy + r * 0.01);
      ctx.lineTo(fx * r, fy + stFenderW - r * 0.01);
    }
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

  // Front tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, hullFrontX - 0.03 * r, side * 0.38 * r - 0.044 * r, 0.11 * r, 0.088 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // --- Front-Right Bow Hull Ball-Mount .30 cal Auto MG (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.04 * r, 0.26 * r);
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

  // Main boxy riveted hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Stepped front glacis & bolted transmission housing seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  roundRectPath(ctx, 0.68 * r, -hullHalfW + r * 0.03, 0.33 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.86 * r, -hullHalfW + r * 0.07);
  ctx.lineTo(0.86 * r, hullHalfW - r * 0.07);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Front-left driver's hatch & visor hood (-Y) with vision slit & hinge seam
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.44 * r, -0.46 * r, 0.22 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.60 * r, -0.39 * r, 0.042 * r, 0.16 * r);
  ctx.beginPath();
  ctx.moveTo(0.55 * r, -0.45 * r);
  ctx.lineTo(0.55 * r, -0.17 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Side hull sponson plates with cross seams
  ctx.lineWidth = barrelStrokeW * 0.78;
  for (const sy of [-0.57 * r, 0.46 * r]) {
    roundRectPath(ctx, -0.34 * r, sy, 0.72 * r, 0.11 * r, r * 0.025);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.02 * r, sy);
    ctx.lineTo(0.02 * r, sy + 0.11 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.78;
  }

  // Signature transverse slatted engine-air intake grille directly behind the turret (5 slats)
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
  for (let s = 1; s <= 5; s++) {
    const sy = gy + (gh * s) / 6;
    ctx.moveTo(gx + 0.03 * r, sy);
    ctx.lineTo(gx + gw - 0.03 * r, sy);
  }
  ctx.lineWidth = Math.max(0.85, r * 0.028);
  ctx.stroke();

  // Rear radial-engine flat deck + transom stowage rack & twin filler caps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -1.02 * r, -0.55 * r, 0.43 * r, 1.10 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();
  // Lighter rear engine access hatch with split seam
  roundRectPath(ctx, -0.88 * r, -0.28 * r, 0.24 * r, 0.56 * r, r * 0.035);
  ctx.fillStyle = resolveFill(hullLightFill);
  ctx.fill();
  ctx.stroke();
  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-0.87 * r, 0);
  ctx.lineTo(-0.65 * r, 0);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.76 * r, side * 0.41 * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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

  // Compact base recoil sleeve & muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.092 * r, 0.20 * r, 0.184 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, gunBaseX + 1.19 * r, -0.072 * r, 0.09 * r, 0.144 * r, r * 0.02);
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

  // Inner octagonal riveted turret roof seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
  ctx.beginPath();
  ctx.moveTo(0.32 * r, -0.17 * r);
  ctx.lineTo(0.12 * r, -0.34 * r);
  ctx.lineTo(-0.16 * r, -0.34 * r);
  ctx.lineTo(-0.35 * r, -0.17 * r);
  ctx.lineTo(-0.35 * r, 0.17 * r);
  ctx.lineTo(-0.16 * r, 0.34 * r);
  ctx.lineTo(0.12 * r, 0.34 * r);
  ctx.lineTo(0.32 * r, 0.17 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Compact rounded front mantlet with coax boot & gunner sight slot
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.34 * r, -0.25 * r, 0.14 * r, 0.50 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.41 * r, 0.095 * r, 0.10 * r, 0.09 * r, r * 0.022);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.39 * r, -0.16 * r, 0.052 * r, 0.075 * r);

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

  // Inner cupola roof hatch with split hinge
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cupX - 0.11 * r, cupY);
  ctx.lineTo(cupX + 0.11 * r, cupY);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Front-left roof periscope cap & rear antenna socket
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.arc(0.14 * r, -0.14 * r, 0.055 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.22 * r, -0.18 * r, 0.048 * r, 0, Math.PI * 2);
  ctx.fill();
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
        <line x1="-4.0" y1="-17.6" x2="-4.0" y2="-13.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="7.9" y1="-17.6" x2="7.9" y2="-13.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="19.4" y1="-17.6" x2="19.4" y2="-13.0" stroke="${stroke}" stroke-width="1.0"/>
        <circle cx="18.5" cy="-15.6" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-24.4" y="12.8" width="49.1" height="5.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-16.3" y1="13.0" x2="-16.3" y2="17.6" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-4.0" y1="13.0" x2="-4.0" y2="17.6" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="7.9" y1="13.0" x2="7.9" y2="17.6" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="19.4" y1="13.0" x2="19.4" y2="17.6" stroke="${stroke}" stroke-width="1.0"/>
        <circle cx="18.5" cy="15.6" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="22.2" y="-9.3" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="22.2" y="7.4" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(22.9, 5.7)">
          <rect x="0.9" y="-1.0" width="5.7" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-23.8" y="-13.6" width="46.7" height="27.2" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.0" y="-13.0" width="7.2" height="26.0" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="18.9" y1="-12.1" x2="18.9" y2="12.1" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="9.7" y="-10.1" width="4.8" height="6.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="13.2" y="-8.6" width="0.9" height="3.5" fill="#464a50"/>
        <line x1="12.1" y1="-9.9" x2="12.1" y2="-3.7" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-7.5" y="-12.5" width="15.8" height="2.4" rx="0.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-7.5" y="10.1" width="15.8" height="2.4" rx="0.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-12.3" y="-9.7" width="4.0" height="19.4" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-11.7" y1="-6.4" x2="-8.9" y2="-6.4" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-11.7" y1="-3.2" x2="-8.9" y2="-3.2" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-11.7" y1="0" x2="-8.9" y2="0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-11.7" y1="3.2" x2="-8.9" y2="3.2" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-11.7" y1="6.4" x2="-8.9" y2="6.4" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-22.4" y="-12.1" width="9.5" height="24.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="-19.4" y="-6.2" width="5.3" height="12.4" rx="0.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-19.1" y1="0" x2="-14.3" y2="0" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-16.7" cy="-9.0" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="-16.7" cy="9.0" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-22.0" y="-9.2" width="1.8" height="18.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="0.7" cy="0" r="10.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="12.3" y="-1.3" width="24.6" height="2.6" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.8" y="-2.0" width="4.4" height="4.0" fill="#848484" stroke="#555555" stroke-width="1.7"/>
          <rect x="35.0" y="-1.6" width="2.0" height="3.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="7.9" y="2.3" width="9.7" height="1.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <polygon points="9.0,-4.8 3.5,-9.5 -4.4,-9.5 -9.7,-4.8 -9.7,4.8 -4.4,9.5 3.5,9.5 9.0,4.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="7.0,-3.7 2.6,-7.5 -3.5,-7.5 -7.7,-3.7 -7.7,3.7 -3.5,7.5 2.6,7.5 7.0,3.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="7.5" y="-5.5" width="3.1" height="11.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
          <rect x="9.0" y="2.1" width="2.2" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="8.6" y="-3.5" width="1.1" height="1.7" fill="#464a50"/>
          <polygon points="-2.4,-2.5 1.7,-0.1 1.7,4.5 -2.4,6.9 -6.5,4.5 -6.5,-0.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-2.4" cy="2.2" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-4.8" y1="2.2" x2="0.0" y2="2.2" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="3.1" cy="-3.1" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="-4.8" cy="-4.0" r="1.05" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="-6.4" y="4.8" width="4.4" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'm3stuart');
}
