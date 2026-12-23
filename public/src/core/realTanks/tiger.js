import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Tiger I top-down in a clean, bold Diep.io geometric style with
 * independent tracked hull and rotating horseshoe turret.
 */
export function drawRealTankChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const bowCannonRecoilPx = (opts.bowCannonRecoil || 0) * (r / 25);
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const bowCannonWorldAngle = Number.isFinite(opts.bowCannonAngle) ? opts.bowCannonAngle : (hullAngle || 0);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.082));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  // Classic Diep.io barrel & hardware palette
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.15);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.15);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.tiger;

  // =========================================================================
  // 1. ARMORED HULL & TRACKS (rotated by hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.14 * r;
  const hullFrontX = 1.02 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.82 * r;
  const trackRearX = -1.24 * r;
  const trackFrontX = 1.22 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.99 * r;
  const trackInnerY = 0.62 * r;
  const trackW = trackOuterY - trackInnerY;

  // --- Exposed Wide Tiger Tracks with Clean Animated Treads ---
  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.06);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // --- Twin Rear Exhaust Pipes & Muffler Shrouds ---
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const ey = side * 0.34 * r;
    roundRectPath(ctx, hullRearX - 0.16 * r, ey - 0.068 * r, 0.22 * r, 0.136 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, hullRearX - 0.07 * r, ey - 0.105 * r, 0.12 * r, 0.21 * r, r * 0.04);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // --- Full-Length Armored Side Track Covers / Fenders (Eisenwolf / Tiger I) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  const fenderOuterY = 0.94 * r;
  const fenderRearX = -1.16 * r;
  const fenderFrontX = 1.15 * r;
  const fenderW = fenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -fenderOuterY : (hullHalfW - 0.04 * r);
    // Main flat fender slab covering the track deck
    roundRectPath(ctx, fenderRearX, fy, fenderFrontX - fenderRearX, fenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Angled front mudguard flap crease
    const fTipY = side < 0 ? -fenderOuterY : fenderOuterY;
    const fInY = side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r);
    ctx.beginPath();
    ctx.moveTo(0.94 * r, fy + (side < 0 ? r * 0.01 : fenderW - r * 0.01));
    ctx.lineTo(1.13 * r, fy + (side < 0 ? r * 0.01 : fenderW - r * 0.01));
    ctx.lineTo(1.13 * r, fInY);
    ctx.lineTo(0.94 * r, fInY);
    ctx.closePath();
    fillDarkPlate();
    ctx.stroke();

    // Crisp side skirt panel division seams
    ctx.beginPath();
    for (const sx of [-0.90, -0.60, -0.28, 0.04, 0.36, 0.68]) {
      ctx.moveTo(sx * r, fTipY);
      ctx.lineTo(sx * r, fInY);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
    ctx.stroke();

    // Rear fender mudguard flap & corner stowage bracket
    ctx.lineWidth = barrelStrokeW * 0.80;
    roundRectPath(ctx, -1.15 * r, fy + (side < 0 ? r * 0.01 : 0), 0.16 * r, fenderW - r * 0.01, r * 0.035);
    fillDarkPlate();
    ctx.stroke();

    // Side fender tow-cable / pioneer tool rail
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    roundRectPath(ctx, -0.52 * r, side < 0 ? -0.92 * r : 0.84 * r, 0.88 * r, 0.08 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();

    // Rear corner Feifel dust-filter canister tucked beside the exhaust
    roundRectPath(ctx, -1.16 * r, side < 0 ? -0.78 * r : 0.62 * r, 0.11 * r, 0.16 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // --- Bow Hull Auto Cannon (front-right glacis, pivots on hullAngle) ---
  const bowMgX = hullFrontX - 0.01 * r;
  const bowMgY = 0.27 * r;
  const bowRelAngle = Math.atan2(
    Math.sin(bowCannonWorldAngle - (hullAngle || 0)),
    Math.cos(bowCannonWorldAngle - (hullAngle || 0))
  );
  const bowRecoilShift = Math.min(r * 0.11, Math.max(0, bowCannonRecoilPx));

  ctx.save();
  ctx.translate(bowMgX, bowMgY);
  ctx.rotate(bowRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -0.02 * r - bowRecoilShift, -0.055 * r, 0.33 * r, 0.11 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Boxy Eisenwolf Armored Hull ---
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.07);
  ctx.fill();
  ctx.stroke();

  // --- Front Glacis Plate Band, Spare Track Strip, Headlights, Visor Slit & Crew Hatches ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.72 * r, -hullHalfW + r * 0.035, 0.27 * r, hullHalfW * 2 - r * 0.07, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Lower front spare-track link rack bolted across nose apron
  ctx.fillStyle = trackFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.88 * r, -0.58 * r, 0.11 * r, 1.16 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let sy = -0.44; sy <= 0.45; sy += 0.18) {
    ctx.moveTo(0.885 * r, sy * r);
    ctx.lineTo(0.985 * r, sy * r);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.024);
  ctx.stroke();

  // Twin front hull tow shackles & corner Bosch headlights
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.98 * r, side * 0.56 * r - 0.04 * r, 0.09 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0.79 * r, side * 0.68 * r, 0.056 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Driver's armored visor slit ahead of the port hatch
  ctx.beginPath();
  ctx.moveTo(0.79 * r, -0.47 * r);
  ctx.lineTo(0.79 * r, -0.25 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.5, barrelStrokeW * 0.96);
  ctx.stroke();

  // Port driver's hatch & starboard radio operator's hatch with split hinge seams
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.49 * r : 0.25 * r;
    roundRectPath(ctx, 0.44 * r, hy, 0.25 * r, 0.24 * r, r * 0.06);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.565 * r, hy + 0.02 * r);
    ctx.lineTo(0.565 * r, hy + 0.22 * r);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Forward hull periscope mounts flanking the glacis deck
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const py of [-0.36, -0.10, 0.10, 0.36]) {
    ctx.beginPath();
    ctx.arc(0.735 * r, py * r, 0.04 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Upper hull fighting-compartment armor collar seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.62;
  roundRectPath(ctx, -0.50 * r, -0.74 * r, 0.88 * r, 1.48 * r, r * 0.04);
  ctx.stroke();

  // --- Rear Engine Deck Plate ---
  ctx.lineWidth = barrelStrokeW * 0.86;
  roundRectPath(ctx, hullRearX + 0.06 * r, -0.71 * r, 0.56 * r, 1.42 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // --- Twin Rear Engine Radiator Vents with Denser Louver Slats ---
  const ventX = hullRearX + 0.12 * r;
  const ventW = 0.42 * r;
  const ventH = 0.30 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const vy = side < 0 ? -0.64 * r : 0.34 * r;
    roundRectPath(ctx, ventX, vy, ventW, ventH, r * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 3; i++) {
      const ly = vy + (ventH * i) / 4;
      ctx.moveTo(ventX + r * 0.03, ly);
      ctx.lineTo(ventX + ventW - r * 0.03, ly);
    }
    ctx.lineWidth = Math.max(0.8, r * 0.024);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // --- Twin Circular Cooling Fan Grilles with Cross-Guard Ribs ---
  for (const side of [-1, 1]) {
    const fx = hullRearX + 0.33 * r;
    const fy = side * 0.155 * r;
    ctx.beginPath();
    ctx.arc(fx, fy, 0.125 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(fx - 0.105 * r, fy);
    ctx.lineTo(fx + 0.105 * r, fy);
    ctx.moveTo(fx, fy - 0.105 * r);
    ctx.lineTo(fx, fy + 0.105 * r);
    ctx.lineWidth = Math.max(0.75, r * 0.022);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.72;
    ctx.beginPath();
    ctx.arc(fx, fy, 0.048 * r, 0, Math.PI * 2);
    ctx.fillStyle = trackCleat;
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Central rear deck service seam & stern tow ring
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.beginPath();
  ctx.moveTo(hullRearX + 0.16 * r, -0.32 * r);
  ctx.lineTo(hullRearX + 0.16 * r, 0.32 * r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hullRearX + 0.09 * r, 0, 0.056 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // --- Clean Circular Bow Ball-Mount Cap (drawn over front glacis seam) ---
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(bowMgX, bowMgY, 0.105 * r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- Subtle Dark Turret Ring Collar ---
  ctx.beginPath();
  ctx.arc(0, 0, 0.65 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING TIGER TURRET & 8.8 CM GUN (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- 8.8 cm Main Cannon (classic Diep.io gray gun + Tiger muzzle brake) ---
  const recoilShift = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.50 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube (slight taper)
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 0.36 * r, -0.084 * r);
  ctx.lineTo(gunBaseX + 1.82 * r, -0.074 * r);
  ctx.lineTo(gunBaseX + 1.82 * r, 0.074 * r);
  ctx.lineTo(gunBaseX + 0.36 * r, 0.084 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve & stepped forward flange
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.125 * r, 0.42 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(gunBaseX + 0.38 * r, -0.10 * r, 0.08 * r, 0.20 * r);
  ctx.strokeRect(gunBaseX + 0.38 * r, -0.10 * r, 0.08 * r, 0.20 * r);

  // Iconic blocky double-baffle Tiger muzzle brake
  const mbX = gunBaseX + 1.76 * r;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.125 * r, 0.30 * r, 0.25 * r, r * 0.045);
  ctx.fill();
  ctx.stroke();

  // Crisp muzzle brake center baffle band
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.125 * r, -0.095 * r, 0.055 * r, 0.19 * r);

  // --- Coaxial MG-34 Barrel (heat-tinted under sustained fire) ---
  const coaxRecoil = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.52 * r - coaxRecoil;
  const coaxY = 0.22 * r;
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
  ctx.rect(coaxX, coaxY - 0.04 * r, 0.42 * r, 0.08 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rear Turret Stowage Bin (solid bold Rommelkiste with three-bay seams) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(-0.52 * r, -0.35 * r);
  ctx.lineTo(-0.80 * r, -0.25 * r);
  ctx.lineTo(-0.80 * r, 0.25 * r);
  ctx.lineTo(-0.52 * r, 0.35 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();

  // Rommelkiste bay divider seams & clasp bar
  ctx.beginPath();
  ctx.moveTo(-0.79 * r, -0.10 * r);
  ctx.lineTo(-0.54 * r, -0.11 * r);
  ctx.moveTo(-0.79 * r, 0.10 * r);
  ctx.lineTo(-0.54 * r, 0.11 * r);
  ctx.moveTo(-0.67 * r, -0.29 * r);
  ctx.lineTo(-0.67 * r, 0.29 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.stroke();

  // Twin front-cheek smoke-discharger brackets (Nebelkerzenwurfgerät)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.65;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(0.35 * r, side * 0.52 * r);
    ctx.rotate(side * 0.42);
    roundRectPath(ctx, -0.09 * r, -0.045 * r, 0.18 * r, 0.09 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- Iconic Horseshoe / U-Shaped Tiger I Turret ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.49 * r, -0.40 * r);
  ctx.lineTo(0.18 * r, -0.565 * r);
  ctx.arc(0, 0, 0.595 * r, -Math.PI * 0.40, Math.PI * 0.40, true);
  ctx.lineTo(0.49 * r, 0.40 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner horseshoe roof weld seam delineating the thick side wall armor
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.64;
  ctx.beginPath();
  ctx.moveTo(0.41 * r, -0.34 * r);
  ctx.lineTo(0.14 * r, -0.475 * r);
  ctx.arc(0, 0, 0.50 * r, -Math.PI * 0.40, Math.PI * 0.40, true);
  ctx.lineTo(0.41 * r, 0.34 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Loader's Round Roof Hatch with Split Seam ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.arc(0.06 * r, 0.27 * r, 0.12 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.06 * r, 0.16 * r);
  ctx.lineTo(0.06 * r, 0.38 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Central roof ventilator dome & roof periscope/lifting lug caps
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.06 * r, -0.02 * r, 0.072 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const [px, py] of [[0.24, -0.26], [0.24, 0.26], [-0.36, 0.10]]) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, 0.042 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- Bold Solid Front Gun Mantlet with Coaxial Boot & Bolt Line ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.92;
  roundRectPath(ctx, 0.46 * r, -0.43 * r, 0.16 * r, 0.86 * r, r * 0.055);
  fillMidPlate();
  ctx.stroke();

  // Coaxial MG armored boot on starboard front mantlet
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.47 * r, 0.165 * r, 0.17 * r, 0.11 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Twin armored gunner sight apertures on port front mantlet
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.51 * r, -0.26 * r, 0.055 * r, 0.07 * r);
  ctx.fillRect(0.51 * r, -0.15 * r, 0.055 * r, 0.07 * r);

  // --- Commander's Cupola Auto Turret (classic Diep.io Auto-Turret look) ---
  const cupX = -0.20 * r;
  const cupY = -0.27 * r;
  const cupMountR = 0.145 * r;
  const cupolaRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (turretAngle || 0)),
    Math.cos(cupolaWorldAngle - (turretAngle || 0))
  );
  const cupolaRecoilShift = Math.min(r * 0.11, Math.max(0, cupolaRecoilPx));

  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupolaRelAngle);

  // Auto-turret barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.rect(0.02 * r - cupolaRecoilShift, -0.055 * r, 0.29 * r, 0.11 * r);
  ctx.fill();
  ctx.stroke();

  // Diep-style round auto-turret cap
  ctx.beginPath();
  ctx.arc(0, 0, cupMountR, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.95;
  ctx.stroke();

  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Tiger I for Shop/UI cards.
 */
export function buildRealTankSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.05 } : { turretLighten: 0.05 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-34" y="-10.5" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-34" y="7.1" width="6" height="3.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        <rect x="-32" y="-26" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
        <rect x="-32" y="16" width="64" height="10" rx="2" fill="#585c63" stroke="#383b40" stroke-width="2.4"/>
        <rect x="-30" y="-24.6" width="59.8" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="24.2" y="-24.6" width="5.2" height="4.2" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-29.8" y="-24.4" width="4.2" height="4.2" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-22.4" y1="-24.4" x2="-22.4" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="-13.6" y1="-24.4" x2="-13.6" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="-4.8" y1="-24.4" x2="-4.8" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="4.0" y1="-24.4" x2="4.0" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="12.8" y1="-24.4" x2="12.8" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="20.4" y1="-24.4" x2="20.4" y2="-20.2" stroke="${stroke}" stroke-width="0.95"/>
        <rect x="-13.2" y="-23.6" width="22.0" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-30.0" y="-20.2" width="2.8" height="4.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-30" y="19.8" width="59.8" height="4.8" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="24.2" y="20.4" width="5.2" height="4.2" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-29.8" y="20.2" width="4.2" height="4.2" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-22.4" y1="20.2" x2="-22.4" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="-13.6" y1="20.2" x2="-13.6" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="-4.8" y1="20.2" x2="-4.8" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="4.0" y1="20.2" x2="4.0" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="12.8" y1="20.2" x2="12.8" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <line x1="20.4" y1="20.2" x2="20.4" y2="24.4" stroke="${stroke}" stroke-width="0.95"/>
        <rect x="-13.2" y="21.4" width="22.0" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-30.0" y="16.0" width="2.8" height="4.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="25" y="5.2" width="9" height="3.6" rx="1" fill="#999999" stroke="#555555" stroke-width="1.8"/>
        <rect x="-30" y="-21" width="56" height="42" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>
        <rect x="18" y="-20" width="7" height="40" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="22.4" y="-15.0" width="2.8" height="30.0" rx="0.6" fill="#585c63" stroke="#383b40" stroke-width="1.1"/>
        <rect x="25.2" y="-15.4" width="2.3" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="25.2" y="13.3" width="2.3" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="20.3" cy="-17.5" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="20.3" cy="17.5" r="1.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <line x1="20.4" y1="-12.1" x2="20.4" y2="-6.4" stroke="#464a50" stroke-width="1.6"/>
        <rect x="11" y="-12.5" width="6" height="5.8" rx="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="14" y1="-12.1" x2="14" y2="-7.1" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="11" y="6.7" width="6" height="5.8" rx="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="14" y1="7.1" x2="14" y2="12.1" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-12.8" y="-19.0" width="22.8" height="38.0" rx="1.0" fill="none" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-28.5" y="-18" width="14.5" height="36" rx="1.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-26.5" y="-16" width="10.5" height="7.5" rx="1.2" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-25.8" y1="-13.5" x2="-16.7" y2="-13.5" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-25.8" y1="-11.0" x2="-16.7" y2="-11.0" stroke="#383b40" stroke-width="0.9"/>
        <rect x="-26.5" y="8.5" width="10.5" height="7.5" rx="1.2" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-25.8" y1="11.0" x2="-16.7" y2="11.0" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-25.8" y1="13.5" x2="-16.7" y2="13.5" stroke="#383b40" stroke-width="0.9"/>
        <circle cx="-21" cy="-3.9" r="3.1" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-23.6" y1="-3.9" x2="-18.4" y2="-3.9" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21" y1="-6.5" x2="-21" y2="-1.3" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="-21" cy="3.9" r="3.1" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-23.6" y1="3.9" x2="-18.4" y2="3.9" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21" y1="1.3" x2="-21" y2="6.5" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="-27.2" cy="0" r="1.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M 25.5,4.2 A 2.8 2.8 0 0 1 25.5,9.8 Z" fill="#999999" stroke="#555555" stroke-width="1.6"/>
        <circle cx="0" cy="0" r="16.5" fill="#464a50" stroke="#383b40" stroke-width="1.8"/>
        <g transform="rotate(0)">
          <rect x="22" y="-2.2" width="38" height="4.4" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="13" y="-3.4" width="12" height="6.8" fill="#848484" stroke="#555555" stroke-width="2"/>
          <rect x="58" y="-3.5" width="8.5" height="7" rx="1.4" fill="#999999" stroke="#555555" stroke-width="2"/>
          <rect x="61.2" y="-2.6" width="1.4" height="5.2" fill="#555555"/>
          <rect x="13" y="4.5" width="11" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.5"/>
          <path d="M -13,-9 L -21,-6.5 L -21,6.5 L -13,9 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.2"/>
          <line x1="-17.2" y1="-7.6" x2="-17.2" y2="7.6" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-20.6" y1="-2.6" x2="-13.6" y2="-2.8" stroke="${stroke}" stroke-width="0.95"/>
          <line x1="-20.6" y1="2.6" x2="-13.6" y2="2.8" stroke="${stroke}" stroke-width="0.95"/>
          <rect x="6.5" y="-14.4" width="4.8" height="2.4" rx="0.6" transform="rotate(24 8.9 -13.2)" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="6.5" y="12.0" width="4.8" height="2.4" rx="0.6" transform="rotate(-24 8.9 13.2)" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <path d="M 13,-10 L 5,-14.5 A 15.5 15.5 0 1 0 5,14.5 L 13,10 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.6"/>
          <path d="M 10.6,-8.6 L 3.8,-12.2 A 13.0 13.0 0 1 0 3.8,12.2 L 10.6,8.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="1.5" cy="7.0" r="3.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="1.5" y1="4.2" x2="1.5" y2="9.8" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="1.5" cy="-0.5" r="1.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="12" y="-11" width="4.4" height="22" rx="1.5" fill="${hullMid}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="12.3" y="4.2" width="4.4" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="13.4" y="-6.6" width="1.5" height="1.9" fill="#464a50"/>
          <rect x="13.4" y="-3.8" width="1.5" height="1.9" fill="#464a50"/>
          <rect x="-5" y="-8.4" width="8.5" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.6"/>
          <circle cx="-5.2" cy="-6.8" r="4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'tiger');
}
