import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath } from './shared.js';

/**
 * Draws the Shishi (Type 97 Chi-Ha Kai / Shinhoto Chi-Ha) Japanese medium tank
 * top-down with authentic elongated sleek hull proportions (~2.12:1 length-to-width):
 * exposed front sprocket and rear idler track ends, narrowed mid-hull sponsons revealing
 * outer moving treads, twin symmetrical perforated rear fender mufflers, port-front bow
 * ball-mount auto MG beside starboard driver's visor hood, central rear slatted radiator
 * grille, transverse rear pioneer shovel, elongated Shinhoto bustle turret with horseshoe
 * antenna rail, starboard circular commander cupola, twin port loader hatches, protruding
 * rectangular armored mantlet, long high-velocity 47mm Type 1 anti-tank cannon, and
 * straight-rear port-bustle ball-mount automatic machine gun.
 */
export function drawChiHaChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = (opts.rearRecoil || 0) * (r / 25);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.6, r * 0.080));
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
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.21), bodyFlash);
  const hullLightFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.35);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.35);

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.12)';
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
      ctx.fillStyle = 'rgba(18, 22, 26, 0.24)';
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

  // =========================================================================
  // 1. ELONGATED TYPE 97 CHI-HA HULL & TRACKS (~2.12:1 length-to-width ratio)
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hullAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackFront = 1.44 * r;
  const trackRear = -1.44 * r;
  const trackLen = trackFront - trackRear;
  const trackOuterY = 0.68 * r;
  const trackWidth = 0.20 * r;
  const trackInnerY = trackOuterY - trackWidth;
  const cleatSpacing = Math.max(3.0, r * 0.165);

  const drawSingleTrack = (yTop, trackScroll) => {
    ctx.save();
    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.045);
    ctx.fillStyle = trackFill;
    ctx.fill();
    ctx.clip();

    const rawOff = Number.isFinite(trackScroll) ? trackScroll : 0;
    const modOff = ((rawOff % cleatSpacing) + cleatSpacing) % cleatSpacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.15, r * 0.046);
    ctx.beginPath();
    for (let cx = trackRear - cleatSpacing + modOff; cx <= trackFront + cleatSpacing; cx += cleatSpacing) {
      ctx.moveTo(cx, yTop + trackWidth * 0.10);
      ctx.lineTo(cx, yTop + trackWidth * 0.90);
    }
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, trackRear, yTop, trackLen, trackWidth, r * 0.045);
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = Math.max(1.2, strokeWidth * 0.84);
    ctx.stroke();
  };

  drawSingleTrack(-trackOuterY, trackOffsetL);
  drawSingleTrack(trackInnerY, trackOffsetR);

  // Rear transom tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.43 * r, side * 0.28 * r - 0.036 * r, 0.09 * r, 0.072 * r, r * 0.018);
    ctx.fill();
    ctx.stroke();
  }

  // Contoured Chi-Ha side fenders:
  // Exposed front sprocket tips -> angled front mudguards -> narrowed mid-hull sponsons (showing outer track teeth) -> angled rear muffler fenders
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(1.2, strokeWidth * 0.78);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(1.24 * r, side * 0.48 * r);
    ctx.lineTo(1.24 * r, side * 0.68 * r);
    ctx.lineTo(0.64 * r, side * 0.68 * r);
    ctx.lineTo(0.46 * r, side * 0.56 * r);
    ctx.lineTo(-0.46 * r, side * 0.56 * r);
    ctx.lineTo(-0.70 * r, side * 0.68 * r);
    ctx.lineTo(-1.38 * r, side * 0.68 * r);
    ctx.lineTo(-1.38 * r, side * 0.48 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();

    // Front mudguard headlamp
    ctx.fillStyle = gunFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.66;
    ctx.beginPath();
    ctx.arc(1.12 * r, side * 0.58 * r, 0.050 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = Math.max(1.2, strokeWidth * 0.78);
  }

  // Main elongated Type 97 Chi-Ha armored hull body
  ctx.beginPath();
  ctx.moveTo(-1.36 * r, -0.49 * r);
  ctx.lineTo(1.28 * r, -0.49 * r);
  ctx.lineTo(1.38 * r, -0.36 * r);
  ctx.lineTo(1.38 * r, 0.36 * r);
  ctx.lineTo(1.28 * r, 0.49 * r);
  ctx.lineTo(-1.36 * r, 0.49 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.fill();
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.stroke();

  // Sloped front transmission glacis & twin bolted inspection hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.beginPath();
  ctx.moveTo(0.98 * r, -0.47 * r);
  ctx.lineTo(1.26 * r, -0.47 * r);
  ctx.lineTo(1.35 * r, -0.34 * r);
  ctx.lineTo(1.35 * r, 0.34 * r);
  ctx.lineTo(1.26 * r, 0.47 * r);
  ctx.lineTo(0.98 * r, 0.47 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.37 * r : 0.09 * r;
    roundRectPath(ctx, 1.04 * r, hy, 0.22 * r, 0.28 * r, r * 0.032);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1.15 * r, hy + 0.03 * r);
    ctx.lineTo(1.15 * r, hy + 0.25 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.76;
  }

  // Front bow tow clevis knob
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.70;
  roundRectPath(ctx, 1.33 * r, -0.075 * r, 0.09 * r, 0.15 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  // Asymmetric upper fighting compartment front deck (starboard driver hood + port bow MG casemate)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.62 * r, 0.08 * r, 0.32 * r, 0.34 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.74 * r, 0.11 * r);
  ctx.lineTo(0.74 * r, 0.39 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
  ctx.stroke();
  // Starboard driver's forward armored vision slit
  ctx.beginPath();
  ctx.moveTo(0.86 * r, 0.14 * r);
  ctx.lineTo(0.86 * r, 0.36 * r);
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.050);
  ctx.stroke();

  // --- Port-Front (-Y) Bow Hull Ball-Mount Type 97 Auto MG (half tucked inside casemate brow) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(0.96 * r, -0.24 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.13, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.040 * r, 0.28 * r, 0.080 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Port-front (-Y) raised bow MG casemate armor brow
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, 0.66 * r, -0.42 * r, 0.30 * r, 0.34 * r, r * 0.04);
  fillLightPlate();
  ctx.stroke();

  // Rear engine compartment deck plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.76;
  roundRectPath(ctx, -1.30 * r, -0.44 * r, 0.86 * r, 0.88 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Iconic central rectangular slatted radiator cooling grille behind the turret bustle
  const grX = -0.98 * r;
  const grY = -0.21 * r;
  const grW = 0.46 * r;
  const grH = 0.42 * r;
  roundRectPath(ctx, grX, grY, grW, grH, r * 0.032);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.stroke();

  ctx.strokeStyle = trackCleat;
  ctx.lineWidth = Math.max(0.95, r * 0.038);
  ctx.beginPath();
  for (let i = 1; i <= 5; i++) {
    const lx = grX + (grW * i) / 6;
    ctx.moveTo(lx, grY + 0.035 * r);
    ctx.lineTo(lx, grY + grH - 0.035 * r);
  }
  ctx.stroke();

  // Twin side engine deck filler caps flanking radiator grille
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.75 * r, side * 0.34 * r, 0.048 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Transverse rear-deck pioneer shovel strapped across the stern
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.4, r * 0.062);
  ctx.beginPath();
  ctx.moveTo(-1.24 * r, -0.32 * r);
  ctx.lineTo(-1.24 * r, 0.24 * r);
  ctx.stroke();
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, -1.30 * r, 0.22 * r, 0.12 * r, 0.15 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Twin symmetrical perforated cylindrical mufflers & curved exhaust pipes on both rear fenders
  for (const side of [-1, 1]) {
    // Curved exhaust feed pipe from engine deck out to muffler
    ctx.beginPath();
    ctx.moveTo(-0.72 * r, side * 0.44 * r);
    ctx.quadraticCurveTo(-0.74 * r, side * 0.60 * r, -0.84 * r, side * 0.60 * r);
    ctx.lineWidth = Math.max(1.7, r * 0.075);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();
    ctx.lineWidth = Math.max(1.0, r * 0.042);
    ctx.strokeStyle = gunFill;
    ctx.stroke();

    // Exhaust tailpipe tip jutting slightly aft
    ctx.beginPath();
    ctx.moveTo(-1.34 * r, side * 0.60 * r);
    ctx.lineTo(-1.43 * r, side * 0.60 * r);
    ctx.lineWidth = Math.max(1.7, r * 0.075);
    ctx.strokeStyle = gunStroke;
    ctx.stroke();

    // Perforated cylindrical muffler drum
    const mufY = side < 0 ? -0.68 * r : 0.51 * r;
    ctx.fillStyle = gunFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.74;
    roundRectPath(ctx, -1.36 * r, mufY, 0.52 * r, 0.17 * r, r * 0.065);
    ctx.fill();
    ctx.stroke();

    // Perforated muffler shroud band lines
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = Math.max(0.9, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(-1.22 * r, mufY + 0.02 * r);
    ctx.lineTo(-1.22 * r, mufY + 0.15 * r);
    ctx.moveTo(-1.08 * r, mufY + 0.02 * r);
    ctx.lineTo(-1.08 * r, mufY + 0.15 * r);
    ctx.moveTo(-0.94 * r, mufY + 0.02 * r);
    ctx.lineTo(-0.94 * r, mufY + 0.15 * r);
    ctx.stroke();
  }

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.05 * r, 0, 0.44 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.76;
  ctx.stroke();

  ctx.restore();

  // =========================================================================
  // 2. ELONGATED SHINHOTO CHI-HA TURRET, 47MM TYPE 1 GUN & REAR BUSTLE MG
  // =========================================================================
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turretAngle || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.34, Math.max(0, mainRecoilPx));

  // Long high-velocity 47mm Type 1 anti-tank cannon barrel (muzzle tip at (17 + 39) / 25 = 2.24r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(0.72 * r - mainKick, -0.052 * r, 1.52 * r, 0.104 * r);
  ctx.fill();
  ctx.stroke();

  // Sleek muzzle step collar near tip
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(2.12 * r - mainKick, -0.064 * r, 0.12 * r, 0.128 * r);
  ctx.fill();
  ctx.stroke();

  // Protruding rectangular armored external 47mm gun mantlet housing
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.90;
  roundRectPath(ctx, 0.42 * r - mainKick * 0.40, -0.128 * r, 0.36 * r, 0.256 * r, r * 0.032);
  ctx.fill();
  ctx.stroke();

  // Straight-rear port-bustle ball-mount Type 97 Auto MG (anchored at (-0.58r, -0.12r), angleOffset: 180)
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  const rearKick = Math.min(r * 0.13, Math.max(0, rearRecoilPx));
  ctx.save();
  ctx.translate(-0.58 * r, -0.12 * r);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.80;
  roundRectPath(ctx, 0.04 * r - rearKick, -0.040 * r, 0.28 * r, 0.080 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.105 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Elongated Shinhoto Chi-Ha ("New Turret") body: rounded front sweeping back into deep flat bustle
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-0.58 * r, -0.31 * r);
  ctx.lineTo(0.06 * r, -0.42 * r);
  ctx.arc(0.06 * r, 0, 0.42 * r, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.lineTo(-0.58 * r, 0.31 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner Shinhoto turret roof weld plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.58);
  ctx.beginPath();
  ctx.moveTo(-0.48 * r, -0.24 * r);
  ctx.lineTo(0.06 * r, -0.34 * r);
  ctx.arc(0.06 * r, 0, 0.34 * r, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.lineTo(-0.48 * r, 0.24 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Front turret bolted mantlet collar plate with gunner telescopic sight slot
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.38 * r, -0.20 * r, 0.12 * r, 0.40 * r, r * 0.038);
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.41 * r, -0.155 * r, 0.05 * r, 0.065 * r);

  // Iconic horseshoe tubular rail hugging the front-and-side Shinhoto turret edge
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.2, r * 0.048);
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.34 * r);
  ctx.lineTo(0.06 * r, -0.45 * r);
  ctx.arc(0.06 * r, 0, 0.45 * r, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.lineTo(-0.46 * r, 0.34 * r);
  ctx.stroke();

  // Starboard-offset (+Y) raised circular split-hatch commander's cupola
  const cupX = 0.02 * r;
  const cupY = 0.14 * r;
  const cupR = 0.195 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.arc(cupX, cupY, cupR, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.135 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.13 * r);
  ctx.lineTo(cupX, cupY + 0.13 * r);
  ctx.stroke();

  // Port-side (-Y) twin rectangular loader's roof hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -0.20 * r, -0.31 * r, 0.34 * r, 0.21 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.03 * r, -0.30 * r);
  ctx.lineTo(-0.03 * r, -0.11 * r);
  ctx.stroke();

  // Rear bustle ammunition/escape roof seam line & roof periscope cap
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.beginPath();
  ctx.moveTo(-0.26 * r, -0.35 * r);
  ctx.lineTo(-0.26 * r, 0.35 * r);
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.beginPath();
  ctx.arc(-0.42 * r, 0.14 * r, 0.045 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Shishi (Type 97 Chi-Ha Kai)
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildChiHaSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, hullLight, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return `
    <svg${svgClass} width="${size}" height="${size}" viewBox="-68 -68 136 136" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.8" y="-13.6" width="57.6" height="4.0" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-28.8" y="9.6" width="57.6" height="4.0" rx="1.0" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-28.6" y="-6.3" width="1.8" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-28.6" y="4.9" width="1.8" height="1.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <path d="M 24.8,-9.6 L 24.8,-13.6 L 12.8,-13.6 L 9.2,-11.2 L -9.2,-11.2 L -14.0,-13.6 L -27.6,-13.6 L -27.6,-9.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="22.4" cy="-11.6" r="1.0" fill="#999999" stroke="#555555" stroke-width="0.8"/>
        <path d="M 24.8,9.6 L 24.8,13.6 L 12.8,13.6 L 9.2,11.2 L -9.2,11.2 L -14.0,13.6 L -27.6,13.6 L -27.6,9.6 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="22.4" cy="11.6" r="1.0" fill="#999999" stroke="#555555" stroke-width="0.8"/>
        <polygon points="-27.2,-9.8 25.6,-9.8 27.6,-7.2 27.6,7.2 25.6,9.8 -27.2,9.8" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="19.6,-9.4 25.2,-9.4 27.0,-6.8 27.0,6.8 25.2,9.4 19.6,9.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.8" y="-7.4" width="4.4" height="5.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="23.0" y1="-6.8" x2="23.0" y2="-2.4" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="20.8" y="1.8" width="4.4" height="5.6" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="23.0" y1="2.4" x2="23.0" y2="6.8" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="26.6" y="-1.5" width="1.8" height="3.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="12.4" y="1.6" width="6.4" height="6.8" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="14.8" y1="2.2" x2="14.8" y2="7.8" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="17.2" y1="2.8" x2="17.2" y2="7.2" stroke="#383b40" stroke-width="1.1"/>
        <g transform="translate(19.2, -4.8)">
          <rect x="0.8" y="-0.8" width="5.6" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        </g>
        <rect x="13.2" y="-8.4" width="6.0" height="6.8" rx="0.9" fill="${hullLight}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="-26.0" y="-8.8" width="17.2" height="17.6" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-19.6" y="-4.2" width="9.2" height="8.4" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-18.1" y1="-3.5" x2="-18.1" y2="3.5" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-16.5" y1="-3.5" x2="-16.5" y2="3.5" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-15.0" y1="-3.5" x2="-15.0" y2="3.5" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-13.5" y1="-3.5" x2="-13.5" y2="3.5" stroke="#767b84" stroke-width="0.8"/>
        <line x1="-11.9" y1="-3.5" x2="-11.9" y2="3.5" stroke="#767b84" stroke-width="0.8"/>
        <circle cx="-15.0" cy="-6.8" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="-15.0" cy="6.8" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <line x1="-24.8" y1="-6.4" x2="-24.8" y2="4.8" stroke="#555555" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="-26.0" y="4.4" width="2.4" height="3.0" rx="0.6" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <path d="M -14.4,-8.8 Q -14.8,-12.0 -16.8,-12.0" fill="none" stroke="#555555" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M -14.4,8.8 Q -14.8,12.0 -16.8,12.0" fill="none" stroke="#555555" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="-26.8" y1="-12.0" x2="-28.6" y2="-12.0" stroke="#555555" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="-26.8" y1="12.0" x2="-28.6" y2="12.0" stroke="#555555" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="-27.2" y="-13.6" width="10.4" height="3.4" rx="1.3" fill="#999999" stroke="#555555" stroke-width="1.2"/>
        <line x1="-24.4" y1="-13.2" x2="-24.4" y2="-10.6" stroke="#555555" stroke-width="0.8"/>
        <line x1="-21.6" y1="-13.2" x2="-21.6" y2="-10.6" stroke="#555555" stroke-width="0.8"/>
        <line x1="-18.8" y1="-13.2" x2="-18.8" y2="-10.6" stroke="#555555" stroke-width="0.8"/>
        <rect x="-27.2" y="10.2" width="10.4" height="3.4" rx="1.3" fill="#999999" stroke="#555555" stroke-width="1.2"/>
        <line x1="-24.4" y1="10.6" x2="-24.4" y2="13.2" stroke="#555555" stroke-width="0.8"/>
        <line x1="-21.6" y1="10.6" x2="-21.6" y2="13.2" stroke="#555555" stroke-width="0.8"/>
        <line x1="-18.8" y1="10.6" x2="-18.8" y2="13.2" stroke="#555555" stroke-width="0.8"/>
        <circle cx="1.0" cy="0" r="8.8" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <g transform="rotate(0)">
          <rect x="14.4" y="-1.1" width="30.4" height="2.2" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="42.4" y="-1.3" width="2.4" height="2.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="8.4" y="-2.5" width="7.2" height="5.0" rx="0.8" fill="#848484" stroke="#555555" stroke-width="1.6"/>
          <g transform="translate(-11.6, -2.4) rotate(180)">
            <rect x="0.8" y="-0.8" width="5.6" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.1" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          </g>
          <path d="M -11.6,-6.2 L 1.2,-8.4 A 8.4,8.4 0 0 1 1.2,8.4 L -11.6,6.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.1"/>
          <path d="M -9.6,-4.8 L 1.2,-6.8 A 6.8,6.8 0 0 1 1.2,6.8 L -9.6,4.8 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <path d="M -9.2,-6.8 L 1.2,-9.0 A 9.0,9.0 0 0 1 1.2,9.0 L -9.2,6.8" fill="none" stroke="#555555" stroke-width="1.1" stroke-linecap="round"/>
          <rect x="7.6" y="-4.0" width="2.4" height="8.0" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="8.2" y="-3.1" width="1.0" height="1.3" fill="#464a50"/>
          <circle cx="0.4" cy="2.8" r="3.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="0.4" cy="2.8" r="2.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="0.4" y1="0.2" x2="0.4" y2="5.4" stroke="${stroke}" stroke-width="0.9"/>
          <rect x="-4.0" y="-6.2" width="6.8" height="4.2" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="-0.6" y1="-6.0" x2="-0.6" y2="-2.2" stroke="${stroke}" stroke-width="0.8"/>
          <line x1="-5.2" y1="-7.0" x2="-5.2" y2="7.0" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-8.4" cy="2.8" r="0.95" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `;
}
