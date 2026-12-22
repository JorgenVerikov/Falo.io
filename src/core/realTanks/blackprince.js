import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Diep.io-stylized British A43 Black Prince ("Galahad") super-heavy infantry tank:
 *  - Hull (hullAngle): widened heavy slab hull sitting cleanly between broad continuous ribbed
 *    wrap-around track horns projecting far past the recessed vertical front glacis, port-front
 *    bow ball-mount auto gun beside starboard driver visor, twin forward crew hatches, flanked
 *    rear engine-deck stowage boxes, full-width transverse stern radiator louver grille, and
 *    rear corner fender stowage cans
 *  - Turret (turretAngle): broad angular polygonal heavy turret with a wide sculpted dark
 *    mantlet shroud across the front face, square rear bustle box, starboard-rear circular
 *    split-hatch commander cupola, port-rear angled two-door loader hatch, external cheek
 *    stowage rolls, extended high-velocity main cannon with bulbous double-baffle muzzle brake,
 *    and heat-glowing port coaxial machine gun
 */
export function drawBlackPrinceChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.44);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.44);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.blackprince;

  // =========================================================================
  // 1. WIDENED BLACK PRINCE HULL, FULL-LENGTH HORN TRACKS & STERN GRILLE
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.40 * r;
  const trackFrontX = 1.34 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.92 * r;
  const trackInnerY = 0.52 * r;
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

  // Full-length wide ribbed armored fenders + curved heavy front horn covers + rear corner cans
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  for (const side of [-1, 1]) {
    const fY = side < 0 ? -0.90 * r : 0.54 * r;
    // Wide continuous sectional track mudguard deck running stern-to-horn
    roundRectPath(ctx, -1.32 * r, fY, 2.38 * r, 0.36 * r, r * 0.04);
    fillMidPlate();
    ctx.stroke();

    // Ribbed fender cross-seams
    ctx.beginPath();
    for (const sx of [-1.02, -0.72, -0.42, -0.10, 0.22, 0.54, 0.84]) {
      ctx.moveTo(sx * r, fY + 0.02 * r);
      ctx.lineTo(sx * r, fY + 0.34 * r);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.52);
    ctx.stroke();

    // Heavy curved armored front track-horn shroud extending past recessed hull front
    ctx.lineWidth = barrelStrokeW * 0.80;
    roundRectPath(ctx, 1.04 * r, fY, 0.29 * r, 0.36 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();
    // Front horn hinge seam
    ctx.beginPath();
    ctx.moveTo(1.10 * r, fY + 0.03 * r);
    ctx.lineTo(1.10 * r, fY + 0.33 * r);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.54);
    ctx.stroke();

    // Front track-horn blackout headlamp & rear fender corner jerrycan / stowage rack
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.66;
    ctx.beginPath();
    ctx.arc(1.18 * r, side * 0.72 * r, 0.048 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.42 * r, side < 0 ? -0.86 * r : 0.70 * r, 0.12 * r, 0.16 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.80;
  }

  // Twin rear stern exhaust stubs & cylindrical stern drum
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.40 * r, side * 0.34 * r - 0.045 * r, 0.11 * r, 0.09 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }
  roundRectPath(ctx, -1.42 * r, -0.34 * r, 0.09 * r, 0.22 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Deeply recessed sloped lower nose apron between the broad front track horns
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.82 * r, -0.54 * r, 0.19 * r, 1.08 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();

  // Center front tow shackle lug on the lower recessed nose apron
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.93 * r, -0.065 * r, 0.11 * r, 0.13 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // --- Front-Left Bow Hull Ball-Mount Auto Gun (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.88 * r, -0.28 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.04 * r - bowRecoilShift, -0.046 * r, 0.28 * r, 0.092 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.128 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main widened Black Prince central slab hull body
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.34 * r, -0.56 * r, 2.22 * r, 1.12 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  // Heavy recessed vertical front glacis armor plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.72 * r, -0.54 * r, 0.16 * r, 1.08 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Starboard (right, +Y) driver's heavy armored visor slit & hull hatch
  roundRectPath(ctx, 0.44 * r, 0.07 * r, 0.24 * r, 0.39 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.56 * r, 0.08 * r);
  ctx.lineTo(0.56 * r, 0.45 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.87 * r, 0.14 * r);
  ctx.lineTo(0.87 * r, 0.36 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.4, barrelStrokeW * 0.94);
  ctx.stroke();

  // Port (left, -Y) bow hull gunner's hatch directly behind bow ball-mount gun
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, 0.44 * r, -0.46 * r, 0.24 * r, 0.39 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.56 * r, -0.45 * r);
  ctx.lineTo(0.56 * r, -0.08 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin small circular forward periscope mounts flanking the front hatches
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const py of [-0.36, -0.10, 0.10, 0.36]) {
    ctx.beginPath();
    ctx.arc(0.75 * r, py * r, 0.042 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rear engine bay deck with elongated flanking stowage/intake lockers on both sides
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.14 * r, -0.50 * r, 0.68 * r, 1.00 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Elongated port & starboard engine-deck stowage boxes with clasp straps
  for (const side of [-1, 1]) {
    const by = side < 0 ? -0.49 * r : 0.33 * r;
    roundRectPath(ctx, -0.92 * r, by, 0.44 * r, 0.16 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.70 * r, by + 0.01 * r);
    ctx.lineTo(-0.70 * r, by + 0.15 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.78;
  }

  // Rear center tow-shackle ring & service deck cross/spine seams
  ctx.beginPath();
  ctx.moveTo(-0.92 * r, -0.48 * r);
  ctx.lineTo(-0.92 * r, 0.48 * r);
  ctx.moveTo(-0.92 * r, 0);
  ctx.lineTo(-0.46 * r, 0);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-1.03 * r, 0, 0.068 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // Iconic full-width transverse stern radiator louver grille
  const gx = -1.32 * r;
  const gy = -0.50 * r;
  const gw = 0.15 * r;
  const gh = 1.00 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, gx, gy, gw, gh, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 7; s++) {
    const sy = gy + (gh * s) / 8;
    ctx.moveTo(gx + 0.02 * r, sy);
    ctx.lineTo(gx + gw - 0.02 * r, sy);
  }
  ctx.lineWidth = Math.max(0.8, r * 0.024);
  ctx.stroke();

  // Dark turret ring seat centered inside the widened Black Prince hull
  ctx.beginPath();
  ctx.arc(0, 0, 0.54 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. BROAD ANGULAR BLACK PRINCE TURRET, MANTLET HOOD & LONG BRAKED CANNON
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Extended High-Velocity Main Cannon (unscaled tip 2.58r -> 2.322r world) ---
  const recoilShift = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.46 * r - recoilShift;

  // Tapered main barrel tube
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 0.16 * r, -0.072 * r);
  ctx.lineTo(gunBaseX + 1.92 * r, -0.056 * r);
  ctx.lineTo(gunBaseX + 1.92 * r, 0.056 * r);
  ctx.lineTo(gunBaseX + 0.16 * r, 0.072 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature bulbous double-baffle British heavy muzzle brake
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 1.88 * r, -0.068 * r);
  ctx.lineTo(gunBaseX + 1.98 * r, -0.105 * r);
  ctx.lineTo(gunBaseX + 2.10 * r, -0.105 * r);
  ctx.lineTo(gunBaseX + 2.13 * r, -0.080 * r);
  ctx.lineTo(gunBaseX + 2.13 * r, 0.080 * r);
  ctx.lineTo(gunBaseX + 2.10 * r, 0.105 * r);
  ctx.lineTo(gunBaseX + 1.98 * r, 0.105 * r);
  ctx.lineTo(gunBaseX + 1.88 * r, 0.068 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 2.02 * r, -0.095 * r);
  ctx.lineTo(gunBaseX + 2.02 * r, 0.095 * r);
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.72);
  ctx.stroke();

  // Heavy tapered recoil collar emerging from the mantlet hood
  ctx.lineWidth = barrelStrokeW;
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX - 0.02 * r, -0.108 * r, 0.22 * r, 0.216 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial Besa MG (port / left side -Y, unscaled tip 0.94r -> 0.846r world) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.44 * r - coaxRecoil;
  const coaxY = -0.18 * r;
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
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.50 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // --- Square Rear Stowage Bustle Box bolted cleanly to the rear turret wall ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, -0.74 * r, -0.22 * r, 0.28 * r, 0.44 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.60 * r, -0.21 * r);
  ctx.lineTo(-0.60 * r, 0.21 * r);
  ctx.moveTo(-0.73 * r, -0.12 * r);
  ctx.lineTo(-0.47 * r, -0.12 * r);
  ctx.moveTo(-0.73 * r, 0.12 * r);
  ctx.lineTo(-0.47 * r, 0.12 * r);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
  ctx.stroke();

  // External rolled stowage tarps with tie-down straps along port side & rear-starboard cheek
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.save();
  ctx.translate(0.08 * r, -0.57 * r);
  ctx.rotate(-0.18);
  roundRectPath(ctx, -0.15 * r, -0.05 * r, 0.30 * r, 0.10 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.07 * r, -0.05 * r);
  ctx.lineTo(-0.07 * r, 0.05 * r);
  ctx.moveTo(0.07 * r, -0.05 * r);
  ctx.lineTo(0.07 * r, 0.05 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.5);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(-0.26 * r, 0.44 * r);
  ctx.rotate(-0.66);
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -0.15 * r, -0.05 * r, 0.30 * r, 0.10 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.07 * r, -0.05 * r);
  ctx.lineTo(-0.07 * r, 0.05 * r);
  ctx.moveTo(0.07 * r, -0.05 * r);
  ctx.lineTo(0.07 * r, 0.05 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.5);
  ctx.stroke();
  ctx.restore();

  // Oblique port-rear smoke mortar discharger on left-rear angled cheek
  ctx.save();
  ctx.translate(-0.34 * r, -0.35 * r);
  ctx.rotate(-0.58);
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -0.055 * r, -0.048 * r, 0.125 * r, 0.096 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Broad Angular Polygonal Black Prince Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.46 * r, -0.37 * r);
  ctx.lineTo(0.02 * r, -0.55 * r);
  ctx.lineTo(-0.46 * r, -0.28 * r);
  ctx.lineTo(-0.46 * r, 0.28 * r);
  ctx.lineTo(0.02 * r, 0.55 * r);
  ctx.lineTo(0.46 * r, 0.37 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Signature wide sculpted dark canvas/armored front mantlet hood across turret brow
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.moveTo(0.49 * r, -0.34 * r);
  ctx.lineTo(0.28 * r, -0.44 * r);
  ctx.lineTo(0.28 * r, 0.44 * r);
  ctx.lineTo(0.49 * r, 0.34 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // Protruding port coaxial mantlet boot & starboard gunner sight port on front hood
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.40 * r, -0.23 * r, 0.16 * r, 0.105 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  roundRectPath(ctx, 0.39 * r, 0.125 * r, 0.06 * r, 0.085 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  // Inner roof weld seam delineating the broad flat turret roof
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(0.25 * r, -0.39 * r);
  ctx.lineTo(0.01 * r, -0.48 * r);
  ctx.lineTo(-0.40 * r, -0.24 * r);
  ctx.lineTo(-0.40 * r, 0.24 * r);
  ctx.lineTo(0.01 * r, 0.48 * r);
  ctx.lineTo(0.25 * r, 0.39 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Signature Black Prince Roof Layout ---
  // Large circular all-round vision commander's cupola (starboard-rear, +Y!)
  const cupX = -0.09 * r;
  const cupY = 0.21 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.175 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.122 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.120 * r);
  ctx.lineTo(cupX, cupY + 0.120 * r);
  ctx.stroke();

  // Angled rectangular two-door loader's hatch (port-rear, -Y!)
  ctx.save();
  ctx.translate(-0.14 * r, -0.18 * r);
  ctx.rotate(0.36);
  roundRectPath(ctx, -0.14 * r, -0.12 * r, 0.28 * r, 0.24 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -0.115 * r);
  ctx.lineTo(0, 0.115 * r);
  ctx.stroke();
  ctx.restore();

  // Forward raised ventilator dome & small roof periscopes
  ctx.beginPath();
  ctx.arc(0.14 * r, -0.02 * r, 0.070 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  for (const [px, py] of [[0.14, 0.26], [0.14, -0.28], [-0.32, 0.0]]) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, 0.045 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the A43 Black Prince ("Galahad")
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildBlackPrinceSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-80 -80 160 160" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-30.8" y="-20.2" width="60.3" height="8.8" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-30.8" y="11.4" width="60.3" height="8.8" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-29.0" y="-19.8" width="52.4" height="7.9" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="-22.4" y1="-19.4" x2="-22.4" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-15.8" y1="-19.4" x2="-15.8" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-9.2" y1="-19.4" x2="-9.2" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-2.2" y1="-19.4" x2="-2.2" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="4.8" y1="-19.4" x2="4.8" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="11.9" y1="-19.4" x2="11.9" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="18.5" y1="-19.4" x2="18.5" y2="-12.3" stroke="${stroke}" stroke-width="0.75"/>
        <rect x="-29.0" y="11.9" width="52.4" height="7.9" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="-22.4" y1="12.3" x2="-22.4" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-15.8" y1="12.3" x2="-15.8" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-9.2" y1="12.3" x2="-9.2" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-2.2" y1="12.3" x2="-2.2" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="4.8" y1="12.3" x2="4.8" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="11.9" y1="12.3" x2="11.9" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="18.5" y1="12.3" x2="18.5" y2="19.4" stroke="${stroke}" stroke-width="0.75"/>
        <rect x="22.9" y="-19.8" width="6.4" height="7.9" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="24.2" y1="-19.1" x2="24.2" y2="-12.5" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="26.0" cy="-15.8" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="22.9" y="11.9" width="6.4" height="7.9" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="24.2" y1="12.5" x2="24.2" y2="19.1" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="26.0" cy="15.8" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-31.2" y="-18.9" width="2.6" height="3.5" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-31.2" y="15.4" width="2.6" height="3.5" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-30.8" y="-8.5" width="2.4" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-30.8" y="6.5" width="2.4" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-31.2" y="-7.5" width="2.0" height="4.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="18.0" y="-11.9" width="4.2" height="23.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="20.5" y="-1.4" width="2.4" height="2.9" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(19.3, -6.2)">
          <rect x="0.9" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.8" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-29.5" y="-12.3" width="48.8" height="24.6" rx="0.9" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <rect x="15.8" y="-11.9" width="3.5" height="23.8" rx="0.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="9.7" y="1.5" width="5.3" height="8.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="12.3" y1="1.8" x2="12.3" y2="9.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="19.1" y1="3.1" x2="19.1" y2="7.9" stroke="#464a50" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="9.7" y="-10.1" width="5.3" height="8.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="12.3" y1="-9.9" x2="12.3" y2="-1.8" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="16.5" cy="-7.9" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.75"/>
        <circle cx="16.5" cy="-2.2" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.75"/>
        <circle cx="16.5" cy="2.2" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.75"/>
        <circle cx="16.5" cy="7.9" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.75"/>
        <rect x="-25.1" y="-11.0" width="15.0" height="22.0" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-20.2" y="-10.8" width="9.7" height="3.5" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-15.4" y1="-10.6" x2="-15.4" y2="-7.5" stroke="${stroke}" stroke-width="0.75"/>
        <rect x="-20.2" y="7.3" width="9.7" height="3.5" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-15.4" y1="7.5" x2="-15.4" y2="10.6" stroke="${stroke}" stroke-width="0.75"/>
        <line x1="-20.2" y1="-10.6" x2="-20.2" y2="10.6" stroke="${stroke}" stroke-width="0.85"/>
        <line x1="-20.2" y1="0" x2="-10.1" y2="0" stroke="${stroke}" stroke-width="0.85"/>
        <circle cx="-22.7" cy="0" r="1.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-29.0" y="-11.0" width="3.3" height="22.0" rx="0.5" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-28.6" y1="-8.2" x2="-26.1" y2="-8.2" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="-5.5" x2="-26.1" y2="-5.5" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="-2.7" x2="-26.1" y2="-2.7" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="0" x2="-26.1" y2="0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="2.7" x2="-26.1" y2="2.7" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="5.5" x2="-26.1" y2="5.5" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-28.6" y1="8.2" x2="-26.1" y2="8.2" stroke="#383b40" stroke-width="0.7"/>
        <circle cx="0" cy="0" r="11.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="rotate(0)">
          <polygon points="13.6,-1.6 52.4,-1.2 52.4,1.2 13.6,1.6" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <polygon points="51.5,-1.5 53.7,-2.3 56.3,-2.3 57.0,-1.8 57.0,1.8 56.3,2.3 53.7,2.3 51.5,1.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <line x1="54.6" y1="-2.1" x2="54.6" y2="2.1" stroke="#555555" stroke-width="1.0"/>
          <rect x="9.7" y="-2.4" width="4.8" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.7"/>
          <rect x="9.7" y="-4.8" width="11.0" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-16.3" y="-4.8" width="6.2" height="9.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="-13.2" y1="-4.6" x2="-13.2" y2="4.6" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-16.1" y1="-2.6" x2="-10.3" y2="-2.6" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-16.1" y1="2.6" x2="-10.3" y2="2.6" stroke="${stroke}" stroke-width="0.8"/>
          <g transform="translate(1.8, -12.5) rotate(-10)">
            <rect x="-3.3" y="-1.1" width="6.6" height="2.2" rx="0.9" fill="#848484" stroke="#555555" stroke-width="0.9"/>
            <line x1="-1.5" y1="-1.1" x2="-1.5" y2="1.1" stroke="#555555" stroke-width="0.7"/>
            <line x1="1.5" y1="-1.1" x2="1.5" y2="1.1" stroke="#555555" stroke-width="0.7"/>
          </g>
          <g transform="translate(-5.7, 9.7) rotate(-38)">
            <rect x="-3.3" y="-1.1" width="6.6" height="2.2" rx="0.9" fill="#848484" stroke="#555555" stroke-width="0.9"/>
            <line x1="-1.5" y1="-1.1" x2="-1.5" y2="1.1" stroke="#555555" stroke-width="0.7"/>
            <line x1="1.5" y1="-1.1" x2="1.5" y2="1.1" stroke="#555555" stroke-width="0.7"/>
          </g>
          <g transform="translate(-7.5, -7.7) rotate(-33)">
            <rect x="-1.2" y="-1.1" width="2.8" height="2.1" rx="0.6" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          </g>
          <polygon points="10.1,-8.1 0.4,-12.1 -10.1,-6.2 -10.1,6.2 0.4,12.1 10.1,8.1" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="10.8,-7.5 6.2,-9.7 6.2,9.7 10.8,7.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="8.8" y="-5.1" width="3.5" height="2.3" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="8.6" y="2.8" width="1.3" height="1.9" rx="0.3" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
          <polygon points="5.5,-8.6 0.2,-10.6 -8.8,-5.3 -8.8,5.3 0.2,10.6 5.5,8.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="-2.0" cy="4.6" r="3.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="-2.0" cy="4.6" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-2.0" y1="2.0" x2="-2.0" y2="7.2" stroke="${stroke}" stroke-width="0.9"/>
          <g transform="translate(-3.1, -4.0) rotate(21)">
            <rect x="-3.1" y="-2.6" width="6.2" height="5.2" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
            <line x1="0" y1="-2.5" x2="0" y2="2.5" stroke="${stroke}" stroke-width="0.9"/>
          </g>
          <circle cx="3.1" cy="-0.4" r="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="3.1" cy="5.7" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="3.1" cy="-6.2" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="-7.0" cy="0" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'blackprince');
}
