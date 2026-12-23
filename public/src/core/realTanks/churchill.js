import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Diep.io-stylized British Churchill Mk VII ("Bulldog") heavy infantry tank:
 *  - Hull (hullAngle): long wrap-around tracks jutting far ahead of the recessed vertical front
 *    glacis as twin armored track horns, bulging external mid-rear side air-intake louver boxes,
 *    circular turret-ring sponson bulge overhanging the inner tracks, port-front bow hull auto
 *    machine gun, starboard driver visor, split engine deck, and twin stowed rear shovels
 *  - Turret (turretAngle): cast rounded-corner tapered hexagonal heavy turret with flat welded
 *    roof, rectangular rear stowage bustle box, oblique port-rear smoke mortar tube, large circular
 *    split-hatch commander cupola, angled starboard two-door loader hatch, stout centered main
 *    cannon with flared counterweight muzzle collar, and heat-glowing port coaxial machine gun
 */
export function drawChurchillChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.38);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.38);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.churchill;

  // =========================================================================
  // 1. CHURCHILL VII LONG WRAP-AROUND HORN TRACKS, SIDE LOUVERS & HULL
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.42 * r;
  const trackFrontX = 1.28 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.88 * r;
  const trackInnerY = 0.50 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.06);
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

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Iconic bulging mid-rear external side air-intake louver housings flanking both tracks
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const boxY = side < 0 ? -1.01 * r : 0.86 * r;
    roundRectPath(ctx, -0.82 * r, boxY, 0.58 * r, 0.15 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();

    // Inner intake louver bar with fine slats
    const louvY = side < 0 ? -0.97 * r : 0.90 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    roundRectPath(ctx, -0.75 * r, louvY, 0.44 * r, 0.07 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 4; s++) {
      const lx = -0.75 * r + (0.44 * r * s) / 5;
      ctx.moveTo(lx, louvY + 0.01 * r);
      ctx.lineTo(lx, louvY + 0.06 * r);
    }
    ctx.lineWidth = Math.max(0.7, r * 0.02);
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Sectional armored top track mudguards covering the mid tracks & curved front horn shrouds
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  for (const side of [-1, 1]) {
    const fY = side < 0 ? -0.86 * r : 0.52 * r;
    // Main continuous segmented mudguard deck along each track sponson
    roundRectPath(ctx, -1.20 * r, fY, 2.22 * r, 0.34 * r, r * 0.04);
    fillMidPlate();
    ctx.stroke();

    // Transverse rib seams across the Churchill mudguard covers
    ctx.beginPath();
    for (const sx of [-0.94, -0.58, -0.22, 0.24, 0.60, 0.88]) {
      ctx.moveTo(sx * r, fY + 0.02 * r);
      ctx.lineTo(sx * r, fY + 0.32 * r);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.55);
    ctx.stroke();

    // Rounded heavy armored nose shrouds capping the twin protruding front track horns
    ctx.lineWidth = barrelStrokeW * 0.80;
    roundRectPath(ctx, 1.00 * r, fY, 0.27 * r, 0.34 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();

    // Subtle inner horn edge hinge seam & blackout headlamp
    ctx.beginPath();
    ctx.moveTo(1.06 * r, fY + 0.03 * r);
    ctx.lineTo(1.06 * r, fY + 0.31 * r);
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.55);
    ctx.stroke();

    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    ctx.beginPath();
    ctx.arc(1.15 * r, side * 0.69 * r, 0.048 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.80;
  }

  // Twin rear exhaust outlets / stern tow brackets tucked inside the rear track horns
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.39 * r, side * 0.36 * r - 0.05 * r, 0.12 * r, 0.10 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // Deeply recessed lower sloped nose plate visible between the protruding front track horns
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.84 * r, -0.50 * r, 0.20 * r, 1.00 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();

  // Center front tow shackle lug on the lower recessed glacis
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.96 * r, -0.065 * r, 0.11 * r, 0.13 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // --- Front-Left Bow Hull Ball-Mount Auto MG (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.90 * r, -0.25 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.04 * r - bowRecoilShift, -0.045 * r, 0.28 * r, 0.090 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.125 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main long narrow Churchill central armored hull body nestled between the broad tracks
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.32 * r, -0.52 * r, 2.22 * r, 1.04 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  // Heavy recessed vertical front glacis armor plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.70 * r, -0.50 * r, 0.19 * r, 1.00 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Starboard (right, +Y) driver's raised armored visor slit & hull hatch
  roundRectPath(ctx, 0.44 * r, 0.07 * r, 0.24 * r, 0.36 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.56 * r, 0.08 * r);
  ctx.lineTo(0.56 * r, 0.42 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.88 * r, 0.14 * r);
  ctx.lineTo(0.88 * r, 0.34 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.3, barrelStrokeW * 0.92);
  ctx.stroke();

  // Port (left, -Y) hull machine gunner's hatch behind the bow ball-mount Besa
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, 0.44 * r, -0.43 * r, 0.24 * r, 0.34 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.56 * r, -0.42 * r);
  ctx.lineTo(0.56 * r, -0.10 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin small forward hull periscope hoods flanking the front brow
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.65;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.73 * r, side * 0.36 * r - 0.04 * r, 0.08 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // Mid-rear split armored engine bay deck directly behind the turret bustle
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -0.90 * r, -0.46 * r, 0.44 * r, 0.92 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();
  // Central engine bay spine & dual side-by-side inspection doors
  ctx.beginPath();
  ctx.moveTo(-0.90 * r, 0);
  ctx.lineTo(-0.46 * r, 0);
  ctx.moveTo(-0.68 * r, -0.46 * r);
  ctx.lineTo(-0.68 * r, 0.46 * r);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.64);
  ctx.stroke();

  // Twin engine-deck fuel filler caps
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.79 * r, side * 0.24 * r, 0.044 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rear transmission service deck with twin parallel stowed pioneer shovels
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.24 * r, -0.46 * r, 0.32 * r, 0.92 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const sy of [-0.14, 0.14]) {
    roundRectPath(ctx, -1.20 * r, sy * r - 0.03 * r, 0.24 * r, 0.06 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // Narrow transverse rear cooling exhaust louver strip along the stern transom
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -1.31 * r, -0.44 * r, 0.06 * r, 0.88 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 6; s++) {
    const sy = -0.44 * r + (0.88 * r * s) / 7;
    ctx.moveTo(-1.30 * r, sy);
    ctx.lineTo(-1.26 * r, sy);
  }
  ctx.lineWidth = Math.max(0.7, r * 0.02);
  ctx.stroke();

  // Signature wide circular Churchill turret-ring sponson bulge overhanging the inner tracks
  ctx.beginPath();
  ctx.arc(0, 0, 0.62 * r, 0, Math.PI * 2);
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.92;
  ctx.stroke();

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
  // 2. CAST ROUNDED-CORNER CHURCHILL VII TURRET, BUSTLE, CANNON & COAX MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Centered Heavy Main Cannon (unscaled tip 1.90r -> 1.634r world) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.42 * r - recoilShift;

  // Main barrel tube
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.070 * r, 1.30 * r, 0.140 * r);
  ctx.fill();
  ctx.stroke();

  // Flared British counterweight muzzle collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 1.33 * r, -0.070 * r);
  ctx.lineTo(gunBaseX + 1.48 * r, -0.104 * r);
  ctx.lineTo(gunBaseX + 1.48 * r, 0.104 * r);
  ctx.lineTo(gunBaseX + 1.33 * r, 0.070 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy recessed internal mantlet collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX - 0.02 * r, -0.120 * r, 0.22 * r, 0.240 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial Besa MG (port / left side -Y, unscaled tip 0.90r -> 0.774r world) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.42 * r - coaxRecoil;
  const coaxY = -0.135 * r;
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
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.48 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rectangular Rear Stowage Bustle Box bolted squarely to the turret back ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  roundRectPath(ctx, -0.76 * r, -0.21 * r, 0.29 * r, 0.42 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.62 * r, -0.20 * r);
  ctx.lineTo(-0.62 * r, 0.20 * r);
  ctx.moveTo(-0.75 * r, -0.11 * r);
  ctx.lineTo(-0.48 * r, -0.11 * r);
  ctx.moveTo(-0.75 * r, 0.11 * r);
  ctx.lineTo(-0.48 * r, 0.11 * r);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
  ctx.stroke();

  // --- Oblique port-rear smoke mortar / grenade discharger tube on left-rear cheek ---
  ctx.save();
  ctx.translate(-0.37 * r, -0.35 * r);
  ctx.rotate(-0.65);
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.06 * r, -0.055 * r, 0.14 * r, 0.11 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Cast Rounded-Corner Tapered Hexagonal Churchill Mk VII Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.44 * r, -0.28 * r);
  ctx.quadraticCurveTo(0.44 * r, -0.37 * r, 0.34 * r, -0.39 * r);
  ctx.lineTo(0.02 * r, -0.47 * r);
  ctx.quadraticCurveTo(-0.08 * r, -0.49 * r, -0.17 * r, -0.46 * r);
  ctx.lineTo(-0.46 * r, -0.33 * r);
  ctx.quadraticCurveTo(-0.52 * r, -0.29 * r, -0.52 * r, -0.22 * r);
  ctx.lineTo(-0.52 * r, 0.22 * r);
  ctx.quadraticCurveTo(-0.52 * r, 0.29 * r, -0.46 * r, 0.33 * r);
  ctx.lineTo(-0.17 * r, 0.46 * r);
  ctx.quadraticCurveTo(-0.08 * r, 0.49 * r, 0.02 * r, 0.47 * r);
  ctx.lineTo(0.34 * r, 0.39 * r);
  ctx.quadraticCurveTo(0.44 * r, 0.37 * r, 0.44 * r, 0.28 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Heavy cast front brow rim & coaxial port shroud
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, 0.34 * r, -0.32 * r, 0.10 * r, 0.64 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, 0.36 * r, -0.185 * r, 0.10 * r, 0.10 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Gunner telescopic sight port opposite coaxial MG
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  roundRectPath(ctx, 0.37 * r, 0.095 * r, 0.055 * r, 0.08 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  // Welded flat inset roof deck plate matching the Churchill VII turret top
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(0.33 * r, -0.27 * r);
  ctx.lineTo(-0.02 * r, -0.39 * r);
  ctx.lineTo(-0.44 * r, -0.24 * r);
  ctx.lineTo(-0.44 * r, 0.24 * r);
  ctx.lineTo(-0.02 * r, 0.39 * r);
  ctx.lineTo(0.33 * r, 0.27 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Signature Churchill Mk VII Roof Details ---
  // Large circular all-round vision commander's cupola with split hatch (port-rear, -Y)
  const cupX = -0.16 * r;
  const cupY = -0.19 * r;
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

  // Tilted rectangular two-door loader's hatch (starboard-rear, +Y)
  ctx.save();
  ctx.translate(-0.16 * r, 0.19 * r);
  ctx.rotate(-0.28);
  roundRectPath(ctx, -0.13 * r, -0.115 * r, 0.26 * r, 0.23 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -0.112 * r);
  ctx.lineTo(0, 0.112 * r);
  ctx.stroke();
  ctx.restore();

  // Forward raised center ventilator dome
  ctx.beginPath();
  ctx.arc(0.16 * r, 0.0, 0.075 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Twin small forward roof periscope hoods & rear-starboard antenna base
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.20 * r, side * 0.22 * r - 0.036 * r, 0.08 * r, 0.072 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-0.37 * r, 0.26 * r, 0.042 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Churchill Mk VII ("Bulldog")
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildChurchillSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-76 -76 152 152" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-31.2" y="-19.4" width="59.4" height="8.4" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-31.2" y="11.0" width="59.4" height="8.4" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-18.0" y="-22.2" width="12.8" height="3.3" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-16.5" y="-21.3" width="9.7" height="1.5" rx="0.4" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-14.6" y1="-21.2" x2="-14.6" y2="-19.9" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-12.6" y1="-21.2" x2="-12.6" y2="-19.9" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-10.7" y1="-21.2" x2="-10.7" y2="-19.9" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-8.7" y1="-21.2" x2="-8.7" y2="-19.9" stroke="#383b40" stroke-width="0.65"/>
        <rect x="-18.0" y="18.9" width="12.8" height="3.3" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-16.5" y="19.8" width="9.7" height="1.5" rx="0.4" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-14.6" y1="19.9" x2="-14.6" y2="21.2" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-12.6" y1="19.9" x2="-12.6" y2="21.2" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-10.7" y1="19.9" x2="-10.7" y2="21.2" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-8.7" y1="19.9" x2="-8.7" y2="21.2" stroke="#383b40" stroke-width="0.65"/>
        <rect x="-26.4" y="-18.9" width="48.8" height="7.5" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="-20.7" y1="-18.5" x2="-20.7" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-12.8" y1="-18.5" x2="-12.8" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-4.8" y1="-18.5" x2="-4.8" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="5.3" y1="-18.5" x2="5.3" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="13.2" y1="-18.5" x2="13.2" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="19.4" y1="-18.5" x2="19.4" y2="-11.9" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-26.4" y="11.4" width="48.8" height="7.5" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="-20.7" y1="11.9" x2="-20.7" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-12.8" y1="11.9" x2="-12.8" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-4.8" y1="11.9" x2="-4.8" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="5.3" y1="11.9" x2="5.3" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="13.2" y1="11.9" x2="13.2" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="19.4" y1="11.9" x2="19.4" y2="18.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="22.0" y="-18.9" width="5.9" height="7.5" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="23.3" y1="-18.3" x2="23.3" y2="-12.1" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="25.3" cy="-15.2" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="22.0" y="11.4" width="5.9" height="7.5" rx="1.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="23.3" y1="12.1" x2="23.3" y2="18.3" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="25.3" cy="15.2" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-30.6" y="-9.0" width="2.6" height="2.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-30.6" y="6.8" width="2.6" height="2.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="18.5" y="-11.0" width="4.4" height="22.0" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="21.1" y="-1.4" width="2.4" height="2.9" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(19.8, -5.5)">
          <rect x="0.9" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.8" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-29.0" y="-11.4" width="48.8" height="22.8" rx="0.9" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <rect x="15.4" y="-11.0" width="4.2" height="22.0" rx="0.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="9.7" y="1.5" width="5.3" height="7.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="12.3" y1="1.8" x2="12.3" y2="9.2" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="19.4" y1="3.1" x2="19.4" y2="7.5" stroke="#464a50" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="9.7" y="-9.5" width="5.3" height="7.5" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="12.3" y1="-9.2" x2="12.3" y2="-2.2" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="16.1" y="-8.8" width="1.8" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="16.1" y="7.0" width="1.8" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-19.8" y="-10.1" width="9.7" height="20.2" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-19.8" y1="0" x2="-10.1" y2="0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-15.0" y1="-10.1" x2="-15.0" y2="10.1" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="-17.4" cy="-5.3" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="-17.4" cy="5.3" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-27.3" y="-10.1" width="7.0" height="20.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-26.4" y="-3.7" width="5.3" height="1.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-26.4" y="2.4" width="5.3" height="1.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.8" y="-9.7" width="1.3" height="19.4" rx="0.4" fill="#464a50" stroke="#383b40" stroke-width="1.0"/>
        <line x1="-28.6" y1="-6.9" x2="-27.7" y2="-6.9" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-28.6" y1="-4.1" x2="-27.7" y2="-4.1" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-28.6" y1="-1.4" x2="-27.7" y2="-1.4" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-28.6" y1="1.4" x2="-27.7" y2="1.4" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-28.6" y1="4.1" x2="-27.7" y2="4.1" stroke="#383b40" stroke-width="0.65"/>
        <line x1="-28.6" y1="6.9" x2="-27.7" y2="6.9" stroke="#383b40" stroke-width="0.65"/>
        <circle cx="0" cy="0" r="13.6" fill="${fill}" stroke="${stroke}" stroke-width="2.0"/>
        <circle cx="0" cy="0" r="11.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="rotate(0)">
          <rect x="13.2" y="-1.5" width="28.6" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <polygon points="38.5,-1.5 41.8,-2.3 41.8,2.3 38.5,1.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="8.8" y="-2.6" width="4.8" height="5.2" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.2" y="-3.8" width="10.6" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-16.7" y="-4.6" width="6.4" height="9.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="-13.6" y1="-4.4" x2="-13.6" y2="4.4" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-16.5" y1="-2.4" x2="-10.6" y2="-2.4" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-16.5" y1="2.4" x2="-10.6" y2="2.4" stroke="${stroke}" stroke-width="0.8"/>
          <g transform="translate(-8.1, -7.7) rotate(-37)">
            <rect x="-1.3" y="-1.2" width="3.1" height="2.4" rx="0.7" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          </g>
          <path d="M 9.7 -6.2 Q 9.7 -8.1 7.5 -8.6 L 0.4 -10.3 Q -1.8 -10.8 -3.7 -10.1 L -10.1 -7.3 Q -11.4 -6.4 -11.4 -4.8 L -11.4 4.8 Q -11.4 6.4 -10.1 7.3 L -3.7 10.1 Q -1.8 10.8 0.4 10.3 L 7.5 8.6 Q 9.7 8.1 9.7 6.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="7.5" y="-7.0" width="2.2" height="14.0" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <polygon points="7.3,-5.9 -0.4,-8.6 -9.7,-5.3 -9.7,5.3 -0.4,8.6 7.3,5.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="7.9" y="-4.1" width="2.2" height="2.2" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="8.1" y="2.1" width="1.2" height="1.8" rx="0.3" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
          <circle cx="-3.5" cy="-4.2" r="3.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="-3.5" cy="-4.2" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-3.5" y1="-6.8" x2="-3.5" y2="-1.6" stroke="${stroke}" stroke-width="0.9"/>
          <g transform="translate(-3.5, 4.2) rotate(-16)">
            <rect x="-2.9" y="-2.5" width="5.8" height="5.0" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
            <line x1="0" y1="-2.4" x2="0" y2="2.4" stroke="${stroke}" stroke-width="0.9"/>
          </g>
          <circle cx="3.5" cy="0" r="1.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="4.4" y="-5.6" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <rect x="4.4" y="4.0" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="-8.1" cy="5.7" r="0.9" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'churchill');
}
