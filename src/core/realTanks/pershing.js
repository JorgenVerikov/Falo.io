import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Grizzly (M26 Pershing) heavy assault tank chassis in a Diep.io aesthetic:
 * broad low-slung hull over wide covered treads with triple side stowage boxes and
 * diagonal-braced rear fenders, dual slatted rear engine grilles, front-right bow
 * ball-mount auto gun, sculpted cast teardrop turret with wide mantlet, long main
 * cannon with twin-baffle T-shaped muzzle brake, coaxial MG with thermal glow,
 * right-rear commander's cupola, loader's hatch, and a 360-degree top roof pintle
 * heavy machine gun auto turret.
 */
export function drawPershingChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = opts.mainRecoil || 0;
  const secondaryRecoilPx = opts.secondaryRecoil || 0;
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = opts.cupolaRecoil || 0;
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

  // =========================================================================
  // 1. PERSHING HULL, SIDE STOWAGE FENDERS, DUAL REAR GRILLES & BOW AUTO GUN
  // =========================================================================
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.pershing;

  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.26 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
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

  // Full-length side track covers with curved front mudflaps, 3 side stowage boxes & X-braced rear flaps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.60 * r;
    const fw = 0.32 * r;
    // Main fender run
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Rounded front mudguard flap
    roundRectPath(ctx, 0.92 * r, fy, 0.32 * r, fw, r * 0.08);
    fillDarkPlate();
    ctx.stroke();

    // Front fender blackout headlight
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.68;
    ctx.beginPath();
    ctx.arc(1.06 * r, side * 0.76 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Triple rectangular side stowage lockers with clasp straps along each fender
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.74;
    const boxY = side < 0 ? -0.90 * r : 0.63 * r;
    const boxH = 0.27 * r;
    for (const [bx, bw] of [[0.32, 0.38], [-0.14, 0.42], [-0.66, 0.48]]) {
      roundRectPath(ctx, bx * r, boxY, bw * r, boxH, r * 0.025);
      fillDarkPlate();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((bx + bw * 0.5) * r, boxY + r * 0.025);
      ctx.lineTo((bx + bw * 0.5) * r, boxY + boxH - r * 0.025);
      ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.48);
      ctx.stroke();
      ctx.lineWidth = barrelStrokeW * 0.74;
    }

    // X-braced rear fender plate
    const rx = -1.22 * r;
    const rw = 0.38 * r;
    roundRectPath(ctx, rx, fy, rw, fw, r * 0.04);
    fillMidPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx + r * 0.04, fy + r * 0.04);
    ctx.lineTo(rx + rw - r * 0.04, fy + fw - r * 0.04);
    ctx.moveTo(rx + rw - r * 0.04, fy + r * 0.04);
    ctx.lineTo(rx + r * 0.04, fy + fw - r * 0.04);
    ctx.lineWidth = Math.max(0.85, r * 0.028);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Front & rear tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.11 * r, side * 0.46 * r - 0.042 * r, 0.11 * r, 0.084 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.25 * r, side * 0.44 * r - 0.042 * r, 0.11 * r, 0.084 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // --- Front-Right Bow Hull Ball-Mount Auto Gun (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.12 * r, 0.35 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoil = Math.min(r * 0.14, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - bowRecoil, -0.048 * r, 0.30 * r, 0.096 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main broad Pershing armored hull body
  const hullRearX = -1.18 * r;
  const hullFrontX = 1.12 * r;
  const hullHalfW = 0.64 * r;
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullFrontX - hullRearX, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis deck plate, weld seam & driver/co-driver hatches with visor slits
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.68 * r, -0.59 * r, 0.42 * r, 1.18 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.95 * r, -0.55 * r);
  ctx.lineTo(0.95 * r, 0.55 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.5);
  ctx.stroke();
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const hy of [-0.45 * r, 0.21 * r]) {
    roundRectPath(ctx, 0.68 * r, hy, 0.22 * r, 0.24 * r, r * 0.05);
    fillDarkPlate();
    ctx.stroke();
    ctx.fillStyle = ventFill;
    ctx.fillRect(0.84 * r, hy + 0.055 * r, 0.042 * r, 0.13 * r);
    ctx.beginPath();
    ctx.moveTo(0.78 * r, hy + 0.025 * r);
    ctx.lineTo(0.78 * r, hy + 0.215 * r);
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.48);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Mid-deck air intake grille strip right behind turret bustle with louver slats
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -0.66 * r, -0.54 * r, 0.22 * r, 1.08 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 6; s++) {
    const sy = -0.54 * r + (1.08 * r * s) / 7;
    ctx.moveTo(-0.63 * r, sy);
    ctx.lineTo(-0.47 * r, sy);
  }
  ctx.lineWidth = Math.max(0.7, r * 0.022);
  ctx.stroke();

  // Rear engine deck plate with twin prominent louvered cooling grilles
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.16 * r, -0.56 * r, 0.46 * r, 1.12 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  for (const gyTop of [-0.50 * r, 0.09 * r]) {
    const gx = -1.11 * r;
    const gw = 0.36 * r;
    const gh = 0.41 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, gx, gyTop, gw, gh, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 5; s++) {
      const sx = gx + (gw * s) / 6;
      ctx.moveTo(sx, gyTop + r * 0.025);
      ctx.lineTo(sx, gyTop + gh - r * 0.025);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.024);
    ctx.stroke();
  }

  // Twin rear exhaust stubs at transom center-rear
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  roundRectPath(ctx, -1.24 * r, -0.22 * r, 0.14 * r, 0.10 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -1.24 * r, 0.12 * r, 0.14 * r, 0.10 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.06 * r, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ROTATING SCULPTED CAST PERSHING TURRET, MUZZLE BRAKE & TOP AUTO TURRET
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mainKick = Math.min(r * 0.34, Math.max(0, mainRecoilPx));
  const coaxKick = Math.min(r * 0.14, Math.max(0, secondaryRecoilPx));

  // Long tapered high-velocity Pershing 90mm cannon barrel (blueprint overhang)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainKick, -0.082 * r);
  ctx.lineTo(2.52 * r - mainKick, -0.058 * r);
  ctx.lineTo(2.52 * r - mainKick, 0.058 * r);
  ctx.lineTo(0.76 * r - mainKick, 0.082 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy recoil recuperator collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.68 * r - mainKick * 0.55, -0.108 * r, 0.26 * r, 0.216 * r);
  ctx.fill();
  ctx.stroke();

  // Signature Pershing twin-baffle T-shaped muzzle brake (2.48r .. 2.70r)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 2.48 * r - mainKick, -0.088 * r, 0.22 * r, 0.176 * r, r * 0.03);
  ctx.fill();
  ctx.stroke();
  // Twin transverse baffle ears
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, 2.53 * r - mainKick, -0.145 * r, 0.055 * r, 0.29 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 2.63 * r - mainKick, -0.145 * r, 0.055 * r, 0.29 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Coaxial MG barrel (y = +0.20r) with thermal heat glow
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
  ctx.rect(0.50 * r - coaxKick, 0.165 * r, 0.42 * r, 0.070 * r);
  ctx.fill();
  ctx.stroke();

  // External starboard turret grab/stowage rail (matches top-down Pershing detail)
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.2, barrelStrokeW * 0.72);
  ctx.beginPath();
  ctx.moveTo(0.28 * r, 0.56 * r);
  ctx.lineTo(0.18 * r, 0.65 * r);
  ctx.lineTo(-0.22 * r, 0.62 * r);
  ctx.lineTo(-0.28 * r, 0.52 * r);
  ctx.stroke();

  // Sculpted cast M26 Pershing teardrop-oval turret body
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.56 * r, -0.36 * r);
  ctx.quadraticCurveTo(0.32 * r, -0.58 * r, -0.04 * r, -0.54 * r);
  ctx.quadraticCurveTo(-0.48 * r, -0.49 * r, -0.76 * r, -0.30 * r);
  ctx.quadraticCurveTo(-0.85 * r, 0, -0.76 * r, 0.30 * r);
  ctx.quadraticCurveTo(-0.48 * r, 0.49 * r, -0.04 * r, 0.54 * r);
  ctx.quadraticCurveTo(0.32 * r, 0.58 * r, 0.56 * r, 0.36 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner cast turret roof weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
  ctx.beginPath();
  ctx.moveTo(0.45 * r, -0.28 * r);
  ctx.quadraticCurveTo(0.25 * r, -0.46 * r, -0.05 * r, -0.43 * r);
  ctx.quadraticCurveTo(-0.42 * r, -0.38 * r, -0.64 * r, -0.22 * r);
  ctx.quadraticCurveTo(-0.71 * r, 0, -0.64 * r, 0.22 * r);
  ctx.quadraticCurveTo(-0.42 * r, 0.38 * r, -0.05 * r, 0.43 * r);
  ctx.quadraticCurveTo(0.25 * r, 0.46 * r, 0.45 * r, 0.28 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Wide full-width rectangular-rounded cast Pershing gun mantlet shield with coax boot & sight port
  ctx.lineWidth = barrelStrokeW * 0.94;
  roundRectPath(ctx, 0.50 * r, -0.35 * r, 0.25 * r, 0.70 * r, r * 0.06);
  fillMidPlate();
  ctx.stroke();
  // Inner bolted mantlet rotor boss
  roundRectPath(ctx, 0.62 * r, -0.15 * r, 0.14 * r, 0.30 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  // Coax MG armored boot & gunner telescopic sight slot
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  roundRectPath(ctx, 0.63 * r, 0.155 * r, 0.11 * r, 0.092 * r, r * 0.022);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.58 * r, -0.26 * r, 0.07 * r, 0.085 * r);

  // Commander's circular vision-block cupola on right-rear roof (cx = -0.08r, cy = +0.26r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(-0.08 * r, 0.26 * r, 0.185 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.08 * r, 0.26 * r, 0.125 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.20 * r, 0.26 * r);
  ctx.lineTo(0.04 * r, 0.26 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Loader's oval hinged hatch on left-rear roof (cx = -0.14r, cy = -0.22r)
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.ellipse(-0.14 * r, -0.22 * r, 0.15 * r, 0.115 * r, -0.25, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.25 * r, -0.20 * r);
  ctx.lineTo(-0.03 * r, -0.24 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
  ctx.stroke();

  // Small turret roof ventilator dome, front cheek lifting eyes & rear antenna base
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.arc(-0.36 * r, -0.30 * r, 0.055 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.66 * r, 0.20 * r, 0.048 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(0.32 * r, side * 0.34 * r, 0.036 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- 360-Degree Top Roof Pintle Heavy MG Auto Turret (-0.44r, -0.06r) ---
  const topRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  const topRecoil = Math.min(r * 0.14, Math.max(0, cupolaRecoilPx));
  ctx.save();
  ctx.translate(-0.44 * r, -0.06 * r);
  ctx.rotate(topRelAngle);
  // Long heavy MG barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - topRecoil, -0.042 * r, 0.44 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  // Heavy MG receiver body
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - topRecoil * 0.5, -0.072 * r, 0.28 * r, 0.144 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  // Side-mounted rectangular ammunition feed box
  roundRectPath(ctx, -0.06 * r - topRecoil * 0.5, -0.185 * r, 0.15 * r, 0.105 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  // Circular roof pintle mount collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Grizzly (M26 Pershing)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildPershingSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-27.5" y="-10.6" width="2.4" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-27.5" y="8.8" width="2.4" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-27.7" y="-20.7" width="55.0" height="8.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="12.3" width="55.0" height="8.4" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.3" y="-20.2" width="54.1" height="7.0" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.2" y="-20.2" width="7.0" height="7.0" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="23.3" cy="-16.7" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="7.0" y="-19.8" width="8.4" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="11.2" y1="-19.3" x2="11.2" y2="-14.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-3.1" y="-19.8" width="9.2" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="1.5" y1="-19.3" x2="1.5" y2="-14.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-14.5" y="-19.8" width="10.6" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.2" y1="-19.3" x2="-9.2" y2="-14.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-26.8" y="-20.2" width="8.4" height="7.0" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-26.0" y1="-19.4" x2="-19.2" y2="-14.0" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-19.2" y1="-19.4" x2="-26.0" y2="-14.0" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-27.3" y="13.2" width="54.1" height="7.0" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="20.2" y="13.2" width="7.0" height="7.0" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="23.3" cy="16.7" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="7.0" y="13.9" width="8.4" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="11.2" y1="14.4" x2="11.2" y2="19.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-3.1" y="13.9" width="9.2" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="1.5" y1="14.4" x2="1.5" y2="19.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-14.5" y="13.9" width="10.6" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.2" y1="14.4" x2="-9.2" y2="19.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-26.8" y="13.2" width="8.4" height="7.0" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-26.0" y1="14.0" x2="-19.2" y2="19.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-19.2" y1="14.0" x2="-26.0" y2="19.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="24.4" y="-11.0" width="2.4" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="24.4" y="9.2" width="2.4" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(24.6, 7.7)">
          <rect x="0.9" y="-1.1" width="6.6" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-26.0" y="-14.1" width="50.6" height="28.2" rx="1.3" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="15.0" y="-13.0" width="9.2" height="26.0" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="20.9" y1="-12.1" x2="20.9" y2="12.1" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="15.0" y="-9.9" width="4.8" height="5.3" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="18.5" y="-8.7" width="0.9" height="2.9" fill="#464a50"/>
        <line x1="17.2" y1="-9.3" x2="17.2" y2="-5.2" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="15.0" y="4.6" width="4.8" height="5.3" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="18.5" y="5.8" width="0.9" height="2.9" fill="#464a50"/>
        <line x1="17.2" y1="5.2" x2="17.2" y2="9.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-14.5" y="-11.9" width="4.8" height="23.8" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-13.9" y1="-8.5" x2="-10.3" y2="-8.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-13.9" y1="-5.1" x2="-10.3" y2="-5.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-13.9" y1="-1.7" x2="-10.3" y2="-1.7" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-13.9" y1="1.7" x2="-10.3" y2="1.7" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-13.9" y1="5.1" x2="-10.3" y2="5.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-13.9" y1="8.5" x2="-10.3" y2="8.5" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-25.5" y="-12.3" width="10.1" height="24.6" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-24.4" y="-11.0" width="7.9" height="9.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-22.8" y1="-10.5" x2="-22.8" y2="-2.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="-10.5" x2="-21.2" y2="-2.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-19.7" y1="-10.5" x2="-19.7" y2="-2.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-18.1" y1="-10.5" x2="-18.1" y2="-2.5" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-24.4" y="2.0" width="7.9" height="9.0" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-22.8" y1="2.5" x2="-22.8" y2="10.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.2" y1="2.5" x2="-21.2" y2="10.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-19.7" y1="2.5" x2="-19.7" y2="10.5" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-18.1" y1="2.5" x2="-18.1" y2="10.5" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-27.3" y="-4.8" width="3.1" height="2.2" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="-27.3" y="2.6" width="3.1" height="2.2" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <circle cx="1.3" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <polygon points="16.7,-1.8 55.5,-1.3 55.5,1.3 16.7,1.8" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="15.0" y="-2.4" width="5.7" height="4.8" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="54.6" y="-1.9" width="4.8" height="3.8" rx="0.7" fill="#999999" stroke="#555555" stroke-width="1.6"/>
          <rect x="55.7" y="-3.2" width="1.2" height="6.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="57.9" y="-3.2" width="1.2" height="6.4" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.2"/>
          <rect x="11.0" y="3.6" width="9.2" height="1.5" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <polyline points="6.2,12.3 4.0,14.3 -4.8,13.6 -6.2,11.4" fill="none" stroke="#555555" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 12.3,-7.9 Q 7.0,-12.8 -0.9,-11.9 Q -10.6,-10.8 -16.7,-6.6 Q -18.7,0 -16.7,6.6 Q -10.6,10.8 -0.9,11.9 Q 7.0,12.8 12.3,7.9 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M 9.9,-6.2 Q 5.5,-10.1 -1.1,-9.5 Q -9.2,-8.4 -14.1,-4.8 Q -15.6,0 -14.1,4.8 Q -9.2,8.4 -1.1,9.5 Q 5.5,10.1 9.9,6.2 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="11.0" y="-7.7" width="5.5" height="15.4" rx="1.3" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="13.6" y="-3.3" width="3.1" height="6.6" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="13.9" y="3.4" width="2.4" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="12.8" y="-5.7" width="1.5" height="1.9" fill="#464a50"/>
          <circle cx="-1.8" cy="5.7" r="4.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-1.8" cy="5.7" r="2.7" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-4.4" y1="5.7" x2="0.9" y2="5.7" stroke="${stroke}" stroke-width="0.9"/>
          <ellipse cx="-3.1" cy="-4.8" rx="3.3" ry="2.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-5.5" y1="-4.4" x2="-0.7" y2="-5.3" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-7.9" cy="-6.6" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="-14.5" cy="4.4" r="1.05" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="7.0" cy="-7.5" r="0.85" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="7.0" cy="7.5" r="0.85" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <g transform="translate(-9.7, -1.3)">
            <rect x="0.9" y="-0.9" width="9.7" height="1.8" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
            <rect x="-3.1" y="-1.6" width="6.2" height="3.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.3"/>
            <rect x="-1.3" y="-4.1" width="3.3" height="2.3" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.5" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'pershing');
}
