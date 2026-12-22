import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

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
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.pz38t;

  // 1. COMPACT LUCHS HULL, TRANSVERSE MUFFLER & BOW AUTO CANNON (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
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

    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.045);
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

  // Full-length side track covers / fenders (Luchs / Panzer 38(t))
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  const p38FenderOuterY = 0.84 * r;
  const p38FenderRearX = -1.13 * r;
  const p38FenderFrontX = 1.10 * r;
  const p38FenderW = p38FenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -p38FenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, p38FenderRearX, fy, p38FenderFrontX - p38FenderRearX, p38FenderW, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Compact front/rear mudguard lips & fender bracing ribs
    ctx.beginPath();
    for (const sx of [-0.84, -0.44, 0.44, 0.86]) {
      ctx.moveTo(sx * r, fy + r * 0.01);
      ctx.lineTo(sx * r, fy + p38FenderW - r * 0.01);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
    ctx.stroke();

    ctx.lineWidth = barrelStrokeW * 0.72;
    roundRectPath(ctx, -0.34 * r, side < 0 ? -0.815 * r : 0.685 * r, 0.66 * r, 0.125 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();

    // Small rear corner stowage bracket / reflector
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.60;
    roundRectPath(ctx, -1.11 * r, side < 0 ? -0.82 * r : 0.70 * r, 0.11 * r, 0.12 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // --- Forward-Left Bow Hull Ball-Mount Auto Cannon (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.06 * r, -0.26 * r);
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

  // Front tow shackles & corner blackout lamp
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.60;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.02 * r, side * 0.44 * r - 0.036 * r, 0.08 * r, 0.072 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0.84 * r, 0.54 * r, 0.048 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Driver's armored visor slit on starboard glacis (+Y)
  ctx.beginPath();
  ctx.moveTo(0.83 * r, 0.21 * r);
  ctx.lineTo(0.83 * r, 0.44 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.4, barrelStrokeW * 0.90);
  ctx.stroke();

  // Front-right driver's armored hatch (+Y) & front-left radio operator's hatch (-Y)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.52 * r : 0.18 * r;
    roundRectPath(ctx, 0.48 * r, hy, 0.20 * r, 0.34 * r, r * 0.05);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.58 * r, hy + 0.02 * r);
    ctx.lineTo(0.58 * r, hy + 0.32 * r);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.52);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.80;
  }

  // Forward hull periscope caps
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.58;
  for (const py of [-0.04, 0.14]) {
    ctx.beginPath();
    ctx.arc(0.76 * r, py * r, 0.036 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Upper hull fighting-compartment weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.60;
  roundRectPath(ctx, -0.44 * r, -0.58 * r, 0.86 * r, 1.16 * r, r * 0.04);
  ctx.stroke();

  // Rear sloped engine deck
  ctx.lineWidth = barrelStrokeW * 0.82;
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
  for (let s = 1; s <= 3; s++) {
    const sy = gy + (0.26 * r * s) / 4;
    ctx.moveTo(gx + 0.03 * r, sy);
    ctx.lineTo(gx + 0.17 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.023);
  ctx.stroke();

  // Matching starboard rear intake louver slit & stern filler cap
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.99 * r, 0.24 * r, 0.18 * r, 0.26 * r, r * 0.03);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.96 * r, 0.37 * r);
  ctx.lineTo(-0.84 * r, 0.37 * r);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-0.92 * r, 0, 0.052 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.02 * r, 0, 0.50 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING LUCHS TURRET & CANNON (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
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

  // Base recoil collar sleeve & subtle muzzle band
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.105 * r, 0.22 * r, 0.21 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(gunBaseX + 1.29 * r, -0.078 * r, 0.07 * r, 0.156 * r);
  ctx.strokeRect(gunBaseX + 1.29 * r, -0.078 * r, 0.07 * r, 0.156 * r);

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

  // Inner roof weld seam following the tapered Luchs turret contour
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.60;
  ctx.beginPath();
  ctx.moveTo(-0.41 * r, -0.19 * r);
  ctx.lineTo(-0.07 * r, -0.35 * r);
  ctx.arc(0.05 * r, 0, 0.355 * r, -Math.PI * 0.55, Math.PI * 0.55, false);
  ctx.lineTo(-0.07 * r, 0.35 * r);
  ctx.lineTo(-0.41 * r, 0.19 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Rear bustle stowage seam & antenna base mount
  ctx.beginPath();
  ctx.moveTo(-0.34 * r, -0.22 * r);
  ctx.lineTo(-0.34 * r, 0.22 * r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.40 * r, 0.18 * r, 0.042 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // Subtle flat front gun-shield mantlet band with coaxial boot
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.34 * r, -0.29 * r, 0.16 * r, 0.58 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.65;
  roundRectPath(ctx, 0.36 * r, 0.11 * r, 0.14 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Prominent circular rear-left commander's cupola with hinge bar & split seam
  const cupX = -0.16 * r;
  const cupY = -0.11 * r;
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
  ctx.moveTo(cupX, cupY - 0.125 * r);
  ctx.lineTo(cupX, cupY + 0.125 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.52);
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, cupX - 0.16 * r, cupY - 0.03 * r, 0.06 * r, 0.06 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  // Small starboard turret ventilator dome & twin forward periscope caps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.08 * r, 0.21 * r, 0.065 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.56;
  for (const [px, py] of [[0.20, -0.20], [0.20, 0.02]]) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, 0.035 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Luchs (Panzer 38(t))
 * for Shop/UI cards, matching the Otherworld orientation.
 */
export function buildPz38tSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-25.5" y="-19.4" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-25.5" y="13.5" width="50.2" height="5.9" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="7.9" width="3.1" height="2.6" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <rect x="-26.6" y="-10.1" width="3.3" height="21.1" rx="1.5" fill="#999999" stroke="#555555" stroke-width="1.5"/>
        <rect x="-24.9" y="-18.5" width="49.1" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-18.5" y1="-18.3" x2="-18.5" y2="-13.9" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-9.7" y1="-18.3" x2="-9.7" y2="-13.9" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="9.7" y1="-18.3" x2="9.7" y2="-13.9" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="18.9" y1="-18.3" x2="18.9" y2="-13.9" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-7.5" y="-17.9" width="14.5" height="2.7" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-24.4" y="-18.0" width="2.4" height="2.6" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-24.9" y="13.7" width="49.1" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-18.5" y1="13.9" x2="-18.5" y2="18.3" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-9.7" y1="13.9" x2="-9.7" y2="18.3" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="9.7" y1="13.9" x2="9.7" y2="18.3" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="18.9" y1="13.9" x2="18.9" y2="18.3" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-7.5" y="15.2" width="14.5" height="2.7" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-24.4" y="15.4" width="2.4" height="2.6" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(23.3, -5.7)">
          <rect x="0.9" y="-1.2" width="6.2" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="2.9" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <rect x="-24.2" y="-14.5" width="47.5" height="29.0" rx="1.6" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.8" y="-13.9" width="6.8" height="27.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="22.4" y="-10.4" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="22.4" y="8.8" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="18.5" cy="11.9" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <line x1="18.3" y1="4.6" x2="18.3" y2="9.7" stroke="#464a50" stroke-width="1.3"/>
        <rect x="10.6" y="-11.5" width="4.4" height="7.5" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="12.8" y1="-11.1" x2="12.8" y2="-4.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="10.6" y="4.0" width="4.4" height="7.5" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="12.8" y1="4.4" x2="12.8" y2="11.1" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-9.7" y="-12.8" width="18.9" height="25.6" rx="0.9" fill="none" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-22.9" y="-12.8" width="12.3" height="25.6" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-17.2" y="-6.8" width="5.7" height="13.6" rx="0.8" fill="${hullLight}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="-17.2" y1="0" x2="-11.5" y2="0" stroke="${stroke}" stroke-width="0.85"/>
        <rect x="-22.0" y="-11.0" width="4.4" height="5.7" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-21.4" y1="-9.1" x2="-18.2" y2="-9.1" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-21.4" y1="-7.2" x2="-18.2" y2="-7.2" stroke="#383b40" stroke-width="0.75"/>
        <rect x="-21.8" y="5.3" width="4.0" height="5.7" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-21.2" y1="8.2" x2="-18.4" y2="8.2" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="-20.2" cy="0" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <circle cx="0.4" cy="0" r="11.0" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="rotate(0)">
          <rect x="13.2" y="-1.5" width="26.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="37.6" y="-1.8" width="1.6" height="3.6" fill="#848484" stroke="#555555" stroke-width="0.95"/>
          <rect x="9.2" y="-2.3" width="4.8" height="4.6" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.4" y="2.6" width="10.1" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -10.6,-5.5 L -1.8,-9.7 A 9.7,9.7 0 0 1 -1.8,9.7 L -10.6,5.5 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M -9.0,-4.2 L -1.5,-7.7 A 7.8,7.8 0 0 1 -1.5,7.7 L -9.0,4.2 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-7.5" y1="-4.8" x2="-7.5" y2="4.8" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-8.8" cy="4.0" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <rect x="7.5" y="-6.4" width="3.5" height="12.8" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="7.9" y="2.4" width="3.1" height="2.0" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="-3.5" cy="-2.4" r="4.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-3.5" cy="-2.4" r="3.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="-3.5" y1="-5.2" x2="-3.5" y2="0.4" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="1.8" cy="4.6" r="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.95"/>
          <rect x="-7.0" y="-3.1" width="1.4" height="1.4" rx="0.3" fill="#848484" stroke="${stroke}" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'pz38t');
}
