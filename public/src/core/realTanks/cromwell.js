import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Cromwell ("Cavalier") British cruiser medium tank top-down in a clean,
 * bold Diep.io-meets-Otherworld geometric style matching the blueprint: wide boxy hull,
 * exposed front/rear track tips with stepped mid-hull side stowage lockers, front-left
 * bolted bow hull Besa auto MG, front-right driver's visor hood, twin front tow shackles,
 * rear engine bay hatches, full-width transverse rear radiator grille, boxy flat-sided
 * hexagonal bolted turret with straight flat front face, commander cupola & split loader
 * hatch, turret ventilator dome, 75mm QF cannon with flared muzzle brake, and coaxial MG.
 */
export function drawCromwellChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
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
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.cromwell;

  // =========================================================================
  // 1. BOXY CROMWELL CRUISER HULL, SIDE LOCKERS, BOW MG & REAR GRILLE
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trackRearX = -1.18 * r;
  const trackFrontX = 1.19 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.87 * r;
  const trackInnerY = 0.57 * r;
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

  // Twin subtle rear exhaust stubs & transom tow shackles tucked behind the rear transom
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -1.16 * r, side * 0.34 * r - 0.05 * r, 0.12 * r, 0.10 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -1.18 * r, side * 0.48 * r - 0.04 * r, 0.10 * r, 0.08 * r, r * 0.022);
    ctx.fill();
    ctx.stroke();
  }

  // Stepped British side fenders / mudguards with wide mid-hull segmented stowage lockers
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const fY = side < 0 ? -0.84 * r : 0.58 * r;
    roundRectPath(ctx, -1.04 * r, fY, 2.08 * r, 0.26 * r, r * 0.045);
    fillMidPlate();
    ctx.stroke();

    // Front mudguard slope seam
    ctx.beginPath();
    ctx.moveTo(0.80 * r, fY + r * 0.01);
    ctx.lineTo(0.80 * r, fY + 0.25 * r);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;

    // Raised split rectangular mid-hull stowage bins along each track guard
    const binY = side < 0 ? -0.82 * r : 0.60 * r;
    roundRectPath(ctx, -0.34 * r, binY, 0.44 * r, 0.22 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    roundRectPath(ctx, 0.14 * r, binY, 0.44 * r, 0.22 * r, r * 0.03);
    fillDarkPlate();
    ctx.stroke();
    // Stowage bin clasp straps
    ctx.beginPath();
    for (const cx of [-0.12, 0.36]) {
      ctx.moveTo(cx * r, binY + r * 0.01);
      ctx.lineTo(cx * r, binY + 0.21 * r);
    }
    ctx.lineWidth = Math.max(0.7, barrelStrokeW * 0.52);
    ctx.stroke();

    // Subtle tool/tow-cable detail bars & front mudguard blackout headlamp
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    roundRectPath(ctx, -0.92 * r, side < 0 ? -0.76 * r : 0.66 * r, 0.50 * r, 0.095 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0.92 * r, side * 0.71 * r, 0.05 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // --- Front-Left Bow Hull Ball-Mount Besa Auto MG (half tucked inside hull front) ---
  const bowRelAngle = Math.atan2(
    Math.sin(bowTurretAngle - (hullAngle || 0)),
    Math.cos(bowTurretAngle - (hullAngle || 0))
  );
  ctx.save();
  ctx.translate(1.10 * r, -0.27 * r);
  ctx.rotate(bowRelAngle);
  const bowRecoilShift = Math.min(r * 0.10, Math.max(0, bowRecoilPx));
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.84;
  ctx.beginPath();
  ctx.rect(0.04 * r - bowRecoilShift, -0.044 * r, 0.28 * r, 0.088 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.125 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main wide boxy Cromwell hull body
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, -1.12 * r, -0.60 * r, 2.22 * r, 1.20 * r, r * 0.045);
  ctx.fill();
  ctx.stroke();

  // Stepped flat front glacis & driver's apron plate
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.82 * r, -0.57 * r, 0.26 * r, 1.14 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Twin front towing shackle brackets
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.7;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.00 * r, side * 0.36 * r - 0.045 * r, 0.13 * r, 0.09 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // Starboard (right, +Y) front driver's flat visor hood & hatch
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, 0.54 * r, 0.10 * r, 0.28 * r, 0.36 * r, r * 0.035);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.68 * r, 0.11 * r);
  ctx.lineTo(0.68 * r, 0.45 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.82 * r, 0.19 * r);
  ctx.lineTo(0.82 * r, 0.37 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.2, barrelStrokeW * 0.85);
  ctx.stroke();

  // Port (left, -Y) front hull gunner hatch directly behind bow Besa mount
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, 0.54 * r, -0.44 * r, 0.26 * r, 0.30 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.67 * r, -0.43 * r);
  ctx.lineTo(0.67 * r, -0.15 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();

  // Recessed transverse air-intake deck directly behind the turret with louver slats
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -0.56 * r, -0.52 * r, 0.18 * r, 1.04 * r, r * 0.03);
  fillDarkPlate();
  ctx.stroke();
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.64;
  roundRectPath(ctx, -0.53 * r, -0.45 * r, 0.12 * r, 0.90 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 5; s++) {
    const sy = -0.45 * r + (0.90 * r * s) / 6;
    ctx.moveTo(-0.52 * r, sy);
    ctx.lineTo(-0.42 * r, sy);
  }
  ctx.lineWidth = Math.max(0.75, r * 0.022);
  ctx.stroke();

  // Bolted rear engine bay service hatches
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, -0.95 * r, -0.54 * r, 0.36 * r, 1.08 * r, r * 0.035);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.77 * r, -0.54 * r);
  ctx.lineTo(-0.77 * r, 0.54 * r);
  ctx.moveTo(-0.95 * r, -0.18 * r);
  ctx.lineTo(-0.59 * r, -0.18 * r);
  ctx.moveTo(-0.95 * r, 0.18 * r);
  ctx.lineTo(-0.59 * r, 0.18 * r);
  ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.62);
  ctx.stroke();

  // Twin engine-deck fuel filler caps
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(-0.86 * r, side * 0.36 * r, 0.044 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Iconic full-width transverse rear radiator louver grille along the transom
  const gx = -1.10 * r;
  const gy = -0.54 * r;
  const gw = 0.14 * r;
  const gh = 1.08 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.78;
  roundRectPath(ctx, gx, gy, gw, gh, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let s = 1; s <= 7; s++) {
    const sy = gy + (gh * s) / 8;
    ctx.moveTo(gx + 0.02 * r, sy);
    ctx.lineTo(gx + gw - 0.02 * r, sy);
  }
  ctx.lineWidth = Math.max(0.8, r * 0.024);
  ctx.stroke();

  // Dark turret ring seat
  ctx.beginPath();
  ctx.arc(0.08 * r, 0, 0.46 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. BOXY HEXAGONAL CROMWELL TURRET, 75MM QF, COAX MG & CUPOLA (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Centered 75mm QF Main Cannon (unscaled tip 2.02r -> 1.717r world) ---
  const recoilShift = Math.min(r * 0.30, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.38 * r - recoilShift;

  // Main 75mm barrel tube
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.20 * r, -0.064 * r, 1.44 * r, 0.128 * r);
  ctx.fill();
  ctx.stroke();

  // Signature flared British Cromwell muzzle brake / counterweight collar
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.moveTo(gunBaseX + 1.49 * r, -0.064 * r);
  ctx.lineTo(gunBaseX + 1.65 * r, -0.098 * r);
  ctx.lineTo(gunBaseX + 1.65 * r, 0.098 * r);
  ctx.lineTo(gunBaseX + 1.49 * r, 0.064 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Base recoil sleeve flush against flat turret front
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.105 * r, 0.22 * r, 0.21 * r);
  ctx.fill();
  ctx.stroke();

  // --- Coaxial Besa MG (left side / -Y, unscaled tip 0.88r -> 0.748r world) ---
  const coaxRecoil = Math.min(r * 0.11, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.38 * r - coaxRecoil;
  const coaxY = -0.115 * r;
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
  ctx.rect(coaxX, coaxY - 0.036 * r, 0.50 * r, 0.072 * r);
  ctx.fill();
  ctx.stroke();

  // Subtle side pistol/vision port nubs flanking the flat vertical turret walls
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, -0.14 * r, side * 0.46 * r - 0.04 * r, 0.14 * r, 0.08 * r, r * 0.025);
    ctx.fill();
    ctx.stroke();
  }

  // --- Boxy Flat-Sided Hexagonal Cromwell Turret with Straight Flat Front Face ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.38 * r, -0.35 * r);
  ctx.lineTo(-0.08 * r, -0.49 * r);
  ctx.lineTo(-0.46 * r, -0.38 * r);
  ctx.lineTo(-0.46 * r, 0.38 * r);
  ctx.lineTo(-0.08 * r, 0.49 * r);
  ctx.lineTo(0.38 * r, 0.35 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Flush full-width flat vertical front face armor strip & recessed mantlet collar
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.84;
  roundRectPath(ctx, 0.30 * r, -0.35 * r, 0.10 * r, 0.70 * r, r * 0.02);
  fillDarkPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.72;
  roundRectPath(ctx, 0.33 * r, -0.165 * r, 0.095 * r, 0.096 * r, r * 0.02);
  ctx.fill();
  ctx.stroke();

  // Gunner telescopic sight port opposite coaxial MG
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.62;
  roundRectPath(ctx, 0.33 * r, 0.095 * r, 0.055 * r, 0.08 * r, r * 0.015);
  ctx.fill();
  ctx.stroke();

  // Inner roof seam dividing side walls from the flat Cromwell roof deck
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.7;
  ctx.beginPath();
  ctx.moveTo(0.29 * r, -0.31 * r);
  ctx.lineTo(-0.08 * r, -0.41 * r);
  ctx.lineTo(-0.40 * r, -0.32 * r);
  ctx.lineTo(-0.40 * r, 0.32 * r);
  ctx.lineTo(-0.08 * r, 0.41 * r);
  ctx.lineTo(0.29 * r, 0.31 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // --- Signature Cromwell Roof Layout ---
  // Raised circular commander's cupola with split hatch seam (rear-left, -Y)
  const cupX = -0.18 * r;
  const cupY = -0.19 * r;
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.82;
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.165 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cupX, cupY, 0.115 * r, 0, Math.PI * 2);
  fillMidPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cupX, cupY - 0.112 * r);
  ctx.lineTo(cupX, cupY + 0.112 * r);
  ctx.stroke();

  // Twin-door rectangular loader's hatch (rear-right, +Y)
  roundRectPath(ctx, -0.30 * r, 0.05 * r, 0.25 * r, 0.27 * r, r * 0.025);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.175 * r, 0.055 * r);
  ctx.lineTo(-0.175 * r, 0.315 * r);
  ctx.stroke();

  // Forward raised round ventilator dome
  ctx.beginPath();
  ctx.arc(0.10 * r, -0.04 * r, 0.082 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Small twin forward roof periscope hoods & rear turret antenna/smoke bases
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 0.14 * r, side * 0.22 * r - 0.036 * r, 0.085 * r, 0.072 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-0.35 * r, side * 0.34 * r, 0.044 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Cromwell ("Cavalier")
 * for Shop/UI cards, aligned straight up (-90 deg) with spinning & gradient support.
 */
export function buildCromwellSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-26.0" y="-19.1" width="52.1" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-26.0" y="12.5" width="52.1" height="6.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-25.5" y="-8.6" width="2.6" height="2.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-25.5" y="6.4" width="2.6" height="2.2" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.1"/>
        <rect x="-26.0" y="-11.4" width="2.2" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-26.0" y="9.6" width="2.2" height="1.8" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-22.9" y="-18.5" width="45.8" height="5.7" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <rect x="-22.9" y="12.8" width="45.8" height="5.7" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="17.6" y1="-18.3" x2="17.6" y2="-13.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="17.6" y1="13.0" x2="17.6" y2="18.3" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-7.5" y="-18.0" width="9.7" height="4.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-2.6" y1="-17.8" x2="-2.6" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="3.1" y="-18.0" width="9.7" height="4.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="7.9" y1="-17.8" x2="7.9" y2="-13.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-7.5" y="13.2" width="9.7" height="4.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="-2.6" y1="13.4" x2="-2.6" y2="17.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="3.1" y="13.2" width="9.7" height="4.8" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="7.9" y1="13.4" x2="7.9" y2="17.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-20.2" y="-16.7" width="11.0" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-20.2" y="14.5" width="11.0" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="20.2" cy="-15.6" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <circle cx="20.2" cy="15.6" r="1.1" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <g transform="translate(24.2, -5.9)">
          <rect x="0.9" y="-1.0" width="6.2" height="2.0" fill="#999999" stroke="#555555" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.8" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        </g>
        <rect x="-24.6" y="-13.2" width="48.8" height="26.4" rx="1.0" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <rect x="18.0" y="-12.5" width="5.7" height="25.1" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.0" y="-8.9" width="2.9" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="22.0" y="6.9" width="2.9" height="2.0" rx="0.5" fill="#848484" stroke="#555555" stroke-width="1.0"/>
        <rect x="11.9" y="2.2" width="6.2" height="7.9" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="15.0" y1="2.4" x2="15.0" y2="9.9" stroke="${stroke}" stroke-width="0.8"/>
        <line x1="18.0" y1="4.2" x2="18.0" y2="8.1" stroke="#464a50" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="11.9" y="-9.7" width="5.7" height="6.6" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="14.7" y1="-9.5" x2="14.7" y2="-3.3" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-12.3" y="-11.4" width="4.0" height="22.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-11.7" y="-9.9" width="2.6" height="19.8" rx="0.4" fill="#464a50" stroke="#383b40" stroke-width="0.9"/>
        <line x1="-11.4" y1="-6.6" x2="-9.3" y2="-6.6" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-11.4" y1="-3.3" x2="-9.3" y2="-3.3" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-11.4" y1="0" x2="-9.3" y2="0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-11.4" y1="3.3" x2="-9.3" y2="3.3" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-11.4" y1="6.6" x2="-9.3" y2="6.6" stroke="#383b40" stroke-width="0.7"/>
        <rect x="-20.9" y="-11.9" width="7.9" height="23.8" rx="0.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.2"/>
        <line x1="-16.9" y1="-11.9" x2="-16.9" y2="11.9" stroke="${stroke}" stroke-width="0.85"/>
        <line x1="-20.9" y1="-4.0" x2="-13.0" y2="-4.0" stroke="${stroke}" stroke-width="0.85"/>
        <line x1="-20.9" y1="4.0" x2="-13.0" y2="4.0" stroke="${stroke}" stroke-width="0.85"/>
        <circle cx="-18.9" cy="-7.9" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <circle cx="-18.9" cy="7.9" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        <rect x="-24.2" y="-11.9" width="3.1" height="23.8" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-23.8" y1="-8.9" x2="-21.5" y2="-8.9" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="-5.9" x2="-21.5" y2="-5.9" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="-3.0" x2="-21.5" y2="-3.0" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="0" x2="-21.5" y2="0" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="3.0" x2="-21.5" y2="3.0" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="5.9" x2="-21.5" y2="5.9" stroke="#383b40" stroke-width="0.75"/>
        <line x1="-23.8" y1="8.9" x2="-21.5" y2="8.9" stroke="#383b40" stroke-width="0.75"/>
        <circle cx="1.8" cy="0" r="10.1" fill="#464a50" stroke="#383b40" stroke-width="1.5"/>
        <g transform="rotate(0)">
          <rect x="12.8" y="-1.4" width="31.7" height="2.8" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <polygon points="41.1,-1.4 44.7,-2.2 44.7,2.2 41.1,1.4" fill="#848484" stroke="#555555" stroke-width="1.4"/>
          <rect x="8.4" y="-2.3" width="4.8" height="4.6" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="8.4" y="-3.3" width="11.0" height="1.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-3.1" y="-11.0" width="3.1" height="1.8" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <rect x="-3.1" y="9.2" width="3.1" height="1.8" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
          <polygon points="8.4,-7.7 -1.8,-10.8 -10.1,-8.4 -10.1,8.4 -1.8,10.8 8.4,7.7" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="6.6" y="-7.7" width="2.2" height="15.4" rx="0.4" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
          <polygon points="6.4,-6.8 -1.8,-9.0 -8.8,-7.0 -8.8,7.0 -1.8,9.0 6.4,6.8" fill="${hullMid}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="7.3" y="-3.6" width="2.1" height="2.1" rx="0.4" fill="#848484" stroke="#555555" stroke-width="1.1"/>
          <rect x="7.3" y="2.1" width="1.2" height="1.8" rx="0.3" fill="#464a50" stroke="#383b40" stroke-width="0.8"/>
          <circle cx="-4.0" cy="-4.2" r="3.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="-4.0" cy="-4.2" r="2.5" fill="${hullMid}" stroke="${stroke}" stroke-width="1.0"/>
          <line x1="-4.0" y1="-6.6" x2="-4.0" y2="-1.8" stroke="${stroke}" stroke-width="0.9"/>
          <rect x="-6.6" y="1.1" width="5.5" height="5.9" rx="0.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
          <line x1="-3.9" y1="1.2" x2="-3.9" y2="6.9" stroke="${stroke}" stroke-width="0.9"/>
          <circle cx="2.2" cy="-0.9" r="1.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
          <rect x="3.1" y="-5.6" width="1.9" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <rect x="3.1" y="4.0" width="1.9" height="1.6" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="-7.7" cy="-7.5" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
          <circle cx="-7.7" cy="7.5" r="1.0" fill="#848484" stroke="#555555" stroke-width="0.8"/>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'cromwell');
}
