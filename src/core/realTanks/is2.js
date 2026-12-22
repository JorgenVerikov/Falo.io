import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Kuznets (IS-2) heavy breakthrough tank top-down in a Diep.io aesthetic:
 * sloped front glacis with centered driver visor slit, wide covered treads with side
 * stowage boxes and rear cylindrical external drums, draped rear tow cables across twin
 * louvered engine deck grilles, elongated cast teardrop turret with heavy rounded mantlet,
 * long heavy cannon with signature slotted double-baffle muzzle brake, coaxial MG with
 * thermal glow, rear-turret ball-mount defensive auto MG, and commander cupola with
 * a 360-degree pintle-mounted heavy MG auto turret.
 */
export function drawIs2Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = Math.min(r * 0.35, Math.max(0, opts.mainRecoil || 0));
  const secondaryRecoilPx = Math.min(r * 0.14, Math.max(0, opts.secondaryRecoil || 0));
  const rearTurretAngle = Number.isFinite(opts.rearTurretAngle)
    ? opts.rearTurretAngle
    : ((turretAngle || 0) + Math.PI);
  const rearRecoilPx = Math.min(r * 0.14, Math.max(0, opts.rearRecoil || 0));
  const cupolaAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const cupolaRecoilPx = Math.min(r * 0.14, Math.max(0, opts.cupolaRecoil || 0));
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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.is2;

  // =========================================================================
  // 1. IS-2 SLOPED HULL, COVERED TREADS, REAR FUEL DRUMS & TOW CABLES
  // =========================================================================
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

  // Full-length side track covers with curved front fenders, bracing ribs & rear cylindrical fuel drums
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -0.92 * r : 0.60 * r;
    const fw = 0.32 * r;
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Rounded front mudguard flap & mid fender support ribs
    roundRectPath(ctx, 0.92 * r, fy, 0.32 * r, fw, r * 0.08);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    for (const fx of [0.12, 0.56]) {
      ctx.moveTo(fx * r, fy + r * 0.02);
      ctx.lineTo(fx * r, fy + fw - r * 0.02);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.6);
    ctx.stroke();

    // Side cylindrical external fuel drums with strap bands along rear fenders (signature IS-2 silhouette)
    ctx.lineWidth = barrelStrokeW * 0.72;
    const drumY = side < 0 ? -0.90 * r : 0.64 * r;
    for (const [dx, dw] of [[-0.50, 0.36], [-0.94, 0.38]]) {
      roundRectPath(ctx, dx * r, drumY, dw * r, 0.26 * r, r * 0.08);
      fillDarkPlate();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((dx + dw * 0.28) * r, drumY);
      ctx.lineTo((dx + dw * 0.28) * r, drumY + 0.26 * r);
      ctx.moveTo((dx + dw * 0.72) * r, drumY);
      ctx.lineTo((dx + dw * 0.72) * r, drumY + 0.26 * r);
      ctx.lineWidth = Math.max(0.65, barrelStrokeW * 0.52);
      ctx.stroke();
      ctx.lineWidth = barrelStrokeW * 0.72;
    }
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // Twin rear transom exhaust stubs & front tow hooks
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.74;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.28 * r, side * 0.24 * r - 0.048 * r, 0.14 * r, 0.096 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 1.12 * r, side * 0.32 * r - 0.044 * r, 0.12 * r, 0.088 * r, r * 0.022);
    ctx.fill();
    ctx.stroke();
  }

  // Broad sloped IS-2 armored hull body
  // Solid full-width lower hull plate connecting flush to both front fenders (no side V-notch gap)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -1.18 * r, -0.64 * r, 2.38 * r, 1.28 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();

  // Tapered upper hull & sloped glacis shoulders
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(-1.18 * r, -0.64 * r);
  ctx.lineTo(0.84 * r, -0.64 * r);
  ctx.lineTo(1.18 * r, -0.44 * r);
  ctx.lineTo(1.18 * r, 0.44 * r);
  ctx.lineTo(0.84 * r, 0.64 * r);
  ctx.lineTo(-1.18 * r, 0.64 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stepped sloped front glacis plate, driver visor slit & left shoulder headlight
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.moveTo(0.64 * r, -0.59 * r);
  ctx.lineTo(0.83 * r, -0.59 * r);
  ctx.lineTo(1.13 * r, -0.40 * r);
  ctx.lineTo(1.13 * r, 0.40 * r);
  ctx.lineTo(0.83 * r, 0.59 * r);
  ctx.lineTo(0.64 * r, 0.59 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  roundRectPath(ctx, 0.72 * r, -0.15 * r, 0.22 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.88 * r, -0.095 * r, 0.045 * r, 0.19 * r);

  ctx.beginPath();
  ctx.arc(0.82 * r, -0.44 * r, 0.062 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  ctx.stroke();

  // Rear engine deck plate with cross-ribbed central fan hatch & twin 4-slat louvered radiator grilles
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.14 * r, -0.57 * r, 0.72 * r, 1.14 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-0.56 * r, 0, 0.16 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.56 * r, 0, 0.105 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.66 * r, 0);
  ctx.lineTo(-0.46 * r, 0);
  ctx.moveTo(-0.56 * r, -0.10 * r);
  ctx.lineTo(-0.56 * r, 0.10 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  for (const gyTop of [-0.50 * r, 0.06 * r]) {
    const gx = -1.08 * r;
    const gw = 0.30 * r;
    const gh = 0.44 * r;
    ctx.fillStyle = ventFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.76;
    roundRectPath(ctx, gx, gyTop, gw, gh, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let s = 1; s <= 4; s++) {
      const sx = gx + (gw * s) / 5;
      ctx.moveTo(sx, gyTop + r * 0.025);
      ctx.lineTo(sx, gyTop + gh - r * 0.025);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.024);
    ctx.stroke();
  }

  // Draped rear tow cable arc across the stern deck (matches IS-2 blueprint)
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.4, r * 0.042);
  ctx.beginPath();
  ctx.moveTo(-0.88 * r, -0.60 * r);
  ctx.quadraticCurveTo(-1.26 * r, 0, -0.88 * r, 0.60 * r);
  ctx.stroke();

  // Turret ring collar
  ctx.beginPath();
  ctx.arc(0.08 * r, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. ELONGATED CAST IS-2 TURRET, DOUBLE-BAFFLE BRAKE, REAR MG & CUPOLA AUTO MG
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Long heavy IS-2 122mm cannon barrel (blueprint overhang)
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.moveTo(0.76 * r - mainRecoilPx, -0.092 * r);
  ctx.lineTo(2.86 * r - mainRecoilPx, -0.068 * r);
  ctx.lineTo(2.86 * r - mainRecoilPx, 0.068 * r);
  ctx.lineTo(0.76 * r - mainRecoilPx, 0.092 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thick recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(0.68 * r - mainRecoilPx * 0.55, -0.125 * r, 0.30 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Signature large slotted double-baffle IS-2 muzzle brake (2.84r .. 3.14r)
  const mbX = 2.84 * r - mainRecoilPx;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.13 * r, 0.30 * r, 0.26 * r, r * 0.04);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.075 * r, -0.098 * r, 0.052 * r, 0.196 * r);
  ctx.fillRect(mbX + 0.175 * r, -0.098 * r, 0.052 * r, 0.196 * r);

  // Coaxial MG barrel (y = -0.21r) with thermal heat glow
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
  ctx.rect(0.50 * r - secondaryRecoilPx, -0.245 * r, 0.44 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // Rear-turret ball-mount defensive auto MG (anchored at turret rear bustle (-0.82r, 0))
  const rearRelAngle = Math.atan2(
    Math.sin(rearTurretAngle - (turretAngle || 0)),
    Math.cos(rearTurretAngle - (turretAngle || 0))
  );
  ctx.save();
  ctx.translate(-0.82 * r, 0);
  ctx.rotate(rearRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.04 * r - rearRecoilPx, -0.045 * r, 0.30 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.115 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Sculpted elongated rounded cast IS-2 teardrop turret
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.62 * r, -0.34 * r);
  ctx.quadraticCurveTo(0.38 * r, -0.57 * r, -0.06 * r, -0.53 * r);
  ctx.quadraticCurveTo(-0.56 * r, -0.46 * r, -0.80 * r, -0.26 * r);
  ctx.quadraticCurveTo(-0.88 * r, 0, -0.80 * r, 0.26 * r);
  ctx.quadraticCurveTo(-0.56 * r, 0.46 * r, -0.06 * r, 0.53 * r);
  ctx.quadraticCurveTo(0.38 * r, 0.57 * r, 0.62 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner cast teardrop turret roof weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.64);
  ctx.beginPath();
  ctx.moveTo(0.49 * r, -0.25 * r);
  ctx.quadraticCurveTo(0.28 * r, -0.44 * r, -0.06 * r, -0.41 * r);
  ctx.quadraticCurveTo(-0.46 * r, -0.35 * r, -0.66 * r, -0.19 * r);
  ctx.quadraticCurveTo(-0.72 * r, 0, -0.66 * r, 0.19 * r);
  ctx.quadraticCurveTo(-0.46 * r, 0.35 * r, -0.06 * r, 0.41 * r);
  ctx.quadraticCurveTo(0.28 * r, 0.44 * r, 0.49 * r, 0.25 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Soviet side turret grab rails along curved cheeks
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = Math.max(1.0, barrelStrokeW * 0.64);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-0.56 * r, side * 0.37 * r);
    ctx.lineTo(-0.10 * r, side * 0.48 * r);
    ctx.stroke();
  }

  // Thick rounded cast IS-2 front gun mantlet shield with coax boot & sight port
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.94;
  roundRectPath(ctx, 0.56 * r, -0.33 * r, 0.24 * r, 0.66 * r, r * 0.09);
  fillMidPlate();
  ctx.stroke();
  roundRectPath(ctx, 0.66 * r, -0.15 * r, 0.15 * r, 0.30 * r, r * 0.045);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.68 * r, -0.26 * r, 0.11 * r, 0.095 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.65 * r, 0.18 * r, 0.06 * r, 0.08 * r);

  // Forward-left loader's round hatch ring with split seam, ventilator dome & periscope cap
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(0.08 * r, -0.24 * r, 0.145 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.04 * r, -0.24 * r);
  ctx.lineTo(0.20 * r, -0.24 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.54);
  ctx.stroke();

  ctx.lineWidth = barrelStrokeW * 0.74;
  ctx.beginPath();
  ctx.arc(-0.18 * r, -0.28 * r, 0.072 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.beginPath();
  ctx.arc(0.24 * r, 0.16 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Commander's circular cupola on rear-right roof (-0.32r, +0.18r)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0.18 * r, 0.19 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0.18 * r, 0.13 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();

  // --- 360-Degree Top Commander Cupola Pintle Heavy MG Auto Turret (-0.32r, +0.18r) ---
  const topRelAngle = Math.atan2(
    Math.sin(cupolaAngle - (turretAngle || 0)),
    Math.cos(cupolaAngle - (turretAngle || 0))
  );
  ctx.save();
  ctx.translate(-0.32 * r, 0.18 * r);
  ctx.rotate(topRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - cupolaRecoilPx, -0.042 * r, 0.42 * r, 0.084 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - cupolaRecoilPx * 0.5, -0.07 * r, 0.27 * r, 0.14 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -0.055 * r - cupolaRecoilPx * 0.5, -0.18 * r, 0.145 * r, 0.10 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Kuznets (IS-2)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildIs2Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.06 } : { turretLighten: 0.06 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90) translate(-12, 0)">
        <rect x="-30.2" y="-22.6" width="60.0" height="9.1" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-30.2" y="13.5" width="60.0" height="9.1" rx="1.3" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-29.8" y="-22.1" width="59.0" height="7.7" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="-22.1" width="7.7" height="7.7" rx="1.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="2.9" y1="-21.6" x2="2.9" y2="-14.9" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="13.4" y1="-21.6" x2="13.4" y2="-14.9" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-12.0" y="-21.6" width="8.6" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.6" y1="-21.6" x2="-9.6" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.8" y1="-21.6" x2="-5.8" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-22.6" y="-21.6" width="9.1" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-20.0" y1="-21.6" x2="-20.0" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-16.0" y1="-21.6" x2="-16.0" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-29.8" y="14.4" width="59.0" height="7.7" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="14.4" width="7.7" height="7.7" rx="1.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="2.9" y1="14.9" x2="2.9" y2="21.6" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="13.4" y1="14.9" x2="13.4" y2="21.6" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-12.0" y="15.4" width="8.6" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.6" y1="15.4" x2="-9.6" y2="21.6" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.8" y1="15.4" x2="-5.8" y2="21.6" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-22.6" y="15.4" width="9.1" height="6.2" rx="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-20.0" y1="15.4" x2="-20.0" y2="21.6" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-16.0" y1="15.4" x2="-16.0" y2="21.6" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-30.7" y="-6.9" width="3.4" height="2.3" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-30.7" y="4.6" width="3.4" height="2.3" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="26.9" y="-8.7" width="2.9" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="26.9" y="6.6" width="2.9" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.3" y="-15.4" width="57.1" height="30.8" rx="1.1" fill="${hullDark}" stroke="${stroke}" stroke-width="1.8"/>
        <polygon points="-28.3,-15.4 20.2,-15.4 28.3,-10.6 28.3,10.6 20.2,15.4 -28.3,15.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <polygon points="15.4,-14.2 19.9,-14.2 27.1,-9.6 27.1,9.6 19.9,14.2 15.4,14.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="17.3" y="-3.6" width="5.3" height="7.2" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <rect x="21.1" y="-2.3" width="1.1" height="4.6" fill="#464a50"/>
        <circle cx="19.7" cy="-10.6" r="1.4" fill="#999999" stroke="#555555" stroke-width="0.9"/>
        <rect x="-27.4" y="-13.7" width="17.3" height="27.4" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="-13.4" cy="0" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="-13.4" cy="0" r="2.5" fill="${hullMid}" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-15.8" y1="0" x2="-11.0" y2="0" stroke="${stroke}" stroke-width="0.7"/>
        <line x1="-13.4" y1="-2.4" x2="-13.4" y2="2.4" stroke="${stroke}" stroke-width="0.7"/>
        <rect x="-25.9" y="-12.0" width="7.2" height="10.6" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-24.1" y1="-11.4" x2="-24.1" y2="-2.0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-22.3" y1="-11.4" x2="-22.3" y2="-2.0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-20.5" y1="-11.4" x2="-20.5" y2="-2.0" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-25.9" y="1.4" width="7.2" height="10.6" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-24.1" y1="2.0" x2="-24.1" y2="11.4" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-22.3" y1="2.0" x2="-22.3" y2="11.4" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-20.5" y1="2.0" x2="-20.5" y2="11.4" stroke="#383b40" stroke-width="0.8"/>
        <path d="M -21.1,-14.4 Q -30.2,0 -21.1,14.4" fill="none" stroke="#555555" stroke-width="1.5"/>
        <circle cx="1.9" cy="0" r="13.4" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <polygon points="18.2,-2.2 68.7,-1.6 68.7,1.6 18.2,2.2" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="16.3" y="-3.0" width="7.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="68.2" y="-3.1" width="7.2" height="6.2" rx="0.9" fill="#999999" stroke="#555555" stroke-width="1.7"/>
          <rect x="70.0" y="-2.4" width="1.3" height="4.8" fill="#555555"/>
          <rect x="72.4" y="-2.4" width="1.3" height="4.8" fill="#555555"/>
          <rect x="12.0" y="-5.9" width="10.6" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <g transform="translate(-19.7, 0) rotate(180)">
            <rect x="1.0" y="-1.1" width="7.2" height="2.2" rx="0.5" fill="#999999" stroke="#555555" stroke-width="1.2"/>
            <circle cx="0" cy="0" r="2.7" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          </g>
          <path d="M 14.9,-8.2 Q 9.1,-13.7 -1.4,-12.7 Q -13.4,-11.0 -19.2,-6.2 Q -21.1,0 -19.2,6.2 Q -13.4,11.0 -1.4,12.7 Q 9.1,13.7 14.9,8.2 Z" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M 11.8,-6.0 Q 6.7,-10.6 -1.4,-9.8 Q -11.0,-8.4 -15.8,-4.6 Q -17.3,0 -15.8,4.6 Q -11.0,8.4 -1.4,9.8 Q 6.7,10.6 11.8,6.0 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-13.4" y1="-8.9" x2="-2.4" y2="-11.5" stroke="#555555" stroke-width="1.1"/>
          <line x1="-13.4" y1="8.9" x2="-2.4" y2="11.5" stroke="#555555" stroke-width="1.1"/>
          <rect x="13.4" y="-7.9" width="5.8" height="15.8" rx="2.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.7"/>
          <rect x="15.8" y="-3.6" width="3.6" height="7.2" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="16.3" y="-6.2" width="2.6" height="2.3" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="15.6" y="4.3" width="1.4" height="1.9" fill="#464a50"/>
          <circle cx="1.9" cy="-5.8" r="3.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-1.0" y1="-5.8" x2="4.8" y2="-5.8" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="-4.3" cy="-6.7" r="1.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="5.8" cy="3.8" r="1.3" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <circle cx="-7.7" cy="4.3" r="4.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="-7.7" cy="4.3" r="3.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <g transform="translate(-7.7, 4.3)">
            <rect x="1.0" y="-1.0" width="10.1" height="2.0" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
            <rect x="-3.4" y="-1.7" width="6.5" height="3.4" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
            <rect x="-1.3" y="-4.3" width="3.5" height="2.4" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
            <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'is2');
}
