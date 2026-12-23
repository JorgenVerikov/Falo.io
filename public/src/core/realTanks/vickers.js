import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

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

    // Rounded front & rear fender tip creases & mid support ribs
    ctx.beginPath();
    for (const fx of [-0.96, -0.56, 0.56, 0.96]) {
      ctx.moveTo(fx * r, fy + r * 0.01);
      ctx.lineTo(fx * r, fy + vFenderW - r * 0.01);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
    ctx.stroke();

    // Small center fender stowage box with strap seams
    ctx.lineWidth = barrelStrokeW * 0.72;
    const sbY = side < 0 ? -0.835 * r : 0.715 * r;
    roundRectPath(ctx, -0.30 * r, sbY, 0.56 * r, 0.12 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.12 * r, sbY);
    ctx.lineTo(-0.12 * r, sbY + 0.12 * r);
    ctx.moveTo(0.08 * r, sbY);
    ctx.lineTo(0.08 * r, sbY + 0.12 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.55);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Front & rear tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, hullFrontX - 0.04 * r, side * 0.42 * r - 0.048 * r, 0.12 * r, 0.096 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, hullRearX - 0.09 * r, side * 0.54 * r - 0.044 * r, 0.11 * r, 0.088 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // Main player-colored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.065);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis band with tow-bar seam & twin headlights
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.88 * r, -hullHalfW + r * 0.03, 0.28 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.02 * r, -hullHalfW + r * 0.08);
  ctx.lineTo(1.02 * r, hullHalfW - r * 0.08);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.55);
  ctx.stroke();

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(0.95 * r, side * 0.52 * r, 0.062 * r, 0, Math.PI * 2);
    ctx.fillStyle = gunFill;
    ctx.fill();
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.7;
    ctx.stroke();
  }

  // Raised fighting compartment box (subtle mid shade) with side tool rail
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  roundRectPath(ctx, -0.56 * r, -0.62 * r, 1.04 * r, 1.24 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Port-side (left / -Y) driver's hood box with visor slit & starboard inspection hatch
  roundRectPath(ctx, 0.26 * r, -0.52 * r, 0.30 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.49 * r, -0.45 * r, 0.05 * r, 0.16 * r);
  ctx.beginPath();
  ctx.moveTo(0.39 * r, -0.51 * r);
  ctx.lineTo(0.39 * r, -0.23 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.54 * r, 0.24 * r, 0.22 * r, 0.24 * r, r * 0.06);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.65 * r, 0.25 * r);
  ctx.lineTo(0.65 * r, 0.47 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.55);
  ctx.stroke();

  // Rear engine deck frame with transverse maintenance seam
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, -1.16 * r, -0.64 * r, 0.58 * r, 1.28 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.14 * r, 0.24 * r);
  ctx.lineTo(-0.60 * r, 0.24 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.stroke();

  // Rear engine louver vent behind turret (4 slats)
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  roundRectPath(ctx, -1.06 * r, -0.34 * r, 0.42 * r, 0.56 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.0, r * 0.036);
  ctx.beginPath();
  for (let i = 1; i <= 4; i++) {
    const lx = -1.06 * r + (0.42 * r * i) / 5;
    ctx.moveTo(lx, -0.30 * r);
    ctx.lineTo(lx, 0.18 * r);
  }
  ctx.stroke();

  // Small rear-left corner intake box with cross-slat & rear-right fuel cap ring
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.14 * r, -0.60 * r, 0.22 * r, 0.22 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.03 * r, -0.58 * r);
  ctx.lineTo(-1.03 * r, -0.40 * r);
  ctx.moveTo(-1.12 * r, -0.49 * r);
  ctx.lineTo(-0.94 * r, -0.49 * r);
  ctx.lineWidth = Math.max(0.7, r * 0.024);
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(-0.88 * r, 0.42 * r, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.88 * r, 0.42 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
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

  // --- Tapered Rear Bustle Extension with stowage divider seam ---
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
  ctx.beginPath();
  ctx.moveTo(-0.62 * r, -0.27 * r);
  ctx.lineTo(-0.62 * r, 0.27 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.75 * r, 0, 0.062 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.65;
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

  // Inner turret roof weld ring
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.85, barrelStrokeW * 0.62);
  ctx.beginPath();
  ctx.arc(0, 0, 0.41 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- Detailed Top Roof Hatch with split hinge & twin periscope caps ---
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.10 * r, 0, 0.24 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.10 * r, 0, 0.155 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.24 * r, 0);
  ctx.lineTo(0.04 * r, 0);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const py of [-0.21, 0.21]) {
    ctx.beginPath();
    ctx.arc(0.18 * r, py * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- Flat Front Gun Mantlet with coax armored boot & gunner sight slot ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  roundRectPath(ctx, 0.40 * r, -0.25 * r, 0.15 * r, 0.54 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  roundRectPath(ctx, 0.48 * r, -0.18 * r, 0.11 * r, 0.105 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.45 * r, -0.025 * r, 0.06 * r, 0.08 * r);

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
        <line x1="-12.3" y1="-18.7" x2="-12.3" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="12.3" y1="-18.7" x2="12.3" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="21.1" y1="-18.7" x2="21.1" y2="-15.1" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-6.6" y="-18.4" width="12.3" height="2.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-2.6" y1="-18.4" x2="-2.6" y2="-15.8" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="1.8" y1="-18.4" x2="1.8" y2="-15.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-27.3" y="14.9" width="54.1" height="4.0" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-21.1" y1="15.1" x2="-21.1" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-12.3" y1="15.1" x2="-12.3" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="12.3" y1="15.1" x2="12.3" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="21.1" y1="15.1" x2="21.1" y2="18.7" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-6.6" y="15.8" width="12.3" height="2.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-2.6" y1="15.8" x2="-2.6" y2="18.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="1.8" y1="15.8" x2="1.8" y2="18.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="25.1" y="-10.3" width="2.6" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="25.1" y="8.2" width="2.6" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-28.8" y="-12.8" width="2.4" height="1.9" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-28.8" y="10.9" width="2.4" height="1.9" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-26.8" y="-15.8" width="52.8" height="31.6" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="19.4" y="-15.2" width="6.2" height="30.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <line x1="22.4" y1="-14.0" x2="22.4" y2="14.0" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="20.9" cy="-11.4" r="1.4" fill="#999999" stroke="#555555" stroke-width="1.0"/>
        <circle cx="20.9" cy="11.4" r="1.4" fill="#999999" stroke="#555555" stroke-width="1.0"/>
        <rect x="-12.3" y="-13.6" width="22.9" height="27.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
        <rect x="5.7" y="-11.4" width="6.6" height="6.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="10.8" y="-9.9" width="1.1" height="3.5" fill="#464a50"/>
        <line x1="8.6" y1="-11.2" x2="8.6" y2="-5.0" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="11.9" y="5.3" width="4.8" height="5.3" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="14.3" y1="5.5" x2="14.3" y2="10.4" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-25.5" y="-14.1" width="12.8" height="28.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <line x1="-25.1" y1="5.3" x2="-13.2" y2="5.3" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-23.3" y="-7.5" width="9.2" height="12.3" rx="1.0" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <line x1="-21.4" y1="-6.8" x2="-21.4" y2="4.1" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-19.6" y1="-6.8" x2="-19.6" y2="4.1" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-17.8" y1="-6.8" x2="-17.8" y2="4.1" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-16.0" y1="-6.8" x2="-16.0" y2="4.1" stroke="#383b40" stroke-width="0.9"/>
        <rect x="-25.1" y="-13.2" width="4.8" height="4.8" rx="0.8" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-22.7" y1="-12.8" x2="-22.7" y2="-8.8" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-24.7" y1="-10.8" x2="-20.7" y2="-10.8" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="-19.4" cy="9.2" r="2.3" fill="#848484" stroke="#383b40" stroke-width="1.3"/>
        <circle cx="-19.4" cy="9.2" r="1.1" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="0" cy="0" r="11.7" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="rotate(0)">
          <rect x="15.0" y="1.8" width="22.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.2" y="1.0" width="6.6" height="4.6" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="34.5" y="1.5" width="2.4" height="3.7" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.5"/>
          <rect x="9.2" y="-3.7" width="13.6" height="1.9" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -7.5,-7.5 L -19.4,-4.8 L -19.4,4.8 L -7.5,7.5 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.0"/>
          <line x1="-13.6" y1="-6.0" x2="-13.6" y2="6.0" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-16.5" cy="0" r="1.4" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="0" cy="0" r="11.0" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.3"/>
          <circle cx="0" cy="0" r="9.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-2.2" cy="0" r="5.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-2.2" cy="0" r="3.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="-5.3" y1="0" x2="0.9" y2="0" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="4.0" cy="-4.6" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="4.0" cy="4.6" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="8.8" y="-5.5" width="3.3" height="11.9" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="10.6" y="-4.0" width="2.4" height="2.3" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="9.9" y="-0.6" width="1.3" height="1.8" fill="#464a50"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'vickers');
}
