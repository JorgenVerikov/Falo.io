import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Volk (T-34-85) medium tank top-down in a clean, bold
 * Diep.io-meets-Otherworld style with sloped hull armor, rounded front and
 * rear mudguards, external cylindrical side fuel drums, spare track rack,
 * sloped bow with driver hatch and front-right bow auto MG, louvered rear
 * engine deck with circular transom cover and twin rear exhaust pipes,
 * elongated teardrop cast turret, long high-velocity main cannon, coaxial MG,
 * raised commander cupola, loader hatch, and twin roof ventilator domes.
 */
export function drawT34Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.28);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.28);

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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.t34;

  // =========================================================================
  // 1. SLOPED T-34 HULL, MUDGUARDS, FUEL DRUMS & REAR ENGINE DECK (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.24 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.90 * r;
  const trackInnerY = 0.58 * r;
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

  // Full-length sloped side track covers with rounded front & square rear mudguard flaps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.87 * r : 0.62 * r;
    const fw = 0.25 * r;
    // Main side fender rail covering upper track run
    roundRectPath(ctx, -1.22 * r, fy, 2.40 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Signature curved front mudguard flap over track nose
    roundRectPath(ctx, 0.96 * r, side < 0 ? -0.88 * r : 0.61 * r, 0.29 * r, 0.27 * r, r * 0.08);
    fillDarkPlate();
    ctx.stroke();

    // Compact rear mudguard flap
    roundRectPath(ctx, -1.25 * r, side < 0 ? -0.88 * r : 0.61 * r, 0.19 * r, 0.27 * r, r * 0.04);
    fillDarkPlate();
    ctx.stroke();
  }

  // --- Front-Right Bow Hull Ball-Mount Auto MG (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.15 * r, 0.34 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.03 * r - bowRecoilShift, -0.044 * r, 0.28 * r, 0.088 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main sloped T-34 armored hull body
  const hullRearX = -1.22 * r;
  const hullFrontX = 1.15 * r;
  const hullHalfW = 0.72 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Sloped upper side cheek bevel lines
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(-1.02 * r, -0.58 * r);
  ctx.lineTo(0.68 * r, -0.58 * r);
  ctx.lineTo(1.13 * r, -0.70 * r);
  ctx.moveTo(-1.02 * r, 0.58 * r);
  ctx.lineTo(0.68 * r, 0.58 * r);
  ctx.lineTo(1.13 * r, 0.70 * r);
  ctx.stroke();

  // Steeply sloped front glacis plate band
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.moveTo(0.66 * r, -0.58 * r);
  ctx.lineTo(1.12 * r, -0.68 * r);
  ctx.lineTo(1.12 * r, 0.68 * r);
  ctx.lineTo(0.66 * r, 0.58 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Driver's front-left rectangular armored hatch (-Y) with visor slit & glacis headlight
  roundRectPath(ctx, 0.62 * r, -0.44 * r, 0.27 * r, 0.30 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.82 * r, -0.37 * r, 0.045 * r, 0.16 * r);
  ctx.beginPath();
  ctx.moveTo(0.75 * r, -0.43 * r);
  ctx.lineTo(0.75 * r, -0.15 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.56);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.95 * r, -0.50 * r, 0.058 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.stroke();

  // Front tow-hook cleats on lower nose
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 1.03 * r, -0.42 * r, 0.09 * r, 0.11 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 1.03 * r, 0.31 * r, 0.09 * r, 0.11 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // External cylindrical side fuel drums (2 on starboard +Y, 1 on port -Y)
  const drawFuelDrum = (dx, dy, dw, dh) => {
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.78;
    roundRectPath(ctx, dx, dy, dw, dh, r * 0.055);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx + dw * 0.25, dy);
    ctx.lineTo(dx + dw * 0.25, dy + dh);
    ctx.moveTo(dx + dw * 0.75, dy);
    ctx.lineTo(dx + dw * 0.75, dy + dh);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.58);
    ctx.stroke();
  };
  drawFuelDrum(-0.96 * r, 0.66 * r, 0.35 * r, 0.19 * r);
  drawFuelDrum(-0.56 * r, 0.66 * r, 0.35 * r, 0.19 * r);
  drawFuelDrum(-0.84 * r, -0.85 * r, 0.38 * r, 0.19 * r);

  // Spare track link stowage strip with cleat notches (+Y) & port tool box (-Y)
  ctx.fillStyle = trackFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.14 * r, 0.69 * r, 0.50 * r, 0.14 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let i = 1; i <= 4; i++) {
    const sx = -0.14 * r + (0.50 * r * i) / 5;
    ctx.moveTo(sx, 0.70 * r);
    ctx.lineTo(sx, 0.82 * r);
  }
  ctx.lineWidth = Math.max(0.7, r * 0.024);
  ctx.stroke();

  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -0.22 * r, -0.83 * r, 0.56 * r, 0.13 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();

  // Rear engine deck frame behind turret
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.02 * r, -0.54 * r, 0.60 * r, 1.08 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Central engine-bay inspection hatch with split seam & slatted side intake louvers
  roundRectPath(ctx, -0.72 * r, -0.23 * r, 0.27 * r, 0.46 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.71 * r, 0);
  ctx.lineTo(-0.46 * r, 0);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.56);
  ctx.stroke();

  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const ly of [-0.44 * r, 0.30 * r]) {
    roundRectPath(ctx, -0.71 * r, ly, 0.25 * r, 0.14 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.63 * r, ly + 0.02 * r);
    ctx.lineTo(-0.63 * r, ly + 0.12 * r);
    ctx.moveTo(-0.54 * r, ly + 0.02 * r);
    ctx.lineTo(-0.54 * r, ly + 0.12 * r);
    ctx.lineWidth = Math.max(0.65, r * 0.022);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.72;
  }

  // Wide multi-slat rear cooling transmission grille
  const tgx = -0.99 * r;
  const tgy = -0.45 * r;
  const tgw = 0.22 * r;
  const tgh = 0.90 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, tgx, tgy, tgw, tgh, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 5; s++) {
    const sy = tgy + (tgh * s) / 6;
    ctx.moveTo(tgx + 0.025 * r, sy);
    ctx.lineTo(tgx + tgw - 0.025 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.026);
  ctx.stroke();

  // Sloped rear transom strip with iconic circular bolted inspection cover & twin exhausts
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.20 * r, -0.54 * r, 0.18 * r, 1.08 * r, r * 0.03);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-1.11 * r, 0, 0.10 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.18 * r, 0);
  ctx.lineTo(-1.04 * r, 0);
  ctx.moveTo(-1.11 * r, -0.07 * r);
  ctx.lineTo(-1.11 * r, 0.07 * r);
  ctx.lineWidth = Math.max(0.65, barrelStrokeW * 0.52);
  ctx.stroke();

  // Twin rear exhaust pipes emerging from the sloped transom (-1.24r, ±0.26r)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.24 * r, -0.31 * r, 0.21 * r, 0.10 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.24 * r, 0.21 * r, 0.21 * r, 0.10 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.06 * r, 0, 0.54 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. TEARDROP CAST T-34 TURRET, LONG CANNON & COAXIAL MG (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long High-Velocity Main Cannon (blueprint 85mm overhang) ---
  const recoilShift = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.60 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.18 * r, -0.068 * r, 1.82 * r, 0.136 * r);
  ctx.fill();
  ctx.stroke();

  // Barrel recoil collar sleeve & subtle muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.11 * r, 0.24 * r, 0.22 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(gunBaseX + 1.88 * r, -0.082 * r, 0.11 * r, 0.164 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial MG (right side / +Y, tip at 0.90r matching config) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.48 * r - coaxRecoil;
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
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.42 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // --- Elongated Teardrop Cast T-34 Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.66 * r, -0.22 * r);
  ctx.quadraticCurveTo(-0.74 * r, 0, -0.66 * r, 0.22 * r);
  ctx.quadraticCurveTo(-0.34 * r, 0.50 * r, 0.06 * r, 0.49 * r);
  ctx.quadraticCurveTo(0.46 * r, 0.45 * r, 0.54 * r, 0.22 * r);
  ctx.quadraticCurveTo(0.59 * r, 0, 0.54 * r, -0.22 * r);
  ctx.quadraticCurveTo(0.46 * r, -0.45 * r, 0.06 * r, -0.49 * r);
  ctx.quadraticCurveTo(-0.34 * r, -0.50 * r, -0.66 * r, -0.22 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner sloped cast turret roof rim inset
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.moveTo(-0.54 * r, -0.16 * r);
  ctx.quadraticCurveTo(-0.60 * r, 0, -0.54 * r, 0.16 * r);
  ctx.quadraticCurveTo(-0.26 * r, 0.39 * r, 0.06 * r, 0.38 * r);
  ctx.quadraticCurveTo(0.36 * r, 0.34 * r, 0.42 * r, 0.17 * r);
  ctx.lineTo(0.42 * r, -0.17 * r);
  ctx.quadraticCurveTo(0.36 * r, -0.34 * r, 0.06 * r, -0.38 * r);
  ctx.quadraticCurveTo(-0.26 * r, -0.39 * r, -0.54 * r, -0.16 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Soviet tank-desant grab rails along cast turret sides
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.64);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.46 * r, side * 0.37 * r);
    ctx.lineTo(-0.08 * r, side * 0.47 * r);
    ctx.stroke();
  }

  // Cast rounded front gun mantlet housing with coax boot & gunner sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.88;
  roundRectPath(ctx, 0.42 * r, -0.22 * r, 0.24 * r, 0.44 * r, r * 0.08);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.54 * r, 0.095 * r, 0.11 * r, 0.095 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.52 * r, -0.15 * r, 0.06 * r, 0.075 * r);

  // Raised circular commander's cupola (port-rear / -Y) with split hatch hinge
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.14 * r, -0.18 * r, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.14 * r, -0.18 * r, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.25 * r, -0.18 * r);
  ctx.lineTo(-0.03 * r, -0.18 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.56);
  ctx.stroke();

  // Circular loader's hatch (starboard-mid / +Y) with split hinge
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.02 * r, 0.17 * r, 0.145 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.14 * r, 0.17 * r);
  ctx.lineTo(0.10 * r, 0.17 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin small round roof ventilator domes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  ctx.beginPath();
  ctx.arc(0.20 * r, -0.12 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.20 * r, 0.12 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Volk (T-34-85)
 * aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildT34Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-27.3" y="-19.8" width="54.6" height="7.0" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="12.8" width="54.6" height="7.0" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.8" y="-19.1" width="52.8" height="5.5" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.1" y="-19.4" width="6.4" height="5.9" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-27.5" y="-19.4" width="4.2" height="5.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.8" y="13.6" width="52.8" height="5.5" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.1" y="13.5" width="6.4" height="5.9" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-27.5" y="13.5" width="4.2" height="5.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <g transform="translate(25.3, 7.5)">
          <rect x="0.8" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-26.8" y="-15.8" width="52.1" height="31.6" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <polygon points="14.5,-12.8 24.6,-15.0 24.6,15.0 14.5,12.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="13.6" y="-9.7" width="5.9" height="6.6" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="18.0" y="-8.1" width="1.0" height="3.5" fill="#464a50"/>
        <line x1="16.5" y1="-9.5" x2="16.5" y2="-3.3" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="20.9" cy="-11.0" r="1.3" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <rect x="22.7" y="-9.2" width="2.0" height="2.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="22.7" y="6.8" width="2.0" height="2.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-21.1" y="14.5" width="7.7" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-19.2" y1="14.5" x2="-19.2" y2="18.7" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-15.3" y1="14.5" x2="-15.3" y2="18.7" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-12.3" y="14.5" width="7.7" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-10.4" y1="14.5" x2="-10.4" y2="18.7" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-6.5" y1="14.5" x2="-6.5" y2="18.7" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-18.5" y="-18.7" width="8.4" height="4.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-16.4" y1="-18.7" x2="-16.4" y2="-14.5" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-12.2" y1="-18.7" x2="-12.2" y2="-14.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-3.1" y="15.2" width="11.0" height="3.1" rx="0.7" fill="#585c63" stroke="#383b40" stroke-width="1.1"/>
        <line x1="-0.9" y1="15.4" x2="-0.9" y2="18.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="1.3" y1="15.4" x2="1.3" y2="18.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="3.5" y1="15.4" x2="3.5" y2="18.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="5.7" y1="15.4" x2="5.7" y2="18.1" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-4.8" y="-18.3" width="12.3" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-22.4" y="-11.9" width="13.2" height="23.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-15.8" y="-5.1" width="5.9" height="10.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-15.6" y1="0" x2="-10.1" y2="0" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-15.6" y="-9.7" width="5.5" height="3.1" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.0"/>
        <rect x="-15.6" y="6.6" width="5.5" height="3.1" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.0"/>
        <rect x="-21.8" y="-9.9" width="4.8" height="19.8" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-21.2" y1="-6.6" x2="-17.6" y2="-6.6" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="-3.3" x2="-17.6" y2="-3.3" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="0" x2="-17.6" y2="0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="3.3" x2="-17.6" y2="3.3" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="6.6" x2="-17.6" y2="6.6" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-26.4" y="-11.9" width="4.0" height="23.8" rx="0.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-24.4" cy="0" r="2.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-26.0" y1="0" x2="-22.8" y2="0" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="-24.4" y1="-1.6" x2="-24.4" y2="1.6" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-27.3" y="-6.8" width="4.6" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-27.3" y="4.6" width="4.6" height="2.2" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <circle cx="1.3" cy="0" r="11.9" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="17.2" y="-1.5" width="40.1" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="13.2" y="-2.4" width="5.3" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="54.6" y="-1.8" width="2.4" height="3.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="10.6" y="2.3" width="9.2" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <path d="M -14.5,-4.8 Q -16.3,0 -14.5,4.8 Q -7.5,11.0 1.3,10.8 Q 10.1,9.9 11.9,4.8 Q 13.0,0 11.9,-4.8 Q 10.1,-9.9 1.3,-10.8 Q -7.5,-11.0 -14.5,-4.8 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M -11.9,-3.5 Q -13.2,0 -11.9,3.5 Q -5.7,8.6 1.3,8.4 Q 7.9,7.5 9.2,3.7 L 9.2,-3.7 Q 7.9,-7.5 1.3,-8.4 Q -5.7,-8.6 -11.9,-3.5 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-10.1" y1="-8.1" x2="-1.8" y2="-10.3" stroke="#555555" stroke-width="1.1"/>
          <line x1="-10.1" y1="8.1" x2="-1.8" y2="10.3" stroke="#555555" stroke-width="1.1"/>
          <rect x="9.2" y="-4.8" width="5.3" height="9.6" rx="1.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="11.9" y="2.1" width="2.4" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="11.4" y="-3.3" width="1.3" height="1.7" fill="#464a50"/>
          <circle cx="-3.1" cy="-4.0" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-3.1" cy="-4.0" r="2.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-5.5" y1="-4.0" x2="-0.7" y2="-4.0" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="-0.4" cy="3.7" r="3.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-3.1" y1="3.7" x2="2.2" y2="3.7" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="4.4" cy="-2.6" r="1.25" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <circle cx="4.4" cy="2.6" r="1.25" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 't34');
}
