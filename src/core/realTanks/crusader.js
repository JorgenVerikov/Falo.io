import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Mark VI Crusader III ("Whippet") British cruiser tank top-down in a clean,
 * bold Diep.io-meets-Otherworld geometric style matching the blueprint: long covered-fender
 * cruiser hull, front-left stowage box, front-right circular driver's hood, twin curved rear
 * exhausts, rear transom auxiliary drum, wide angular diamond-faceted riveted turret, boxy
 * rear bustle stowage bin with shovel, roof hatches and antenna bases, narrow vertical gun
 * mantlet, long 6-pdr (57mm) main cannon with muzzle collar, and heat-managed coaxial Besa MG.
 */
export function drawCrusaderChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.3);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.3);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.crusader;

  // =========================================================================
  // 1. LONG CRUISER HULL, COVERED TREADS, ENGINE DECK & EXHAUSTS (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.18 * r;
  const trackFrontX = 1.18 * r;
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

  // Rear transom cylindrical auxiliary stowage drum behind the back plate
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, -1.26 * r, -0.34 * r, 0.22 * r, 0.68 * r, r * 0.075);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.24 * r, -0.22 * r);
  ctx.lineTo(-1.08 * r, -0.22 * r);
  ctx.moveTo(-1.24 * r, 0.22 * r);
  ctx.lineTo(-1.08 * r, 0.22 * r);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.stroke();

  // Long flat British side mudguards / track covers with sloped front & rear lips
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  const fOuterY = 0.82 * r;
  const fInnerY = 0.56 * r;
  const fW = fOuterY - fInnerY;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -fOuterY : fInnerY;
    roundRectPath(ctx, -1.14 * r, fy, 2.26 * r, fW, r * 0.045);
    fillMidPlate();
    ctx.stroke();

    // Front mudguard slope seam & mid-fender stowage strip
    ctx.beginPath();
    ctx.moveTo(0.84 * r, fy + r * 0.01);
    ctx.lineTo(0.84 * r, fy + fW - r * 0.01);
    ctx.moveTo(-0.78 * r, fy + r * 0.01);
    ctx.lineTo(-0.78 * r, fy + fW - r * 0.01);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
    ctx.stroke();

    const stowY = side < 0 ? -0.78 * r : 0.62 * r;
    roundRectPath(ctx, -0.46 * r, stowY, 0.78 * r, 0.16 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    // Stowage strip clasp seams
    ctx.beginPath();
    for (const cx of [-0.20, 0.06]) {
      ctx.moveTo(cx * r, stowY + r * 0.01);
      ctx.lineTo(cx * r, stowY + 0.15 * r);
    }
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();

    // Front mudguard blackout headlamp
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.64;
    ctx.beginPath();
    ctx.arc(0.98 * r, side * 0.69 * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Main long rectangular Crusader III hull body
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.10 * r, -0.58 * r, 2.20 * r, 1.16 * r, r * 0.05);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis plate with front towing shackle brackets
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.80 * r, -0.55 * r, 0.27 * r, 1.10 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.99 * r, side * 0.34 * r - 0.045 * r, 0.13 * r, 0.09 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // Port (left, -Y) front hull rectangular stowage toolbox
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, 0.48 * r, -0.50 * r, 0.28 * r, 0.42 * r, r * 0.035);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.49 * r);
  ctx.lineTo(0.62 * r, -0.09 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
  ctx.stroke();

  // Starboard (right, +Y) front circular driver's hood & visor hatch
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.arc(0.63 * r, 0.29 * r, 0.185 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.63 * r, 0.29 * r, 0.11 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  // Driver hatch hinge seam & forward armored visor slit
  ctx.beginPath();
  ctx.moveTo(0.63 * r, 0.185 * r);
  ctx.lineTo(0.63 * r, 0.395 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.80 * r, 0.21 * r);
  ctx.lineTo(0.80 * r, 0.37 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.2, barrelStrokeW * 0.85);
  ctx.stroke();

  // Flat rear Liberty engine deck panels behind the turret ring
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -1.04 * r, -0.53 * r, 0.62 * r, 1.06 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Central engine inspection hatch & stiffening louvre recess (5 louver slats)
  roundRectPath(ctx, -0.84 * r, -0.23 * r, 0.34 * r, 0.46 * r, r * 0.03);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 5; s++) {
    const lx = -0.84 * r + (0.34 * r * s) / 6;
    ctx.moveTo(lx, -0.20 * r);
    ctx.lineTo(lx, 0.20 * r);
  }
  ctx.lineWidth = Math.max(0.8, r * 0.024);
  ctx.stroke();

  // Flanking rear engine deck access hatches with cross seams & fuel filler caps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.49 * r : 0.27 * r;
    roundRectPath(ctx, -0.82 * r, hy, 0.32 * r, 0.22 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.66 * r, hy + 0.015 * r);
    ctx.lineTo(-0.66 * r, hy + 0.205 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.72;
  }

  // Rear transom plate bevel seam
  roundRectPath(ctx, -1.05 * r, -0.50 * r, 0.17 * r, 1.00 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();

  // Rear deck filler caps & transom tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.96 * r, side * 0.34 * r, 0.044 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.16 * r, side * 0.46 * r - 0.04 * r, 0.10 * r, 0.08 * r, r * 0.022);
    ctx.fill();
    ctx.stroke();
  }

  // Twin curved rear exhaust pipes running from the rear engine deck out to the rear fenders
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.88 * r, side * 0.45 * r);
    ctx.quadraticCurveTo(-0.92 * r, side * 0.66 * r, -1.16 * r, side * 0.66 * r);
    ctx.lineWidth = Math.max(2.6, r * 0.125);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, r * 0.074);
    ctx.strokeStyle = gunDarkFill;
    ctx.stroke();

    // Small rear exhaust tip collar
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.68;
    roundRectPath(ctx, -1.17 * r, side * 0.66 * r - 0.048 * r, 0.12 * r, 0.096 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.06 * r, 0, 0.46 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. WIDE DIAMOND-FACETED CRUSADER III TURRET, 6-PDR & COAX MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long Centered 6-pdr (57mm) Main Cannon (unscaled tip 1.96r -> 1.6464r world) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.36 * r - recoilShift;

  // Long slender 6-pdr tube (exact unscaled muzzle tip at 1.96r -> 1.6464r world)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.056 * r, 1.42 * r, 0.112 * r);
  ctx.fill();
  ctx.stroke();

  // Compact thickened muzzle collar ring shown on Crusader III blueprint
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX + 1.50 * r, -0.072 * r, 0.11 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil sleeve flush against the flat turret front face
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.095 * r, 0.22 * r, 0.19 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial Besa MG (right side / +Y, unscaled tip 0.86r -> 0.7224r world) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.36 * r - coaxRecoil;
  const coaxY = 0.115 * r;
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
  ctx.rect(coaxX, coaxY - 0.034 * r, 0.50 * r, 0.068 * r);
  ctx.fill();
  ctx.stroke();

  // --- Boxy Rear Turret Bustle Stowage Bin (behind flat rear edge) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, -0.60 * r, -0.26 * r, 0.20 * r, 0.52 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  // Bustle bin clasp straps
  ctx.beginPath();
  for (const sy of [-0.14, 0.14]) {
    ctx.moveTo(-0.59 * r, sy * r);
    ctx.lineTo(-0.41 * r, sy * r);
  }
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
  ctx.stroke();

  // Oblique port-rear smoke mortar discharger on left-rear cheek
  ctx.save();
  ctx.translate(-0.28 * r, -0.41 * r);
  ctx.rotate(-0.55);
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -0.055 * r, -0.046 * r, 0.12 * r, 0.092 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Signature Crusader III Turret with Wide Straight Flat Front Face ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.36 * r, -0.37 * r);
  ctx.lineTo(0.0 * r, -0.57 * r);
  ctx.lineTo(-0.42 * r, -0.33 * r);
  ctx.lineTo(-0.42 * r, 0.33 * r);
  ctx.lineTo(0.0 * r, 0.57 * r);
  ctx.lineTo(0.36 * r, 0.37 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Raised flat inner roof deck dividing the wide sloped side cheeks from the flat front lip
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.beginPath();
  ctx.moveTo(0.35 * r, -0.21 * r);
  ctx.lineTo(-0.02 * r, -0.35 * r);
  ctx.lineTo(-0.34 * r, -0.25 * r);
  ctx.lineTo(-0.34 * r, 0.25 * r);
  ctx.lineTo(-0.02 * r, 0.35 * r);
  ctx.lineTo(0.35 * r, 0.21 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Straight flat front roof seam parallel to the turret face
  ctx.beginPath();
  ctx.moveTo(0.24 * r, -0.25 * r);
  ctx.lineTo(0.24 * r, 0.25 * r);
  // Facet ridge diagonals connecting inner roof corners to outer cheek points
  ctx.moveTo(-0.02 * r, -0.35 * r);
  ctx.lineTo(0.0 * r, -0.57 * r);
  ctx.moveTo(-0.02 * r, 0.35 * r);
  ctx.lineTo(0.0 * r, 0.57 * r);
  ctx.moveTo(-0.34 * r, -0.25 * r);
  ctx.lineTo(-0.42 * r, -0.33 * r);
  ctx.moveTo(-0.34 * r, 0.25 * r);
  ctx.lineTo(-0.42 * r, 0.33 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.stroke();

  // Flush full-width flat vertical front face armor strip & compact coaxial housing
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.30 * r, -0.37 * r, 0.08 * r, 0.74 * r, r * 0.018);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.33 * r, 0.068 * r, 0.095 * r, 0.094 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();

  // Gunner telescopic sight port opposite coaxial MG
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  roundRectPath(ctx, 0.32 * r, -0.17 * r, 0.055 * r, 0.08 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  // Rear-bustle shovel / tool bar detail
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.65;
  ctx.beginPath();
  ctx.moveTo(-0.50 * r, -0.21 * r);
  ctx.lineTo(-0.50 * r, 0.21 * r);
  ctx.stroke();

  // Roof hatches: circular commander's hatch (forward-right) & twin left-side roof hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.06 * r, 0.16 * r, 0.115 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.06 * r, 0.05 * r);
  ctx.lineTo(0.06 * r, 0.27 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -0.02 * r, -0.27 * r, 0.14 * r, 0.15 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.05 * r, -0.26 * r);
  ctx.lineTo(0.05 * r, -0.13 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -0.24 * r, -0.22 * r, 0.14 * r, 0.16 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.17 * r, -0.21 * r);
  ctx.lineTo(-0.17 * r, -0.07 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin small round roof antenna bases on rear-side turret shoulders
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.18 * r, side * 0.34 * r, 0.048 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Mark VI Crusader III ("Whippet")
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildCrusaderSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-26.0" y="-18.7" width="51.9" height="6.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.0" y="12.3" width="51.9" height="6.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="-7.5" width="4.8" height="15.0" rx="1.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <line x1="-27.3" y1="-4.8" x2="-23.8" y2="-4.8" stroke="#555555" stroke-width="1.0"/>
        <line x1="-27.3" y1="4.8" x2="-23.8" y2="4.8" stroke="#555555" stroke-width="1.0"/>
        <rect x="-25.1" y="-18.0" width="49.7" height="5.7" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-25.1" y="12.3" width="49.7" height="5.7" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="18.5" y1="-17.8" x2="18.5" y2="-12.5" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-17.2" y1="-17.8" x2="-17.2" y2="-12.5" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="18.5" y1="12.5" x2="18.5" y2="17.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-17.2" y1="12.5" x2="-17.2" y2="17.8" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-10.1" y="-17.2" width="17.2" height="3.5" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-4.4" y1="-17.0" x2="-4.4" y2="-13.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="1.3" y1="-17.0" x2="1.3" y2="-13.9" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-10.1" y="13.6" width="17.2" height="3.5" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-4.4" y1="13.8" x2="-4.4" y2="16.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="1.3" y1="13.8" x2="1.3" y2="16.9" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="21.6" cy="-15.2" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="21.6" cy="15.2" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-24.2" y="-12.8" width="48.4" height="25.5" rx="1.1" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <rect x="17.6" y="-12.1" width="5.9" height="24.2" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.8" y="-8.5" width="2.9" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="21.8" y="6.5" width="2.9" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="10.6" y="-11.0" width="6.2" height="9.2" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="13.6" y1="-10.8" x2="13.6" y2="-2.0" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="13.9" cy="6.4" r="4.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="13.9" cy="6.4" r="2.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="13.9" y1="4.1" x2="13.9" y2="8.7" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="17.6" y1="4.6" x2="17.6" y2="8.1" stroke="#464a50" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="-22.9" y="-11.7" width="13.6" height="23.3" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-18.5" y="-5.1" width="7.5" height="10.1" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-17.2" y1="-4.4" x2="-17.2" y2="4.4" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-16.0" y1="-4.4" x2="-16.0" y2="4.4" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-14.7" y1="-4.4" x2="-14.7" y2="4.4" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-13.5" y1="-4.4" x2="-13.5" y2="4.4" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-12.2" y1="-4.4" x2="-12.2" y2="4.4" stroke="#383b40" stroke-width="0.75"/>
        <rect x="-18.0" y="-10.8" width="7.0" height="4.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-14.5" y1="-10.5" x2="-14.5" y2="-6.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-18.0" y="5.9" width="7.0" height="4.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-14.5" y1="6.2" x2="-14.5" y2="10.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-23.1" y="-11.0" width="3.7" height="22.0" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <circle cx="-21.1" cy="-7.5" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="-21.1" cy="7.5" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-25.5" y="-11.0" width="2.2" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-25.5" y="9.2" width="2.2" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M -19.4,-9.9 Q -20.2,-14.5 -25.5,-14.5" fill="none" stroke="#555555" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M -19.4,-9.9 Q -20.2,-14.5 -25.5,-14.5" fill="none" stroke="#848484" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M -19.4,9.9 Q -20.2,14.5 -25.5,14.5" fill="none" stroke="#555555" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M -19.4,9.9 Q -20.2,14.5 -25.5,14.5" fill="none" stroke="#848484" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="-25.7" y="-15.6" width="2.6" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-25.7" y="13.5" width="2.6" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="1.3" cy="0" r="10.1" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="11.9" y="-1.2" width="31.2" height="2.5" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="40.9" y="-1.6" width="2.4" height="3.2" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="7.9" y="-2.1" width="4.8" height="4.2" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="7.9" y="1.8" width="11.0" height="1.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-13.2" y="-5.7" width="4.4" height="11.4" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <line x1="-13.0" y1="-3.1" x2="-9.0" y2="-3.1" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-13.0" y1="3.1" x2="-9.0" y2="3.1" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-11.0" y1="-4.6" x2="-11.0" y2="4.6" stroke="#555555" stroke-width="1.0"/>
          <g transform="translate(-6.2, -9.0) rotate(-32)">
            <rect x="-1.2" y="-1.0" width="2.6" height="2.0" rx="0.6" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          </g>
          <polygon points="7.9,-8.1 0,-12.5 -9.2,-7.3 -9.2,7.3 0,12.5 7.9,8.1" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="7.7,-4.6 -0.4,-7.7 -7.5,-5.5 -7.5,5.5 -0.4,7.7 7.7,4.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="5.3" y1="-5.5" x2="5.3" y2="5.5" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-0.4" y1="-7.7" x2="0" y2="-12.5" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-0.4" y1="7.7" x2="0" y2="12.5" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-7.5" y1="-5.5" x2="-9.2" y2="-7.3" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-7.5" y1="5.5" x2="-9.2" y2="7.3" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="6.6" y="-8.1" width="1.8" height="16.2" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="7.3" y="1.5" width="2.1" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="7.0" y="-3.7" width="1.2" height="1.8" rx="0.3" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
          <circle cx="1.3" cy="3.5" r="2.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="1.3" y1="1.1" x2="1.3" y2="5.9" stroke="${stroke}" stroke-width="0.8"/>
          <rect x="-0.4" y="-5.9" width="3.1" height="3.3" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="1.1" y1="-5.7" x2="1.1" y2="-2.8" stroke="${stroke}" stroke-width="0.8"/>
          <rect x="-5.3" y="-4.8" width="3.1" height="3.5" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-3.7" y1="-4.6" x2="-3.7" y2="-1.5" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-4.0" cy="-7.5" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="-4.0" cy="7.5" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'crusader');
}
