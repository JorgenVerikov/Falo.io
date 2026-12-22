import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Ironclad (T28 Super Heavy) turretless quad-track casemate tank top-down:
 * dual tracks per side (four tracks total), wide bolted armored side fenders with
 * folding rear lifting davits, low sloped casemate hull tapering to a recessed central
 * rounded gun mantlet, long fixed main cannon with broad double-baffle muzzle brake,
 * hull-front coaxial MG with thermal glow, twin driver periscope sights, forward-left
 * loader cupola, twin slatted rear engine deck grilles, and rear-right commander cupola
 * crowned by a 360-degree pintle-mounted heavy MG auto turret.
 */
export function drawT28Chassis(ctx, x, y, radius, angle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = Math.min(r * 0.36, Math.max(0, opts.mainRecoil || 0));
  const secondaryRecoilPx = Math.min(r * 0.14, Math.max(0, opts.secondaryRecoil || 0));
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (angle || 0);
  const cupolaRecoilPx = Math.min(r * 0.14, Math.max(0, opts.cupolaRecoil || 0));
  const coaxHeat = Math.max(0, Math.min(100, opts.coaxHeat || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const gunRelAngle = Number.isFinite(opts.gunAngle)
    ? Math.atan2(Math.sin(opts.gunAngle - (angle || 0)), Math.cos(opts.gunAngle - (angle || 0)))
    : 0;
  const strokeWidth = opts.strokeWidth || Math.max(2.0, Math.min(3.8, r * 0.068));
  const barrelStrokeW = Math.max(1.4, strokeWidth * 0.86);
  const centerVisual = Boolean(opts.centerVisual);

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
  const roofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.06), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.48);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.48);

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
  const { hx: bpHx, hy: bpHy } = BLUEPRINT_PROPORTIONS.t28;

  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(angle || 0);
  if (centerVisual) {
    rawCtx.translate(-0.72 * r, 0);
  }
  const hullCtx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx = hullCtx;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- 1. Quad Steel Tracks (two side-by-side pairs: outer + inner on each side) ---
  const trackRearX = -1.28 * r;
  const trackFrontX = 1.28 * r;
  const trackLen = trackFrontX - trackRearX;
  const drawTrackBand = (yTop, width, phasePx) => {
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW * 0.92;
    roundRectPath(ctx, trackRearX, yTop, trackLen, width, r * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.025, yTop + r * 0.025, trackLen - r * 0.05, width - r * 0.05, r * 0.025);
    ctx.clip();
    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.1, r * 0.044);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.02);
      ctx.lineTo(tx, yTop + width - r * 0.02);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Left pair
  drawTrackBand(-1.16 * r, 0.21 * r, trackOffsetL);
  drawTrackBand(-0.91 * r, 0.21 * r, trackOffsetL);
  // Right pair
  drawTrackBand(0.70 * r, 0.21 * r, trackOffsetR);
  drawTrackBand(0.95 * r, 0.21 * r, trackOffsetR);

  // Twin rear exhaust stubs & rear tow shackles protruding below rear armor beam
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.32 * r, side * 0.34 * r - 0.055 * r, 0.16 * r, 0.11 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.30 * r, side * 0.56 * r - 0.04 * r, 0.11 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // --- 2 & 3. Main Long Casemate Cannon (pivoted at elongated mantlet 0.76*bpHx) & Coax Heavy MG ---
  // Keep main gun at full unscaled crispness anchored on the elongated casemate mantlet.
  rawCtx.save();
  rawCtx.translate(0.76 * r * bpHx, 0);
  rawCtx.rotate(gunRelAngle);
  rawCtx.translate(-0.76 * r, 0);
  ctx = rawCtx;

  const gunBaseX = 0.84 * r - mainRecoilPx;
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  // Tapered main barrel tube
  ctx.beginPath();
  ctx.moveTo(gunBaseX, -0.095 * r);
  ctx.lineTo(gunBaseX + 1.54 * r, -0.068 * r);
  ctx.lineTo(gunBaseX + 1.54 * r, 0.068 * r);
  ctx.lineTo(gunBaseX, 0.095 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy recoil collar sleeve at mantlet exit
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX - 0.06 * r + mainRecoilPx * 0.45, -0.125 * r, 0.30 * r, 0.25 * r);
  ctx.fill();
  ctx.stroke();

  // Broad T28 double-baffle muzzle brake (2.36r .. 2.60r)
  const mbX = gunBaseX + 1.52 * r;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.125 * r, 0.24 * r, 0.25 * r, r * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.06 * r, -0.095 * r, 0.042 * r, 0.19 * r);
  ctx.fillRect(mbX + 0.14 * r, -0.095 * r, 0.042 * r, 0.19 * r);

  // Hull-front coaxial heavy MG (y = -0.22r, tip at 1.12r) with thermal heat glow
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
  ctx.rect(0.62 * r - secondaryRecoilPx, -0.26 * r, 0.50 * r, 0.08 * r);
  ctx.fill();
  ctx.stroke();

  rawCtx.restore();
  ctx = hullCtx;

  // --- 4. Wide Armored Outer Track Fenders / Skirts covering the Dual Track Pairs ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -1.14 * r : 0.62 * r;
    const fw = 0.52 * r;
    // Broad flat fender deck spanning both track strips
    roundRectPath(ctx, -1.24 * r, fy, 2.46 * r, fw, r * 0.06);
    fillMidPlate();
    ctx.stroke();

    // Angled front glacis track guard overhang & blackout headlight
    roundRectPath(ctx, 0.88 * r, fy, 0.36 * r, fw, r * 0.07);
    fillDarkPlate();
    ctx.stroke();
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.68;
    ctx.beginPath();
    ctx.arc(1.06 * r, side * 0.88 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);

    // Bolted side-skirt cross lines
    ctx.lineWidth = Math.max(0.85, barrelStrokeW * 0.58);
    ctx.beginPath();
    for (const sx of [-0.72, -0.22, 0.30]) {
      ctx.moveTo(sx * r, fy + r * 0.02);
      ctx.lineTo(sx * r, fy + fw - r * 0.02);
    }
    ctx.stroke();

    // Stowed maintenance boxes along the middle fenders
    ctx.lineWidth = barrelStrokeW * 0.72;
    const boxY = side < 0 ? -1.07 * r : 0.79 * r;
    roundRectPath(ctx, -0.58 * r, boxY, 0.36 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, -0.10 * r, boxY, 0.30 * r, 0.24 * r, r * 0.025);
    fillDarkPlate();
    ctx.stroke();

    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // Heavy front bow tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.76 * r, side * 0.46 * r - 0.04 * r, 0.12 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }

  // --- 5. Iconic Full-Width Low-Profile Sloped T28 Casemate Superstructure ---
  // Solid monolithic casemate armor extending all the way out over the dual tracks (-1.14r..+1.14r)
  ctx.fillStyle = resolveFill(hullMidFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.20 * r, -1.14 * r, 1.96 * r, 2.28 * r, r * 0.055);
  ctx.fill();
  ctx.stroke();

  // Sloped outer side armor wings connecting the flat roof edge (±0.58r) seamlessly down to the outer walls (±1.14r)
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.14 * r, side * 0.58 * r);
    ctx.lineTo(0.28 * r, side * 0.58 * r);
    ctx.lineTo(0.74 * r, side * 0.34 * r);
    ctx.lineTo(0.76 * r, side * 1.12 * r);
    ctx.lineTo(-1.18 * r, side * 1.12 * r);
    ctx.closePath();
    fillMidPlate();
    ctx.stroke();

    // Diagonal front-glacis slope crease sweeping from roof corner out to outer front fender lip (matches front blueprint)
    ctx.beginPath();
    ctx.moveTo(0.28 * r, side * 0.58 * r);
    ctx.lineTo(0.74 * r, side * 1.11 * r);
    ctx.stroke();

    // Re-draw stowed tool boxes seated cleanly on the wide sloped outer decks with clasp straps
    ctx.lineWidth = barrelStrokeW * 0.7;
    const boxY = side < 0 ? -1.07 * r : 0.83 * r;
    for (const [bx, bw] of [[-0.58, 0.36], [-0.10, 0.30]]) {
      roundRectPath(ctx, bx * r, boxY, bw * r, 0.24 * r, r * 0.025);
      fillDarkPlate();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((bx + bw * 0.5) * r, boxY + r * 0.025);
      ctx.lineTo((bx + bw * 0.5) * r, boxY + 0.215 * r);
      ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.46);
      ctx.stroke();
      ctx.lineWidth = barrelStrokeW * 0.7;
    }

    ctx.lineWidth = barrelStrokeW * 0.8;
  }

  // Flat central upper casemate roof deck plate (slopes straight out along the side wings)
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.moveTo(-1.14 * r, -0.58 * r);
  ctx.lineTo(0.28 * r, -0.58 * r);
  ctx.lineTo(0.70 * r, -0.34 * r);
  ctx.lineTo(0.70 * r, 0.34 * r);
  ctx.lineTo(0.28 * r, 0.58 * r);
  ctx.lineTo(-1.14 * r, 0.58 * r);
  ctx.closePath();
  ctx.fillStyle = resolveFill(roofFill);
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
  }

  // Inner casemate roof armor weld seam
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.58);
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.49 * r);
  ctx.lineTo(0.24 * r, -0.49 * r);
  ctx.lineTo(0.60 * r, -0.29 * r);
  ctx.lineTo(0.60 * r, 0.29 * r);
  ctx.lineTo(0.24 * r, 0.49 * r);
  ctx.lineTo(-0.46 * r, 0.49 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Heavy recessed cast rounded central T28 gun mantlet shield with coax boot & sight port
  ctx.lineWidth = strokeWidth * 0.94;
  ctx.beginPath();
  ctx.moveTo(0.60 * r, -0.27 * r);
  ctx.lineTo(0.84 * r, -0.27 * r);
  ctx.quadraticCurveTo(1.04 * r, -0.23 * r, 1.04 * r, 0);
  ctx.quadraticCurveTo(1.04 * r, 0.23 * r, 0.84 * r, 0.27 * r);
  ctx.lineTo(0.60 * r, 0.27 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  roundRectPath(ctx, 0.72 * r, -0.245 * r, 0.11 * r, 0.08 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.fillRect(0.74 * r, 0.145 * r, 0.085 * r, 0.068 * r);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);

  // Inner mantlet gun collar ring (pivots slightly with the barrel)
  rawCtx.save();
  rawCtx.translate(0.76 * r * bpHx, 0);
  rawCtx.rotate(gunRelAngle);
  rawCtx.translate(-0.76 * r, 0);
  ctx = rawCtx;
  ctx.beginPath();
  ctx.ellipse(0.86 * r, 0, 0.10 * r, 0.145 * r, 0, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  rawCtx.restore();
  ctx = hullCtx;

  // Twin armored oval driver/periscope sights on front-left glacis slope with visor slits
  ctx.lineWidth = barrelStrokeW * 0.76;
  for (const py of [-0.46 * r, -0.30 * r]) {
    ctx.beginPath();
    ctx.ellipse(0.38 * r, py, 0.08 * r, 0.062 * r, 0, 0, Math.PI * 2);
    fillDarkPlate();
    ctx.stroke();
    ctx.fillStyle = ventFill;
    ctx.fillRect(0.41 * r, py - 0.032 * r, 0.03 * r, 0.064 * r);
  }

  // Forward-left loader's circular hatch cupola (x = +0.16r, y = -0.34r) with split hinge
  ctx.beginPath();
  ctx.arc(0.16 * r, -0.34 * r, 0.16 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.16 * r, -0.34 * r, 0.105 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.06 * r, -0.34 * r);
  ctx.lineTo(0.26 * r, -0.34 * r);
  ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.5);
  ctx.stroke();

  // Twin iconic rectangular slatted rear engine deck cooling grilles separated by center divider
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -1.16 * r, -0.58 * r, 0.68 * r, 1.16 * r, r * 0.04);
  fillMidPlate();
  ctx.stroke();
  for (const gyTop of [-0.53 * r, 0.05 * r]) {
    const gx = -1.10 * r;
    const gw = 0.56 * r;
    const gh = 0.48 * r;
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
    ctx.lineWidth = Math.max(0.85, r * 0.026);
    ctx.stroke();
  }

  // Heavy rear transverse crane/engine bar and twin angled lifting davit arms
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.24 * r, -0.62 * r, 0.10 * r, 1.24 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1.12 * r, side * 0.62 * r);
    ctx.lineTo(-0.98 * r, side * 0.84 * r);
    ctx.lineTo(-0.88 * r, side * 0.82 * r);
    ctx.lineTo(-1.02 * r, side * 0.58 * r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // --- 6. Rear-Right Commander Cupola & 360-Degree Pintle Heavy MG Auto Turret (-0.17r, +0.28r) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.arc(-0.17 * r, 0.28 * r, 0.21 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.17 * r, 0.28 * r, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.31 * r, 0.28 * r);
  ctx.lineTo(-0.03 * r, 0.28 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.5);
  ctx.stroke();

  const topRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (angle || 0)),
    Math.cos(cupolaWorldAngle - (angle || 0))
  );
  ctx.save();
  ctx.translate(-0.17 * r, 0.28 * r);
  ctx.rotate(topRelAngle);
  // Heavy MG barrel
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.04 * r - cupolaRecoilPx, -0.044 * r, 0.44 * r, 0.088 * r, r * 0.018);
  ctx.fill();
  ctx.stroke();
  // Receiver body
  ctx.fillStyle = gunDarkFill;
  roundRectPath(ctx, -0.14 * r - cupolaRecoilPx * 0.5, -0.072 * r, 0.28 * r, 0.144 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  // Side ammo box
  roundRectPath(ctx, -0.06 * r - cupolaRecoilPx * 0.5, -0.185 * r, 0.15 * r, 0.105 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  // Pintle collar cap
  ctx.beginPath();
  ctx.arc(0, 0, 0.112 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Ironclad (T28 Super Heavy)
 * for Shop/UI cards, aligned straight upward.
 */
export function buildT28Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.06 } : { turretLighten: 0.06 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-30.7" y="-27.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="-21.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="16.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-30.7" y="22.8" width="61.4" height="5.0" rx="1.1" fill="#585c63" stroke="#383b40" stroke-width="1.8"/>
        <rect x="-31.7" y="-9.5" width="3.8" height="2.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-31.7" y="6.9" width="3.8" height="2.6" rx="0.7" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-31.2" y="-14.4" width="2.6" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-31.2" y="12.5" width="2.6" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <polygon points="20.2,-2.3 57.1,-1.6 57.1,1.6 20.2,2.3" fill="#999999" stroke="#555555" stroke-width="1.9"/>
        <rect x="18.7" y="-3.0" width="7.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
        <rect x="56.6" y="-3.0" width="5.8" height="6.0" rx="0.9" fill="#999999" stroke="#555555" stroke-width="1.6"/>
        <rect x="58.1" y="-2.3" width="1.0" height="4.6" fill="#555555"/>
        <rect x="60.0" y="-2.3" width="1.0" height="4.6" fill="#555555"/>
        <rect x="13.4" y="-6.2" width="11.5" height="1.9" fill="#999999" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.8" y="-27.4" width="59.0" height="12.5" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="21.1" y="-27.4" width="8.6" height="12.5" rx="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="25.4" cy="-21.1" r="1.3" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <line x1="-17.3" y1="-26.9" x2="-17.3" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.3" y1="-26.9" x2="-5.3" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="7.2" y1="-26.9" x2="7.2" y2="-15.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-29.8" y="14.9" width="59.0" height="12.5" rx="1.4" fill="${hullMid}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="21.1" y="14.9" width="8.6" height="12.5" rx="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="25.4" cy="21.1" r="1.3" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <line x1="-17.3" y1="15.4" x2="-17.3" y2="26.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="-5.3" y1="15.4" x2="-5.3" y2="26.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="7.2" y1="15.4" x2="7.2" y2="26.9" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="18.2" y="-12.0" width="2.9" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="18.2" y="10.1" width="2.9" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.8" y="-27.4" width="47.0" height="54.8" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="-27.4,-13.9 6.7,-13.9 17.8,-8.2 18.2,-26.9 -28.3,-26.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <polygon points="-27.4,13.9 6.7,13.9 17.8,8.2 18.2,26.9 -28.3,26.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="6.7" y1="-13.9" x2="17.8" y2="-26.6" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="6.7" y1="13.9" x2="17.8" y2="26.6" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-13.9" y="-25.7" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.6" y1="-25.1" x2="-9.6" y2="-20.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-2.4" y="-25.7" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="1.2" y1="-25.1" x2="1.2" y2="-20.5" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-13.9" y="19.9" width="8.6" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-9.6" y1="20.5" x2="-9.6" y2="25.1" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-2.4" y="19.9" width="7.2" height="5.8" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="1.2" y1="20.5" x2="1.2" y2="25.1" stroke="${stroke}" stroke-width="0.8"/>
        <polygon points="-27.4,-13.9 6.7,-13.9 16.8,-8.2 16.8,8.2 6.7,13.9 -27.4,13.9" fill="${turretRoof}" stroke="${stroke}" stroke-width="1.5"/>
        <polygon points="-11.0,-11.8 5.8,-11.8 14.4,-7.0 14.4,7.0 5.8,11.8 -11.0,11.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
        <path d="M 14.4,-6.5 L 20.2,-6.5 Q 25.0,-5.5 25.0,0 Q 25.0,5.5 20.2,6.5 L 14.4,6.5 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="1.9"/>
        <rect x="17.3" y="-5.9" width="2.6" height="1.9" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="17.8" y="3.5" width="2.0" height="1.6" fill="#464a50"/>
        <ellipse cx="20.6" cy="0" rx="2.4" ry="3.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <ellipse cx="9.1" cy="-11.0" rx="1.9" ry="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="9.8" y="-11.8" width="0.7" height="1.5" fill="#464a50"/>
        <ellipse cx="9.1" cy="-7.2" rx="1.9" ry="1.5" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="9.8" y="-8.0" width="0.7" height="1.5" fill="#464a50"/>
        <circle cx="3.8" cy="-8.2" r="3.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="3.8" cy="-8.2" r="2.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="1.4" y1="-8.2" x2="6.2" y2="-8.2" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-27.8" y="-13.9" width="16.3" height="27.8" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="-26.4" y="-12.7" width="13.4" height="11.5" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-24.2" y1="-12.1" x2="-24.2" y2="-1.8" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.9" y1="-12.1" x2="-21.9" y2="-1.8" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-19.7" y1="-12.1" x2="-19.7" y2="-1.8" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-17.5" y1="-12.1" x2="-17.5" y2="-1.8" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-15.2" y1="-12.1" x2="-15.2" y2="-1.8" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-26.4" y="1.2" width="13.4" height="11.5" rx="0.7" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-24.2" y1="1.8" x2="-24.2" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-21.9" y1="1.8" x2="-21.9" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-19.7" y1="1.8" x2="-19.7" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-17.5" y1="1.8" x2="-17.5" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-15.2" y1="1.8" x2="-15.2" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-29.8" y="-14.9" width="2.4" height="29.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <polygon points="-26.9,-14.9 -23.5,-20.2 -21.1,-19.7 -24.5,-13.9" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <polygon points="-26.9,14.9 -23.5,20.2 -21.1,19.7 -24.5,13.9" fill="#848484" stroke="#555555" stroke-width="1.2"/>
        <circle cx="-4.1" cy="6.7" r="5.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="-4.1" cy="6.7" r="3.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-7.4" y1="6.7" x2="-0.7" y2="6.7" stroke="${stroke}" stroke-width="0.8"/>
        <g transform="translate(-4.1, 6.7)">
          <rect x="1.0" y="-1.1" width="10.6" height="2.2" rx="0.4" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-3.4" y="-1.7" width="6.7" height="3.4" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
          <rect x="-1.4" y="-4.4" width="3.6" height="2.5" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.7" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 't28');
}
