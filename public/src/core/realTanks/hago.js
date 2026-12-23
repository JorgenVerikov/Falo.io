import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Itachi (Type 95 Ha-Go) Japanese light tank top-down in a clean, bold
 * Diep.io-meets-Otherworld geometric style: compact riveted hull with signature
 * curved mid-hull turret-ring flares over narrow outer treads, port-front bow
 * ball-mount auto MG casemate, starboard driver's visor hood, large starboard-rear
 * perforated muffler drum, port-rear pioneer tool rack, rear louvered radiator
 * grille, asymmetric tapered turret with circular split-hatch commander cupola,
 * armored rectangular 37mm gun mantlet, and rear-right 135-degree turret ball-mount
 * automatic machine gun.
 */
export function drawHaGoChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const bowTurretAngle = Number.isFinite(opts.bowTurretAngle) ? opts.bowTurretAngle : (hullAngle || 0);
  const bowRecoilPx = (opts.bowRecoil || 0) * (r / 25);
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI * 0.75);
  const rearRecoilPx = (opts.rearRecoil || 0) * (r / 25);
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
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.10), bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.22), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.08), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillLightPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullLightFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.hago;

  // =========================================================================
  // 1. HULL & TRACKS (Oriented by hullAngle, facing +X, -Y port, +Y starboard)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackFront = 1.08 * r;
  const trackRear = -1.10 * r;
  const trackLen = trackFront - trackRear;
  const trackOuterY = 0.86 * r;
  const trackWidth = 0.30 * r;
  const trackInnerY = trackOuterY - trackWidth;
  const cleatSpacing = Math.max(3.0, r * 0.165);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.055);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    for (let cx = trackRear - cleatSpacing + modOff; cx <= trackFront + cleatSpacing; cx += cleatSpacing) {
      ctx.moveTo(cx, yTop + trackWidth * 0.10);
      ctx.lineTo(cx, yTop + trackWidth * 0.90);
    }
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.055);
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = Math.max(1.25, strokeWidth * 0.86);
    ctx.stroke();
  };

  drawSingleTrack(-trackOuterY, trackOffsetL);
  drawSingleTrack(trackInnerY, trackOffsetR);

  // Rear transom crank/vent boss and rear tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(-1.07 * r, 0, 0.095 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.11 * r, side * 0.30 * r - 0.036 * r, 0.09 * r, 0.072 * r, r * 0.018);
    ctx.fill();
    ctx.stroke();
  }

  // Contoured Type 95 Ha-Go side armor profile:
  // Full front mudguard -> front V-notch -> curved mid-hull dome -> open mid-rear track window -> angled rear fender/muffler flare
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(1.25, strokeWidth * 0.80);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.06 * r, side * 0.54 * r);
    ctx.lineTo(1.06 * r, side * 0.86 * r);
    ctx.lineTo(0.76 * r, side * 0.86 * r);
    ctx.lineTo(0.58 * r, side * 0.66 * r);
    ctx.bezierCurveTo(
      0.42 * r, side * 0.84 * r,
      0.12 * r, side * 0.84 * r,
      -0.14 * r, side * 0.58 * r
    );
    ctx.lineTo(-0.56 * r, side * 0.58 * r);
    ctx.lineTo(-0.76 * r, side * 0.86 * r);
    ctx.lineTo(-1.06 * r, side * 0.86 * r);
    ctx.lineTo(-1.06 * r, side * 0.54 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();

    // Subtle inner rivet seam line along the curved turret-ring dome
    ctx.beginPath();
    ctx.moveTo(0.50 * r, side * 0.56 * r);
    ctx.bezierCurveTo(
      0.34 * r, side * 0.72 * r,
      0.08 * r, side * 0.72 * r,
      -0.12 * r, side * 0.56 * r
    );
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = Math.max(0.95, strokeWidth * 0.52);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.25, strokeWidth * 0.80);

    // Front mudguard headlamp
    ctx.fillStyle = gunFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.66;
    ctx.beginPath();
    ctx.arc(0.93 * r, side * 0.70 * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = Math.max(1.25, strokeWidth * 0.80);
  }

  // Main compact riveted Ha-Go armored hull body
  ctx.beginPath();
  ctx.moveTo(-1.04 * r, -0.55 * r);
  ctx.lineTo(0.84 * r, -0.55 * r);
  ctx.lineTo(1.02 * r, -0.34 * r);
  ctx.lineTo(1.02 * r, 0.34 * r);
  ctx.lineTo(0.84 * r, 0.55 * r);
  ctx.lineTo(-1.04 * r, 0.55 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  // Front bow tow hooks
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.99 * r, side * 0.22 * r - 0.036 * r, 0.08 * r, 0.072 * r, r * 0.018);
    ctx.fill();
    ctx.stroke();
  }

  // Sloped front transmission glacis plate with weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.moveTo(0.64 * r, -0.52 * r);
  ctx.lineTo(0.84 * r, -0.52 * r);
  ctx.lineTo(0.99 * r, -0.32 * r);
  ctx.lineTo(0.99 * r, 0.32 * r);
  ctx.lineTo(0.84 * r, 0.52 * r);
  ctx.lineTo(0.64 * r, 0.52 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.88 * r, -0.40 * r);
  ctx.lineTo(0.88 * r, 0.40 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.48);
  ctx.stroke();
  ctx.lineWidth = barrelStrokeW * 0.78;

  // Starboard-front (+Y) driver's armored visor hood, hinge & vision slit
  roundRectPath(ctx, 0.54 * r, 0.08 * r, 0.30 * r, 0.34 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.66 * r, 0.11 * r);
  ctx.lineTo(0.66 * r, 0.39 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.76 * r, 0.14 * r);
  ctx.lineTo(0.76 * r, 0.36 * r);
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Type 97 Auto MG (half tucked inside casemate brow) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.86 * r, -0.25 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.13, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.042 * r, 0.28 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Port-front (-Y) raised bow MG casemate glacis brow
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.58 * r, -0.44 * r, 0.28 * r, 0.36 * r, r * 0.045);
  fillLightPlate();
  ctx.stroke();

  // Rear engine compartment deck panels
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -0.98 * r, -0.48 * r, 0.70 * r, 0.96 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  // Iconic square louvered radiator cooling grille on rear engine deck
  const grX = -0.80 * r;
  const grY = -0.22 * r;
  const grW = 0.34 * r;
  const grH = 0.44 * r;
  roundRectPath(ctx, grX, grY, grW, grH, r * 0.035);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.stroke();

  ctx.strokeStyle = trackCleat;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  for (let i = 1; i <= 5; i++) {
    const ly = grY + (grH * i) / 6;
    ctx.moveTo(grX + 0.04 * r, ly);
    ctx.lineTo(grX + grW - 0.04 * r, ly);
  }
  ctx.stroke();

  // Twin side engine deck filler caps flanking the radiator grille
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.63 * r, side * 0.35 * r, 0.052 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rear deck inspection hatch aft of grille with center seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -0.94 * r, -0.15 * r, 0.10 * r, 0.30 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.92 * r, 0);
  ctx.lineTo(-0.86 * r, 0);
  ctx.stroke();

  // Signature Starboard-Rear (+Y) exhaust collector box, curved manifold pipe, and cylindrical muffler drum
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, -0.52 * r, 0.53 * r, 0.22 * r, 0.10 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Curved exhaust manifold pipe feeding from collector box into muffler
  ctx.beginPath();
  ctx.moveTo(-0.50 * r, 0.58 * r);
  ctx.quadraticCurveTo(-0.56 * r, 0.73 * r, -0.68 * r, 0.73 * r);
  ctx.lineWidth = Math.max(1.8, r * 0.085);
  ctx.strokeStyle = gunStroke;
  ctx.stroke();
  ctx.lineWidth = Math.max(1.1, r * 0.048);
  ctx.strokeStyle = gunFill;
  ctx.stroke();

  // Exhaust tailpipe tip jutting aft
  ctx.lineWidth = Math.max(1.8, r * 0.085);
  ctx.strokeStyle = gunStroke;
  ctx.beginPath();
  ctx.moveTo(-1.04 * r, 0.73 * r);
  ctx.lineTo(-1.14 * r, 0.75 * r);
  ctx.stroke();

  // Large cylindrical muffler drum mounted on the angled starboard-rear flare
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.06 * r, 0.61 * r, 0.44 * r, 0.24 * r, r * 0.09);
  ctx.fill();
  ctx.stroke();
  // Muffler heat-shield band lines
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(-0.94 * r, 0.63 * r);
  ctx.lineTo(-0.94 * r, 0.83 * r);
  ctx.moveTo(-0.74 * r, 0.63 * r);
  ctx.lineTo(-0.74 * r, 0.83 * r);
  ctx.stroke();

  // Port-Rear (-Y) pioneer stowage box & jack mounted on the angled port-rear flare
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, -1.02 * r, -0.81 * r, 0.36 * r, 0.17 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(0.95, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(-0.84 * r, -0.80 * r);
  ctx.lineTo(-0.84 * r, -0.65 * r);
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.05 * r, 0, 0.44 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING ASYMMETRIC HA-GO TURRET, 37MM MANTLET & REAR-RIGHT 135 DEG MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.28, Math.max(0, mainRecoilPx));

  // Main 37mm Type 94/98 cannon barrel (muzzle tip at (15.5 + 23) / 25 = 1.54r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.58 * r - mainKick, -0.056 * r, 0.96 * r, 0.112 * r);
  ctx.fill();
  ctx.stroke();
  // Compact muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 1.44 * r - mainKick, -0.068 * r, 0.10 * r, 0.136 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Armored external rectangular gun mantlet & recoil cylinder housing
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.36 * r - mainKick * 0.45, -0.125 * r, 0.30 * r, 0.25 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();

  // Iconic Rear-Right (+135 deg starboard-rear) Turret Ball-Mount Type 97 Auto MG
  // Anchored at (-0.317r, +0.317r) matching angleOffset: 135, xOffset: 11.2
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.13, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.317 * r, 0.317 * r);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.042 * r, 0.28 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Asymmetric tapered conical Type 95 Ha-Go turret body
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.42 * r, -0.19 * r);
  ctx.lineTo(0.14 * r, -0.39 * r);
  ctx.quadraticCurveTo(-0.34 * r, -0.44 * r, -0.44 * r, -0.14 * r);
  ctx.lineTo(-0.44 * r, 0.16 * r);
  ctx.lineTo(-0.18 * r, 0.42 * r);
  ctx.lineTo(0.14 * r, 0.39 * r);
  ctx.lineTo(0.42 * r, 0.19 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner tapered conical roof weld plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
  ctx.beginPath();
  ctx.moveTo(0.32 * r, -0.14 * r);
  ctx.lineTo(0.10 * r, -0.30 * r);
  ctx.quadraticCurveTo(-0.26 * r, -0.34 * r, -0.35 * r, -0.10 * r);
  ctx.lineTo(-0.35 * r, 0.12 * r);
  ctx.lineTo(-0.14 * r, 0.32 * r);
  ctx.lineTo(0.10 * r, 0.30 * r);
  ctx.lineTo(0.32 * r, 0.14 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Front turret mantlet collar plate with gunner telescopic sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.32 * r, -0.21 * r, 0.12 * r, 0.42 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.36 * r, -0.165 * r, 0.05 * r, 0.065 * r);

  // Prominent circular raised commander's cupola with split hatch
  const cupX = -0.06 * r;
  const cupY = 0;
  const cupR = 0.24 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.arc(cupX, cupY, cupR, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Inner cupola hatch lid
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.165 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // Split cupola hatch seam & small latch handle
  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.16 * r);
  ctx.lineTo(cupX, cupY + 0.16 * r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cupX - 0.07 * r, cupY, 0.032 * r, 0, Math.PI * 2);
  fillLightPlate();
  ctx.stroke();

  // Small rear turret roof ventilator / periscope cap
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.arc(-0.34 * r, -0.10 * r, 0.046 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Type 95 Ha-Go (Itachi)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildHaGoSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-24.2" y="-18.9" width="48.0" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-24.2" y="12.3" width="48.0" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <circle cx="-23.5" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-24.4" y="-7.4" width="2.0" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-24.4" y="5.8" width="2.0" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M 23.3,-11.9 L 23.3,-18.9 L 16.7,-18.9 L 12.8,-14.5 C 9.2,-18.5 2.6,-18.5 -3.1,-12.8 L -12.3,-12.8 L -16.7,-18.9 L -23.3,-18.9 L -23.3,-11.9 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M 11.0,-12.3 C 7.5,-15.8 1.8,-15.8 -2.6,-12.3" fill="none" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="20.5" cy="-15.4" r="1.15" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <path d="M 23.3,11.9 L 23.3,18.9 L 16.7,18.9 L 12.8,14.5 C 9.2,18.5 2.6,18.5 -3.1,12.8 L -12.3,12.8 L -16.7,18.9 L -23.3,18.9 L -23.3,11.9 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M 11.0,12.3 C 7.5,15.8 1.8,15.8 -2.6,12.3" fill="none" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="20.5" cy="15.4" r="1.15" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <polygon points="-22.9,-12.1 18.5,-12.1 22.4,-7.5 22.4,7.5 18.5,12.1 -22.9,12.1" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <rect x="21.8" y="-5.6" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="21.8" y="4.0" width="1.8" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <polygon points="14.1,-11.4 18.5,-11.4 21.8,-7.0 21.8,7.0 18.5,11.4 14.1,11.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="19.4" y1="-8.8" x2="19.4" y2="8.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="11.9" y="1.8" width="6.6" height="7.5" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="14.5" y1="2.4" x2="14.5" y2="8.6" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="16.7" y1="3.1" x2="16.7" y2="7.9" stroke="#383b40" stroke-width="1.2"/>
        <g transform="translate(19.0, -5.5)">
          <rect x="0.9" y="-0.9" width="6.2" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="12.8" y="-9.7" width="6.2" height="7.9" rx="1.0" fill="${hullLight}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-21.6" y="-10.6" width="15.4" height="21.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-17.6" y="-4.8" width="7.5" height="9.6" rx="0.8" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-16.7" y1="-3.2" x2="-11.0" y2="-3.2" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-16.7" y1="-1.6" x2="-11.0" y2="-1.6" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-16.7" y1="0" x2="-11.0" y2="0" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-16.7" y1="1.6" x2="-11.0" y2="1.6" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-16.7" y1="3.2" x2="-11.0" y2="3.2" stroke="#767b84" stroke-width="0.8"/>
        <circle cx="-13.9" cy="-7.7" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="-13.9" cy="7.7" r="1.15" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-20.7" y="-3.3" width="2.2" height="6.6" rx="0.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <rect x="-11.4" y="11.7" width="4.8" height="2.2" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <path d="M -11.0,12.8 Q -12.3,16.1 -15.0,16.1" fill="none" stroke="#555555" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="-22.9" y1="16.1" x2="-25.1" y2="16.5" stroke="#555555" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="-23.3" y="13.4" width="9.7" height="5.3" rx="2.0" fill="#999999" stroke="#555555" stroke-width="1.3"/>
        <line x1="-20.7" y1="13.9" x2="-20.7" y2="18.3" stroke="#555555" stroke-width="0.9"/>
        <line x1="-16.3" y1="13.9" x2="-16.3" y2="18.3" stroke="#555555" stroke-width="0.9"/>
        <rect x="-22.4" y="-17.8" width="7.9" height="3.7" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <line x1="-18.5" y1="-17.6" x2="-18.5" y2="-14.3" stroke="#383b40" stroke-width="0.9"/>
        <circle cx="1.1" cy="0" r="9.7" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <g transform="rotate(0)">
          <rect x="12.8" y="-1.2" width="21.1" height="2.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="31.7" y="-1.5" width="2.2" height="3.0" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="7.9" y="-2.7" width="6.6" height="5.4" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.7"/>
          <g transform="translate(-7.0, 7.0) rotate(135)">
            <rect x="0.9" y="-0.9" width="6.2" height="1.8" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.4" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M 9.2,-4.2 L 3.1,-8.6 Q -7.5,-9.7 -9.7,-3.1 L -9.7,3.5 L -4.0,9.2 L 3.1,8.6 L 9.2,4.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M 7.0,-3.1 L 2.2,-6.6 Q -5.7,-7.5 -7.7,-2.2 L -7.7,2.6 L -3.1,7.0 L 2.2,6.6 L 7.0,3.1 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="7.0" y="-4.6" width="2.7" height="9.2" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="7.9" y="-3.6" width="1.1" height="1.4" fill="#464a50"/>
          <circle cx="-1.3" cy="0" r="5.3" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-1.3" cy="0" r="3.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-1.3" y1="-3.5" x2="-1.3" y2="3.5" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-2.9" cy="0" r="0.7" fill="${hullLight}" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-7.5" cy="-2.2" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'hago');
}
