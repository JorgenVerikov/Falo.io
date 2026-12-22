import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Panzer III Ausf. L/M top-down in a clean, bold Diep.io geometric
 * style matching Tiger: narrow-medium outer tracks, boxy hull with twin rear
 * vents, angular chamfered central turret, rear stowage bin, circular cupola,
 * spaced front mantlet bar, long centered main cannon, and coaxial MG.
 */
export function drawPanzer3Chassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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

  // Classic Diep.io barrel & hardware palette (matching Tiger)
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

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.2);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.2);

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
  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.panzer3;

  // 1. BOXY PANZER III HULL & OUTER TRACKS (rotated by hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.20 * r;
  const hullFrontX = 1.12 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.72 * r;
  const trackRearX = -1.26 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.90 * r;
  const trackInnerY = 0.62 * r;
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

  // Twin protruding rear exhaust pipes
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, hullRearX - 0.15 * r, side * 0.36 * r - 0.062 * r, 0.21 * r, 0.124 * r, r * 0.03);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Full-length side track covers / fenders (Stahlfuchs / Panzer III)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  const p3FenderOuterY = 0.86 * r;
  const p3FenderRearX = -1.23 * r;
  const p3FenderFrontX = 1.21 * r;
  const p3FenderW = p3FenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -p3FenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, p3FenderRearX, fy, p3FenderFrontX - p3FenderRearX, p3FenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Dark hinged front mudguard flap
    roundRectPath(ctx, 0.99 * r, side < 0 ? -0.855 * r : (hullHalfW - 0.02 * r), 0.21 * r, p3FenderW - r * 0.025, r * 0.04);
    fillDarkPlate();
    ctx.stroke();

    // Fender bracing ribs / tool clamps
    ctx.beginPath();
    for (const sx of [-0.94, -0.56, -0.18, 0.20, 0.58]) {
      ctx.moveTo(sx * r, side < 0 ? -p3FenderOuterY : p3FenderOuterY);
      ctx.lineTo(sx * r, side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r));
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
    ctx.stroke();

    // Rear fender mudguard & pioneer tool rack / blackout lamp
    ctx.lineWidth = barrelStrokeW * 0.78;
    roundRectPath(ctx, -1.21 * r, side < 0 ? -0.855 * r : (hullHalfW - 0.02 * r), 0.16 * r, p3FenderW - r * 0.025, r * 0.035);
    fillDarkPlate();
    ctx.stroke();

    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    roundRectPath(ctx, -0.46 * r, side < 0 ? -0.84 * r : 0.75 * r, 0.78 * r, 0.08 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.84;
  }

  // --- Forward Bow Hull Ball-Mount Auto Cannon (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.12 * r, 0.34 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(0.05 * r - bowRecoilShift, -0.052 * r, 0.30 * r, 0.104 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.135 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main player-colored hull
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.065);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis band & lower transmission plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, 0.84 * r, -hullHalfW + r * 0.03, 0.26 * r, hullHalfW * 2 - r * 0.06, r * 0.04);
  fillMidPlate();
  ctx.stroke();

  // Twin front tow shackles & Notek blackout lamp on port fender brow
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.08 * r, side * 0.48 * r - 0.038 * r, 0.09 * r, 0.076 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0.92 * r, -0.58 * r, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Driver's armored visor slit ahead of the port hatch
  ctx.beginPath();
  ctx.moveTo(0.90 * r, -0.44 * r);
  ctx.lineTo(0.90 * r, -0.22 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.4, barrelStrokeW * 0.92);
  ctx.stroke();

  // Twin front driver / radio operator hatches with split hinge seams
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const hy = side * 0.33 * r - 0.11 * r;
    roundRectPath(ctx, 0.50 * r, hy, 0.22 * r, 0.22 * r, r * 0.05);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.61 * r, hy + 0.02 * r);
    ctx.lineTo(0.61 * r, hy + 0.20 * r);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Forward hull periscope mounts across the glacis edge
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.6;
  for (const py of [-0.30, -0.08, 0.12]) {
    ctx.beginPath();
    ctx.arc(0.86 * r, py * r, 0.036 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Raised fighting compartment deck (subtle mid shade)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -0.56 * r, -0.62 * r, 1.00 * r, 1.24 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Rear engine deck plate with spare track strip along rear transom
  roundRectPath(ctx, -1.14 * r, -0.64 * r, 0.56 * r, 1.28 * r, r * 0.05);
  fillMidPlate();
  ctx.stroke();

  // Twin rear engine louver vents with denser slats
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const vy = side < 0 ? -0.60 * r : 0.32 * r;
    roundRectPath(ctx, -1.08 * r, vy, 0.38 * r, 0.28 * r, r * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 3; i++) {
      const ly = vy + (0.28 * r * i) / 4;
      ctx.moveTo(-1.05 * r, ly);
      ctx.lineTo(-0.73 * r, ly);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.023);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Center rear engine access hatch with center split seam & lifting caps
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.8;
  roundRectPath(ctx, -1.02 * r, -0.18 * r, 0.34 * r, 0.36 * r, r * 0.04);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.85 * r, -0.17 * r);
  ctx.lineTo(-0.85 * r, 0.17 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin small circular rear cooling caps & tow ring
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.94 * r, side * 0.095 * r, 0.036 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-1.09 * r, 0, 0.052 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle dark turret ring collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.56 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. INDEPENDENT ROTATING PANZER III TURRET & LONG MAIN GUN (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Long Centered Main Cannon (blueprint L/60 overhang) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.44 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Main barrel tube (subtle taper)
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 0.24 * r, -0.062 * r);
  ctx.lineTo(gunBaseX + 1.74 * r, -0.052 * r);
  ctx.lineTo(gunBaseX + 1.74 * r, 0.052 * r);
  ctx.lineTo(gunBaseX + 0.24 * r, 0.062 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Recoil collar sleeve & muzzle collar ring
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.095 * r, 0.28 * r, 0.19 * r);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(gunBaseX + 1.66 * r, -0.068 * r, 0.08 * r, 0.136 * r);
  ctx.strokeRect(gunBaseX + 1.66 * r, -0.068 * r, 0.08 * r, 0.136 * r);

  // --- Coaxial MG (right side / +Y, tip at 0.88r matching config) ---
  const coaxRecoil = Math.min(r * 0.12, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.44 * r - coaxRecoil;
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
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.44 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // --- Rear Rounded Stowage Bin (Rommelkiste with panel seams) ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(-0.46 * r, -0.32 * r);
  ctx.lineTo(-0.80 * r, -0.26 * r);
  ctx.quadraticCurveTo(-0.88 * r, 0, -0.80 * r, 0.26 * r);
  ctx.lineTo(-0.46 * r, 0.32 * r);
  ctx.closePath();
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.82 * r, -0.09 * r);
  ctx.lineTo(-0.49 * r, -0.10 * r);
  ctx.moveTo(-0.82 * r, 0.09 * r);
  ctx.lineTo(-0.49 * r, 0.10 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Twin front-cheek smoke-discharger brackets
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(0.30 * r, side * 0.45 * r);
    ctx.rotate(side * 0.44);
    roundRectPath(ctx, -0.08 * r, -0.04 * r, 0.16 * r, 0.08 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- Angular Chamfered Panzer III Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.44 * r, -0.34 * r);
  ctx.lineTo(0.10 * r, -0.52 * r);
  ctx.lineTo(-0.34 * r, -0.38 * r);
  ctx.lineTo(-0.48 * r, -0.28 * r);
  ctx.lineTo(-0.48 * r, 0.28 * r);
  ctx.lineTo(-0.34 * r, 0.38 * r);
  ctx.lineTo(0.10 * r, 0.52 * r);
  ctx.lineTo(0.44 * r, 0.34 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner chamfered turret roof weld seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.62;
  ctx.beginPath();
  ctx.moveTo(0.37 * r, -0.28 * r);
  ctx.lineTo(0.08 * r, -0.43 * r);
  ctx.lineTo(-0.31 * r, -0.31 * r);
  ctx.lineTo(-0.42 * r, -0.22 * r);
  ctx.lineTo(-0.42 * r, 0.22 * r);
  ctx.lineTo(-0.31 * r, 0.31 * r);
  ctx.lineTo(0.08 * r, 0.43 * r);
  ctx.lineTo(0.37 * r, 0.28 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Prominent Circular Rear Commander's Cupola with Split Hatch & Vision Blocks ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0, 0.21 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.32 * r, 0, 0.145 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.32 * r, -0.14 * r);
  ctx.lineTo(-0.32 * r, 0.14 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // --- Small Forward Turret Roof Hatch, Vent Dome & Periscopes ---
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.beginPath();
  ctx.arc(0.08 * r, 0.21 * r, 0.10 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.14 * r, -0.02 * r, 0.064 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.58;
  for (const [px, py] of [[0.14, -0.24], [-0.08, -0.34], [-0.08, 0.34]]) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, 0.036 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- Wide Spaced-Armor Front Gun Mantlet Bar with Vision Slots & Coaxial Boot ---
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  roundRectPath(ctx, 0.42 * r, -0.42 * r, 0.14 * r, 0.84 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.44 * r, 0.095 * r, 0.13 * r, 0.09 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ventFill;
  for (const side of [-1, 1]) {
    ctx.fillRect(0.45 * r, side * 0.25 * r - 0.065 * r, 0.075 * r, 0.13 * r);
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Panzer III
 * for Shop/UI cards, facing 180 degrees from the old default orientation.
 */
export function buildPanzer3Svg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra ? { ...extra, turretLighten: 0.05 } : { turretLighten: 0.05 });
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-29.7" y="-9.3" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-29.7" y="6.6" width="4.6" height="2.7" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-27.7" y="-19.8" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.7" y="13.6" width="55.0" height="6.2" rx="1.4" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-27.1" y="-18.9" width="53.7" height="4.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.8" y="-18.8" width="4.6" height="3.5" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-26.6" y="-18.8" width="3.5" height="3.5" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-20.7" y1="-18.7" x2="-20.7" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-12.3" y1="-18.7" x2="-12.3" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-4.0" y1="-18.7" x2="-4.0" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="4.4" y1="-18.7" x2="4.4" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="12.8" y1="-18.7" x2="12.8" y2="-15.1" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-10.1" y="-18.3" width="17.2" height="1.8" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-27.1" y="14.9" width="53.7" height="4.0" rx="1.1" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="21.8" y="15.3" width="4.6" height="3.5" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-26.6" y="15.3" width="3.5" height="3.5" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-20.7" y1="15.1" x2="-20.7" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-12.3" y1="15.1" x2="-12.3" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-4.0" y1="15.1" x2="-4.0" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="4.4" y1="15.1" x2="4.4" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="12.8" y1="15.1" x2="12.8" y2="18.7" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-10.1" y="16.5" width="17.2" height="1.8" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(24.6, 7.5)">
          <rect x="1.1" y="-1.1" width="6.6" height="2.2" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="3.0" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <rect x="-26.4" y="-15.8" width="51.0" height="31.6" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.5" y="-15.2" width="5.7" height="30.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="23.8" y="-11.4" width="2.0" height="1.7" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="23.8" y="9.7" width="2.0" height="1.7" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="20.2" cy="-12.8" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <line x1="19.8" y1="-9.7" x2="19.8" y2="-4.8" stroke="#464a50" stroke-width="1.4"/>
        <rect x="11.0" y="-9.7" width="4.8" height="4.8" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="13.4" y1="-9.4" x2="13.4" y2="-5.2" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="11.0" y="4.9" width="4.8" height="4.8" rx="1.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="13.4" y1="5.2" x2="13.4" y2="9.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-12.3" y="-13.6" width="22.0" height="27.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
        <rect x="-25.1" y="-14.1" width="12.3" height="28.2" rx="1.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-23.8" y="-13.2" width="8.4" height="6.2" rx="0.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-23.2" y1="-11.1" x2="-16.0" y2="-11.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-23.2" y1="-9.1" x2="-16.0" y2="-9.1" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-23.8" y="7.0" width="8.4" height="6.2" rx="0.9" fill="#464a50" stroke="#383b40" stroke-width="1.4"/>
        <line x1="-23.2" y1="9.1" x2="-16.0" y2="9.1" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-23.2" y1="11.1" x2="-16.0" y2="11.1" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-22.4" y="-4.0" width="7.5" height="7.9" rx="0.9" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-18.7" y1="-3.7" x2="-18.7" y2="3.7" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-24.0" cy="0" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <circle cx="0" cy="0" r="12.3" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="rotate(0)">
          <rect x="15.0" y="-1.3" width="33.0" height="2.6" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="46.2" y="-1.6" width="1.9" height="3.2" fill="#848484" stroke="#555555" stroke-width="1.0"/>
          <rect x="9.7" y="-2.1" width="6.2" height="4.2" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="9.7" y="2.2" width="9.7" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.4"/>
          <path d="M -10.1,-7.0 L -17.6,-5.7 Q -19.4,0 -17.6,5.7 L -10.1,7.0 Z" fill="${hullDark}" stroke="${stroke}" stroke-width="2.0"/>
          <line x1="-18.0" y1="-2.0" x2="-10.8" y2="-2.2" stroke="${stroke}" stroke-width="0.85"/>
          <line x1="-18.0" y1="2.0" x2="-10.8" y2="2.2" stroke="${stroke}" stroke-width="0.85"/>
          <rect x="4.8" y="-11.0" width="3.6" height="1.8" rx="0.5" transform="rotate(25 6.6 -10.1)" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="4.8" y="9.2" width="3.6" height="1.8" rx="0.5" transform="rotate(-25 6.6 10.1)" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <polygon points="9.7,-7.5 2.2,-11.4 -7.5,-8.4 -10.6,-6.2 -10.6,6.2 -7.5,8.4 2.2,11.4 9.7,7.5" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.3"/>
          <polygon points="8.1,-6.2 1.8,-9.5 -6.8,-6.8 -9.2,-4.8 -9.2,4.8 -6.8,6.8 1.8,9.5 8.1,6.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <circle cx="-7.0" cy="0" r="4.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="-7.0" cy="0" r="3.2" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="-7.0" y1="-3.1" x2="-7.0" y2="3.1" stroke="${stroke}" stroke-width="0.85"/>
          <circle cx="1.8" cy="4.6" r="2.2" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="3.1" cy="-0.4" r="1.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="9.2" y="-9.2" width="3.1" height="18.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="9.6" y="2.1" width="2.9" height="2.0" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="9.9" y="-6.9" width="1.7" height="2.9" fill="#464a50"/>
          <rect x="9.9" y="4.0" width="1.7" height="2.9" fill="#464a50"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'panzer3');
}
