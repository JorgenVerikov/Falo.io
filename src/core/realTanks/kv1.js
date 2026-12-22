import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Bronya (KV-1) heavy breakthrough tank chassis in a Diep.io aesthetic:
 * long slab-sided armored hull over broad covered treads with pairs of rear fender
 * stowage lockers, front-left bow ball-mount auto gun, twin circular rear transmission
 * inspection hatches, angular hexagonal welded turret with rounded gun mantlet,
 * coaxial MG with thermal glow, and a rear-turret ball-mount defensive auto MG.
 */
export function drawKv1Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = opts.mainRecoil || 0;
  const secondaryRecoilPx = opts.secondaryRecoil || 0;
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = opts.rearRecoil || 0;
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle)
    ? opts.bowTurretAngle
    : (hullAngle || 0);
  const bowRecoilPx = opts.bowRecoil || 0;
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.6, r * 0.072));
  const barrelStrokeW = Math.max(1.5, strokeWidth * 0.85);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = isGradFill
    ? (Array.isArray(fillColor.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1')
    : (typeof fillColor === 'string' ? fillColor : '#00b2e1');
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.32);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.32);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.kv1;

  // =========================================================================
  // 1. SLAB-SIDED KV-1 HULL, COVERED TREADS, STOWAGE LOCKERS & ENGINE DECK
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.28 * r;
  const trackFrontX = 1.28 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
  const trackInnerY = 0.58 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.025);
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

  // Full-length heavy track covers with front structural ribs & twin rear stowage boxes
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.61 * r;
    const fw = 0.31 * r;
    // Main flat-top steel fender deck
    roundRectPath(ctx, -1.24 * r, fy, 2.48 * r, fw, r * 0.04);
    fillMidPlate();
    ctx.stroke();

    // Front sloped mudguard crease strip
    roundRectPath(ctx, 1.08 * r, fy, 0.16 * r, fw, r * 0.03);
    fillDarkPlate();
    ctx.stroke();

    // Two transverse reinforcing fender support ribs on the front half
    ctx.beginPath();
    ctx.moveTo(0.76 * r, fy + r * 0.02);
    ctx.lineTo(0.76 * r, fy + fw - r * 0.02);
    ctx.moveTo(0.28 * r, fy + r * 0.02);
    ctx.lineTo(0.28 * r, fy + fw - r * 0.02);
    ctx.lineWidth = Math.max(1.1, barrelStrokeW * 0.72);
    ctx.stroke();

    // Pair of large hinged rectangular stowage boxes with strap lines along the rear half of each fender
    ctx.lineWidth = barrelStrokeW * 0.78;
    const boxY = side < 0 ? -0.91 * r : 0.63 * r;
    const boxH = 0.28 * r;
    roundRectPath(ctx, -0.64 * r, boxY, 0.48 * r, boxH, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, -1.16 * r, boxY, 0.48 * r, boxH, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    for (const sx of [-0.92, -0.40]) {
      ctx.moveTo(sx * r, boxY + r * 0.02);
      ctx.lineTo(sx * r, boxY + boxH - r * 0.02);
    }
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Front & rear heavy tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.14 * r, side * 0.44 * r - 0.048 * r, 0.12 * r, 0.096 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.30 * r, side * 0.44 * r - 0.044 * r, 0.11 * r, 0.088 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // --- Front-Left Bow Hull Ball-Mount Auto Gun (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.18 * r, -0.32 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.14, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.048 * r, 0.30 * r, 0.096 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.12 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main long slab-sided KV-1 hull box
  const hullRearX = -1.24 * r;
  const hullFrontX = 1.18 * r;
  const hullHalfW = 0.64 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.045);
  ctx.fill();
  ctx.stroke();

  // Front glacis plate and stepped nose overhang strip
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.86 * r, -0.61 * r, 0.30 * r, 1.22 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.84 * r, -0.61 * r, 0.11 * r, 1.22 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();

  // Center-right armored driver's visor block with vision slit & front-right fender headlight
  roundRectPath(ctx, 0.76 * r, 0.04 * r, 0.14 * r, 0.14 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.85 * r, 0.065 * r, 0.035 * r, 0.09 * r);
  ctx.beginPath();
  ctx.arc(0.98 * r, 0.34 * r, 0.065 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.fill();
  ctx.stroke();

  // Front-left circular hull access hatch behind bow MG with split seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.68 * r, -0.34 * r, 0.135 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.57 * r, -0.34 * r);
  ctx.lineTo(0.79 * r, -0.34 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Rear engine deck & transmission compartment behind the turret
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.20 * r, -0.58 * r, 0.72 * r, 1.16 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  // Mid-deck square radiator/cooling panel directly behind turret bustle (5 slats)
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.78 * r, -0.32 * r, 0.30 * r, 0.64 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 5; s++) {
    const sy = -0.32 * r + (0.64 * r * s) / 6;
    ctx.moveTo(-0.75 * r, sy);
    ctx.lineTo(-0.51 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.024);
  ctx.stroke();

  // Flanking cylindrical exhaust mufflers tucked along engine deck edges
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.82 * r, -0.57 * r, 0.32 * r, 0.13 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.82 * r, 0.44 * r, 0.32 * r, 0.13 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();

  // Rear transmission deck plate with iconic twin large circular inspection hatches & cross-ribs
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.18 * r, -0.56 * r, 0.36 * r, 1.12 * r, r * 0.025);
  fillMidPlate();
  ctx.stroke();

  for (const hy of [-0.28 * r, 0.28 * r]) {
    ctx.beginPath();
    ctx.arc(-1.01 * r, hy, 0.145 * r, 0, Math.PI * 2);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-1.01 * r, hy, 0.095 * r, 0, Math.PI * 2);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1.09 * r, hy);
    ctx.lineTo(-0.93 * r, hy);
    ctx.moveTo(-1.01 * r, hy - 0.08 * r);
    ctx.lineTo(-1.01 * r, hy + 0.08 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.8;
  }

  // Dark turret ring seat (slightly forward of hull center)
  const turretCenterX = 0.08 * r;
  ctx.beginPath();
  ctx.arc(turretCenterX, 0, 0.50 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING KV-1 ANGULAR WELDED TURRET, ROUNDED MANTLET & REAR AUTO MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.32, Math.max(0, mainRecoilPx));
  const coaxKick = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));

  // Main heavy cannon barrel (tip at 1.84r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.76 * r - mainKick, -0.072 * r, 1.08 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Heavy recoil sleeve collar & subtle muzzle band
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.60 * r - mainKick * 0.55, -0.115 * r, 0.34 * r, 0.23 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, 1.75 * r - mainKick, -0.086 * r, 0.095 * r, 0.172 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Coaxial MG barrel (y = -0.20r) with thermal heat glow
  const heatRatio = coaxOverheated ? 1.0 : Math.max(0, (coaxHeat - 25) / 75);
  let coaxBarrelFill = gunFill;
  if (heatRatio > 0.02) {
    const rCh = Math.round(153 + (242 - 153) * heatRatio);
    const gCh = Math.round(153 + (92 - 153) * heatRatio);
    const bCh = Math.round(153 + (42 - 153) * heatRatio);
    coaxBarrelFill = `rgb(${rCh}, ${gCh}, ${bCh})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.rect(0.46 * r - coaxKick, -0.235 * r, 0.42 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // Rear-turret ball-mount defensive auto MG (anchored at turret rear bustle (-0.78r, 0))
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.14, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.78 * r, 0);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.045 * r, 0.30 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Iconic angular hexagonal/trapezoidal KV-1 welded turret outer hull
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.34 * r);
  ctx.lineTo(0.24 * r, -0.52 * r);
  ctx.lineTo(-0.08 * r, -0.52 * r);
  ctx.lineTo(-0.74 * r, -0.39 * r);
  ctx.lineTo(-0.74 * r, 0.39 * r);
  ctx.lineTo(-0.08 * r, 0.52 * r);
  ctx.lineTo(0.24 * r, 0.52 * r);
  ctx.lineTo(0.62 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner turret roof bevel plate showing thick angled side armor walls
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.moveTo(0.54 * r, -0.27 * r);
  ctx.lineTo(0.20 * r, -0.41 * r);
  ctx.lineTo(-0.10 * r, -0.41 * r);
  ctx.lineTo(-0.65 * r, -0.31 * r);
  ctx.lineTo(-0.65 * r, 0.31 * r);
  ctx.lineTo(-0.10 * r, 0.41 * r);
  ctx.lineTo(0.20 * r, 0.41 * r);
  ctx.lineTo(0.54 * r, 0.27 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Soviet side turret grab rails along welded cheeks
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.64);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.58 * r, side * 0.38 * r);
    ctx.lineTo(-0.14 * r, side * 0.48 * r);
    ctx.stroke();
  }

  // Heavy rounded cylindrical KV-1 gun mantlet shield with coax boot & sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.56 * r, -0.31 * r, 0.20 * r, 0.62 * r, r * 0.08);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.64 * r, -0.14 * r, 0.16 * r, 0.28 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.66 * r, -0.25 * r, 0.11 * r, 0.095 * r, r * 0.022);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.64 * r, 0.175 * r, 0.06 * r, 0.075 * r);

  // Large central-rear circular commander/loader roof hatch with split hinge
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.22 * r, 0, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.22 * r, 0, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.33 * r, 0);
  ctx.lineTo(-0.11 * r, 0);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.56);
  ctx.stroke();

  // Forward smaller round periscope hatch ring
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(0.26 * r, 0, 0.105 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.26 * r, 0, 0.062 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Flanking forward periscope domes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(0.24 * r, -0.24 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.24 * r, 0.24 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four corner roof periscope/lifting pads
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const [px, py] of [[-0.02, -0.29], [-0.02, 0.29], [-0.48, -0.22], [-0.48, 0.22]]) {
    roundRectPath(ctx, (px - 0.055) * r, (py - 0.045) * r, 0.11 * r, 0.09 * r, r * 0.02);
    fillDarkPlate();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Bronya (KV-1)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildKv1Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.2" y="-20.7" width="56.4" height="7.9" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.2" y="12.8" width="56.4" height="7.9" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="-20.2" width="54.6" height="6.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="23.8" y="-20.2" width="3.5" height="6.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="16.7" y1="-20.0" x2="16.7" y2="-13.6" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="6.2" y1="-20.0" x2="6.2" y2="-13.6" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-14.1" y="-20.0" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-8.8" y1="-19.8" x2="-8.8" y2="-14.0" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-25.5" y="-20.0" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-20.2" y1="-19.8" x2="-20.2" y2="-14.0" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-27.3" y="13.4" width="54.6" height="6.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="23.8" y="13.4" width="3.5" height="6.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="16.7" y1="13.6" x2="16.7" y2="20.0" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="6.2" y1="13.6" x2="6.2" y2="20.0" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-14.1" y="13.8" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-8.8" y1="14.0" x2="-8.8" y2="19.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-25.5" y="13.8" width="10.6" height="6.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-20.2" y1="14.0" x2="-20.2" y2="19.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="25.1" y="-10.7" width="2.6" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="25.1" y="8.6" width="2.6" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.6" y="-10.6" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.6" y="8.7" width="2.4" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(25.9, -7.0)">
          <rect x="0.9" y="-1.1" width="6.6" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-27.3" y="-14.1" width="53.2" height="28.2" rx="1.1" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.9" y="-13.4" width="6.6" height="26.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="18.5" y="-13.4" width="2.4" height="26.8" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="16.7" y="0.9" width="3.1" height="3.1" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="18.7" y="1.4" width="0.8" height="2.0" fill="#464a50"/>
        <circle cx="21.6" cy="7.5" r="1.4" fill="#999999" stroke="#555555" stroke-width="1.0"/>
        <circle cx="15.0" cy="-7.5" r="3.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="12.5" y1="-7.5" x2="17.4" y2="-7.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-26.4" y="-12.8" width="15.8" height="25.6" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-17.2" y="-7.0" width="6.6" height="14.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-16.5" y1="-4.6" x2="-11.2" y2="-4.6" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-16.5" y1="-2.3" x2="-11.2" y2="-2.3" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-16.5" y1="0" x2="-11.2" y2="0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-16.5" y1="2.3" x2="-11.2" y2="2.3" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-16.5" y1="4.6" x2="-11.2" y2="4.6" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-18.0" y="-12.5" width="7.0" height="2.9" rx="0.9" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-18.0" y="9.6" width="7.0" height="2.9" rx="0.9" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-26.0" y="-12.3" width="7.9" height="24.6" rx="0.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="-22.2" cy="-6.2" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-22.2" cy="-6.2" r="2.1" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-24.0" y1="-6.2" x2="-20.4" y2="-6.2" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="-22.2" y1="-8.0" x2="-22.2" y2="-4.4" stroke="${stroke}" stroke-width="0.7"/>
        <circle cx="-22.2" cy="6.2" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-22.2" cy="6.2" r="2.1" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-24.0" y1="6.2" x2="-20.4" y2="6.2" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="-22.2" y1="4.4" x2="-22.2" y2="8.0" stroke="${stroke}" stroke-width="0.7"/>
        <circle cx="1.8" cy="0" r="11.0" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="rotate(0)">
          <rect x="16.7" y="-1.6" width="23.8" height="3.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="13.2" y="-2.5" width="7.5" height="5.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="38.5" y="-1.9" width="2.1" height="3.8" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="10.1" y="-5.2" width="9.2" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-17.2, 0) rotate(180)">
            <rect x="0.9" y="-1.0" width="6.6" height="2.0" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <polygon points="13.6,-7.5 5.3,-11.4 -1.8,-11.4 -16.3,-8.6 -16.3,8.6 -1.8,11.4 5.3,11.4 13.6,7.5" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="11.9,-5.9 4.4,-9.0 -2.2,-9.0 -14.3,-6.8 -14.3,6.8 -2.2,9.0 4.4,9.0 11.9,5.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-12.8" y1="-8.4" x2="-3.1" y2="-10.6" stroke="#555555" stroke-width="1.1"/>
          <line x1="-12.8" y1="8.4" x2="-3.1" y2="10.6" stroke="#555555" stroke-width="1.1"/>
          <rect x="12.3" y="-6.8" width="4.4" height="13.6" rx="1.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
          <rect x="14.1" y="-3.1" width="3.5" height="6.2" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="14.5" y="-5.5" width="2.4" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="14.1" y="3.8" width="1.3" height="1.7" fill="#464a50"/>
          <circle cx="-4.8" cy="0" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-4.8" cy="0" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-7.3" y1="0" x2="-2.4" y2="0" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="5.7" cy="0" r="2.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="5.7" cy="0" r="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="5.3" cy="-5.3" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="5.3" cy="5.3" r="1.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="-1.6" y="-7.4" width="2.4" height="2.0" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
          <rect x="-1.6" y="5.4" width="2.4" height="2.0" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
          <rect x="-11.8" y="-5.8" width="2.4" height="2.0" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
          <rect x="-11.8" y="3.8" width="2.4" height="2.0" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'kv1');
}
