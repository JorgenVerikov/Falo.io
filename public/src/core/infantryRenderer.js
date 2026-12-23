/**
 * FALO SURVIVAL - INFANTRY RENDERER
 * Top-down circular-body infantry with:
 * - Rounded D-shaped / pebble boots driven by procedural world-space IK foot-planting gait
 * - Right-shouldered dark rifle barrel (soldier stance)
 * - Two smaller outlined circular hands gripping the rifle
 * Used across live canvas gameplay (SP & Co-op), Glossary preview canvas, and SVG card icons.
 */

function clamp(v, min, max) {
  return v < min ? min : (v > max ? max : v);
}

function normalizeAngle(a) {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function lerpAngle(a, b, t) {
  return a + normalizeAngle(b - a) * clamp(t, 0, 1);
}

function smoothStep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Draw a capsule / rounded-tip rifle silhouette along +X in local infantry coordinates.
 * Local coordinates assume the infantry unit is centered at (0, 0) facing +X.
 */
function traceRiflePath(ctx, startX, endX, backHalfW, frontHalfW, yOffset) {
  const len = Math.max(2, endX - startX);
  const tipR = Math.min(frontHalfW, len * 0.25);
  const buttR = Math.min(backHalfW, len * 0.25);

  ctx.beginPath();
  ctx.moveTo(startX + buttR, yOffset - backHalfW);
  ctx.lineTo(endX - tipR, yOffset - frontHalfW);
  ctx.quadraticCurveTo(endX, yOffset - frontHalfW, endX, yOffset);
  ctx.quadraticCurveTo(endX, yOffset + frontHalfW, endX - tipR, yOffset + frontHalfW);
  ctx.lineTo(startX + buttR, yOffset + backHalfW);
  ctx.quadraticCurveTo(startX, yOffset + backHalfW, startX, yOffset);
  ctx.quadraticCurveTo(startX, yOffset - backHalfW, startX + buttR, yOffset - backHalfW);
  ctx.closePath();
}

/**
 * Trace a chunky rounded D-shaped / pebble boot facing +X centered near (0, 0).
 * Slightly narrower rounded toe forward (+X), wider flat-curved heel back (-X).
 */
function traceFootPath(ctx, len, halfW) {
  const backX = -len * 0.44;
  const frontX = len * 0.56;
  const heelW = halfW * 1.04;
  const toeW = halfW * 0.78;
  const sideControlX = len * 0.14;

  ctx.beginPath();
  // Start at top-rear corner (left side of heel)
  ctx.moveTo(backX + len * 0.16, -heelW);
  // Left outer curve sweeping toward narrower rounded toe
  ctx.bezierCurveTo(
    sideControlX, -heelW * 0.96,
    frontX, -toeW * 1.06,
    frontX, 0
  );
  // Right outer curve sweeping back toward wider rounded heel
  ctx.bezierCurveTo(
    frontX, toeW * 1.06,
    sideControlX, heelW * 0.96,
    backX + len * 0.16, heelW
  );
  // Soft flat-curved heel across the rear edge
  ctx.bezierCurveTo(
    backX - len * 0.04, heelW * 0.94,
    backX - len * 0.04, -heelW * 0.94,
    backX + len * 0.16, -heelW
  );
  ctx.closePath();
}

/**
 * Compute world-space rest (hip-projected) position for left (-1) or right (+1) foot.
 */
function computeRestFootWorld(unitX, unitY, radius, headingAngle, side, forwardBias = 0) {
  const stanceHalfW = radius * 0.66;
  const fwdX = Math.cos(headingAngle);
  const fwdY = Math.sin(headingAngle);
  const rightX = -fwdY;
  const rightY = fwdX;
  const fwdOffset = forwardBias * radius;
  return {
    x: unitX + rightX * (stanceHalfW * side) + fwdX * fwdOffset,
    y: unitY + rightY * (stanceHalfW * side) + fwdY * fwdOffset
  };
}

/**
 * Create a persistent world-space IK foot state object for one infantry unit.
 */
export function createInfantryFootState() {
  return {
    initialized: false,
    lastX: 0,
    lastY: 0,
    lastTimeMs: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    strideAngle: 0,
    lastStepSide: 1,
    feet: [
      {
        side: -1,
        x: 0,
        y: 0,
        angle: 0,
        stepping: false,
        progress: 0,
        duration: 0.16,
        startX: 0,
        startY: 0,
        startAngle: 0,
        targetX: 0,
        targetY: 0,
        targetAngle: 0,
        lift: 0
      },
      {
        side: 1,
        x: 0,
        y: 0,
        angle: 0,
        stepping: false,
        progress: 0,
        duration: 0.16,
        startX: 0,
        startY: 0,
        startAngle: 0,
        targetX: 0,
        targetY: 0,
        targetAngle: 0,
        lift: 0
      }
    ]
  };
}

function snapInfantryFeet(state, x, y, r, angle) {
  state.initialized = true;
  state.lastX = x;
  state.lastY = y;
  state.vx = 0;
  state.vy = 0;
  state.speed = 0;
  state.strideAngle = angle || 0;
  for (let i = 0; i < 2; i++) {
    const f = state.feet[i];
    const rest = computeRestFootWorld(x, y, r, state.strideAngle, f.side, f.side === -1 ? 0.36 : -0.30);
    f.x = rest.x;
    f.y = rest.y;
    f.angle = state.strideAngle;
    f.stepping = false;
    f.progress = 0;
    f.startX = rest.x;
    f.startY = rest.y;
    f.startAngle = state.strideAngle;
    f.targetX = rest.x;
    f.targetY = rest.y;
    f.targetAngle = state.strideAngle;
    f.lift = 0;
  }
}

/**
 * Advance procedural world-space IK foot-planting gait for an infantry unit.
 * Grounded feet stay planted at exact world coordinates while the body moves over them;
 * when a foot lags behind its rest socket, it lifts and steps ahead of the velocity vector.
 */
export function updateInfantryFootIK(state, x, y, radius, facingAngle, dt, vxOverride = null, vyOverride = null) {
  if (!state) return;
  const r = Math.max(2, radius || 10);
  const safeDt = clamp(Number.isFinite(dt) ? dt : 1 / 60, 0, 0.1);
  const face = Number.isFinite(facingAngle) ? facingAngle : 0;

  if (!state.initialized) {
    snapInfantryFeet(state, x, y, r, face);
    return;
  }

  const dx = x - state.lastX;
  const dy = y - state.lastY;
  const jumpDist = Math.hypot(dx, dy);

  // Teleport / respawn guard so feet never stretch across the map
  if (jumpDist > r * 7) {
    snapInfantryFeet(state, x, y, r, face);
    return;
  }

  let rawVx = 0;
  let rawVy = 0;
  if (Number.isFinite(vxOverride) && Number.isFinite(vyOverride)) {
    rawVx = vxOverride;
    rawVy = vyOverride;
  } else if (safeDt > 0.0001) {
    rawVx = dx / safeDt;
    rawVy = dy / safeDt;
  }

  const velBlend = clamp(safeDt * 14, 0, 1);
  state.vx += (rawVx - state.vx) * velBlend;
  state.vy += (rawVy - state.vy) * velBlend;
  state.speed = Math.hypot(state.vx, state.vy);
  state.lastX = x;
  state.lastY = y;

  const isMoving = state.speed > r * 1.1;
  if (isMoving) {
    const moveAngle = Math.atan2(state.vy, state.vx);
    state.strideAngle = lerpAngle(state.strideAngle, moveAngle, clamp(safeDt * 11, 0, 1));
  } else {
    state.strideAngle = lerpAngle(state.strideAngle, face, clamp(safeDt * 6, 0, 1));
  }

  const dirX = isMoving ? state.vx / state.speed : Math.cos(state.strideAngle);
  const dirY = isMoving ? state.vy / state.speed : Math.sin(state.strideAngle);

  // Forward reach ahead of the body where every stepping boot visibly plants down (world-locked on touchdown)
  const frontStepReach = isMoving ? r * 1.15 : 0;
  const stepTriggerDist = isMoving ? r * 0.85 : r * 0.38;
  const emergencyDist = r * 2.25;
  const stepDuration = isMoving
    ? clamp((r * 1.00) / Math.max(r * 3.5, state.speed), 0.11, 0.22)
    : 0.16;

  // 1. Advance currently stepping feet along smooth parabolic arcs.
  // While airborne (swing phase), the landing target tracks the moving body's forward step spot
  // so the boot ALWAYS lands cleanly in front of the body; once planted, it locks to world space.
  for (let i = 0; i < 2; i++) {
    const f = state.feet[i];
    if (!f.stepping) {
      f.lift = 0;
      continue;
    }
    const idleBias = isMoving ? 0 : (f.side === -1 ? 0.32 : -0.26);
    const liveRest = computeRestFootWorld(x, y, r, state.strideAngle, f.side, idleBias);
    f.targetX = liveRest.x + dirX * frontStepReach;
    f.targetY = liveRest.y + dirY * frontStepReach;
    f.targetAngle = state.strideAngle;

    f.progress += safeDt / Math.max(0.08, f.duration);
    if (f.progress >= 1) {
      f.x = f.targetX;
      f.y = f.targetY;
      f.angle = f.targetAngle;
      f.stepping = false;
      f.progress = 0;
      f.lift = 0;
      state.lastStepSide = f.side;
    } else {
      const e = smoothStep(f.progress);
      f.x = f.startX + (f.targetX - f.startX) * e;
      f.y = f.startY + (f.targetY - f.startY) * e;
      f.angle = lerpAngle(f.startAngle, f.targetAngle, e);
      f.lift = Math.sin(f.progress * Math.PI);
    }
  }

  // 2. Check which grounded foot has trailed behind and needs to lift and step forward
  let bestIdx = -1;
  let bestErr = -1;
  const anyStepping = state.feet[0].stepping || state.feet[1].stepping;

  for (let i = 0; i < 2; i++) {
    const f = state.feet[i];
    if (f.stepping) continue;
    const idleBias = isMoving ? 0 : (f.side === -1 ? 0.32 : -0.26);
    const rest = computeRestFootWorld(x, y, r, state.strideAngle, f.side, idleBias);
    const err = Math.hypot(rest.x - f.x, rest.y - f.y);
    const angleErr = Math.abs(normalizeAngle(state.strideAngle - f.angle));
    // Trigger once foot lags behind the body (dot < 0 when moving) or drifts past trigger radius
    const behindAmt = isMoving ? -((f.x - rest.x) * dirX + (f.y - rest.y) * dirY) : err;
    const triggerNow = err > emergencyDist || (!anyStepping && (behindAmt > stepTriggerDist || (!isMoving && (err > stepTriggerDist || angleErr > 0.75))));
    if (!triggerNow) continue;

    // Favor alternating feet so they never shuffle the same boot twice in a row
    const altBonus = f.side !== state.lastStepSide ? r * 0.28 : 0;
    const score = Math.max(err, behindAmt) + altBonus + (angleErr * r * 0.12);
    if (score > bestErr) {
      bestErr = score;
      bestIdx = i;
    }
  }

  if (bestIdx >= 0) {
    const f = state.feet[bestIdx];
    const idleBias = isMoving ? 0 : (f.side === -1 ? 0.32 : -0.26);
    const rest = computeRestFootWorld(x, y, r, state.strideAngle, f.side, idleBias);
    f.stepping = true;
    f.progress = 0;
    f.duration = stepDuration;
    f.startX = f.x;
    f.startY = f.y;
    f.startAngle = f.angle;
    f.targetX = rest.x + dirX * frontStepReach;
    f.targetY = rest.y + dirY * frontStepReach;
    f.targetAngle = state.strideAngle;
    f.lift = 0;
  }

  // Hard leash so feet can never drift impossibly far during huge lag spikes
  const maxLeash = r * 2.65;
  for (let i = 0; i < 2; i++) {
    const f = state.feet[i];
    const fx = f.x - x;
    const fy = f.y - y;
    const dist = Math.hypot(fx, fy);
    if (dist > maxLeash) {
      const s = maxLeash / dist;
      f.x = x + fx * s;
      f.y = y + fy * s;
    }
  }
}

/**
 * Compute normalized infantry geometry (in multiples of body radius `r`)
 * shared by Canvas and SVG renderers for visual consistency.
 */
export function getInfantryGeometry(r, recoilPx = 0, isReloading = false) {
  const safeR = Math.max(1, r);
  const maxRecoil = safeR * 0.65;
  const clampedRecoil = clamp(recoilPx, 0, maxRecoil);
  const reloadShift = isReloading ? safeR * 0.22 : 0;
  const shift = clampedRecoil + reloadShift;

  // Shouldered rifle tucked into the right side/shoulder (matching Operative muzzle at length 74, yOffset 11)
  const gunStartX = safeR * 0.36 - shift * 0.5;
  const gunEndX = safeR * 2.95 - shift;
  const gunBackHalfW = safeR * 0.21;
  const gunFrontHalfW = safeR * 0.135;
  const gunY = safeR * 0.44;

  // Two smaller circular hands with bold outlines gripping the shouldered rifle
  const handRadius = safeR * 0.34;
  // Rear right trigger hand grips the receiver/pistol grip along the right shoulder line
  const rearHandX = safeR * 0.94 - shift * 0.45;
  const rearHandY = safeR * 0.46;
  // Front left support hand reaches forward to cradle the left side of the rifle forend
  const frontHandX = safeR * 1.92 - shift * 0.78 + (isReloading ? -safeR * 0.18 : 0);
  const frontHandY = safeR * 0.18 + (isReloading ? safeR * 0.08 : 0);

  return {
    gunStartX,
    gunEndX,
    gunBackHalfW,
    gunFrontHalfW,
    gunY,
    handRadius,
    rearHandX,
    rearHandY,
    frontHandX,
    frontHandY
  };
}

/**
 * Render one rounded D-shaped foot in world space.
 */
function drawSingleFoot(ctx, fx, fy, fAngle, r, footFill, footStroke, footStrokeW, lift, isSilhouette) {
  const footLen = r * 0.78;
  const footHalfW = r * 0.36;
  const liftScale = 1 + clamp(lift, 0, 1) * 0.16;

  // Subtle ground shadow beneath lifting foot so steps visibly read over the ground
  if (lift > 0.04 && !isSilhouette) {
    ctx.save();
    ctx.translate(fx, fy + lift * r * 0.18);
    ctx.rotate(fAngle);
    ctx.scale(0.96, 0.96);
    traceFootPath(ctx, footLen, footHalfW);
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.22 * lift).toFixed(3)})`;
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(fAngle);
  ctx.scale(liftScale, liftScale);
  traceFootPath(ctx, footLen, footHalfW);
  ctx.fillStyle = footFill;
  ctx.fill();
  ctx.lineWidth = footStrokeW;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = footStroke;
  ctx.stroke();
  ctx.restore();
}

/**
 * Render an infantry unit on a 2D canvas context.
 */
export function drawInfantryUnit(ctx, x, y, radius, angle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(2, radius || 10);
  const recoilPx = Number.isFinite(opts.recoilPx) ? opts.recoilPx : 0;
  const isReloading = Boolean(opts.isReloading);
  const isSilhouette = Boolean(opts.isSilhouette);

  const bodyStrokeW = Number.isFinite(opts.strokeWidth)
    ? opts.strokeWidth
    : Math.max(2.0, r * 0.22);
  const handStrokeW = Number.isFinite(opts.handStrokeWidth)
    ? opts.handStrokeWidth
    : Math.max(1.8, r * 0.21);
  const footStrokeW = Number.isFinite(opts.footStrokeWidth)
    ? opts.footStrokeWidth
    : Math.max(1.8, r * 0.20);
  const gunStrokeW = Math.max(1.2, bodyStrokeW * 0.65);

  const bodyFill = fillColor || '#7d1d29';
  const bodyStroke = strokeColor || '#4d0d15';
  const footFill = opts.footFill || bodyFill;
  const footStroke = opts.footStroke || bodyStroke;
  const handFill = opts.handFill || bodyFill;
  const handStroke = opts.handStroke || (isSilhouette ? '#0d1016' : '#2a090e');
  const gunFill = opts.gunFill || (isSilhouette ? '#151921' : '#1f232a');
  const gunStroke = opts.gunStroke || (isSilhouette ? '#0a0d12' : '#0f1116');

  const geom = getInfantryGeometry(r, recoilPx, isReloading);
  const footState = opts.footState;
  const heading = angle || 0;

  // 0. Feet drawn UNDERNEATH the body so boots peek out cleanly as they walk
  if (footState && footState.initialized && Array.isArray(footState.feet)) {
    // Draw grounded foot first, then lifted foot on top for crisp overlap
    const f0 = footState.feet[0];
    const f1 = footState.feet[1];
    const first = (f0.lift || 0) <= (f1.lift || 0) ? f0 : f1;
    const second = first === f0 ? f1 : f0;
    drawSingleFoot(ctx, first.x, first.y, first.angle, r, footFill, footStroke, footStrokeW, first.lift || 0, isSilhouette);
    drawSingleFoot(ctx, second.x, second.y, second.angle, r, footFill, footStroke, footStrokeW, second.lift || 0, isSilhouette);
  } else {
    // Fallback / preview mode (e.g., Glossary live preview with smooth patrol stride)
    const hasPhase = Number.isFinite(opts.walkPhase);
    const phase = hasPhase ? opts.walkPhase : 0;
    const fwdX = Math.cos(heading);
    const fwdY = Math.sin(heading);
    const rightX = -fwdY;
    const rightY = fwdX;
    const stanceHalfW = r * 0.66;
    const leftFwd = hasPhase ? Math.sin(phase) * r * 1.05 : r * 0.36;
    const rightFwd = hasPhase ? -Math.sin(phase) * r * 1.05 : -r * 0.30;
    const leftLift = hasPhase ? Math.max(0, Math.cos(phase)) : 0;
    const rightLift = hasPhase ? Math.max(0, -Math.cos(phase)) : 0;

    drawSingleFoot(
      ctx,
      x - rightX * stanceHalfW + fwdX * leftFwd,
      y - rightY * stanceHalfW + fwdY * leftFwd,
      heading,
      r,
      footFill,
      footStroke,
      footStrokeW,
      leftLift,
      isSilhouette
    );
    drawSingleFoot(
      ctx,
      x + rightX * stanceHalfW + fwdX * rightFwd,
      y + rightY * stanceHalfW + fwdY * rightFwd,
      heading,
      r,
      footFill,
      footStroke,
      footStrokeW,
      rightLift,
      isSilhouette
    );
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);

  // 1. Circular body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = bodyFill;
  ctx.fill();
  ctx.lineWidth = bodyStrokeW;
  ctx.strokeStyle = bodyStroke;
  ctx.stroke();

  // 2. Dark rifle extending forward along right shoulder
  traceRiflePath(
    ctx,
    geom.gunStartX,
    geom.gunEndX,
    geom.gunBackHalfW,
    geom.gunFrontHalfW,
    geom.gunY
  );
  ctx.fillStyle = gunFill;
  ctx.fill();
  ctx.lineWidth = gunStrokeW;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // 3. Smaller circular hands on top of body rim and rifle
  // Front support hand
  ctx.beginPath();
  ctx.arc(geom.frontHandX, geom.frontHandY, geom.handRadius, 0, Math.PI * 2);
  ctx.fillStyle = handFill;
  ctx.fill();
  ctx.lineWidth = handStrokeW;
  ctx.strokeStyle = handStroke;
  ctx.stroke();

  // Rear trigger hand
  ctx.beginPath();
  ctx.arc(geom.rearHandX, geom.rearHandY, geom.handRadius, 0, Math.PI * 2);
  ctx.fillStyle = handFill;
  ctx.fill();
  ctx.lineWidth = handStrokeW;
  ctx.strokeStyle = handStroke;
  ctx.stroke();

  ctx.restore();
}

function buildFootSvgPath(len, halfW, f) {
  const backX = -len * 0.44;
  const frontX = len * 0.56;
  const heelW = halfW * 1.04;
  const toeW = halfW * 0.78;
  const sideControlX = len * 0.14;
  return [
    `M ${f(backX + len * 0.16)} ${f(-heelW)}`,
    `C ${f(sideControlX)} ${f(-heelW * 0.96)} ${f(frontX)} ${f(-toeW * 1.06)} ${f(frontX)} 0`,
    `C ${f(frontX)} ${f(toeW * 1.06)} ${f(sideControlX)} ${f(heelW * 0.96)} ${f(backX + len * 0.16)} ${f(heelW)}`,
    `C ${f(backX - len * 0.04)} ${f(heelW * 0.94)} ${f(backX - len * 0.04)} ${f(-heelW * 0.94)} ${f(backX + len * 0.16)} ${f(-heelW)}`,
    'Z'
  ].join(' ');
}

/**
 * Build a crisp SVG card icon for an infantry enemy (oriented facing upward, -90 deg).
 */
export function buildInfantrySvg(cfg, size = 72, options = {}) {
  const { silhouette = false } = options;
  const s = Math.max(24, size || 72);
  const bodyRadius = s * 0.185;
  // Offset body slightly left and down so shouldered right-side rifle balances in the square viewBox
  const cx = s * 0.45;
  const cy = s * 0.69;

  const bodyFill = silhouette ? '#252a34' : (cfg?.color || '#7d1d29');
  const bodyStroke = silhouette ? '#10141b' : (cfg?.stroke || '#4d0d15');
  const handStroke = silhouette ? '#0d1016' : '#2a090e';
  const gunFill = silhouette ? '#151921' : '#1f232a';
  const gunStroke = silhouette ? '#0a0d12' : '#0f1116';

  const bodyStrokeW = +(Math.max(2.2, bodyRadius * 0.21)).toFixed(2);
  const handStrokeW = +(Math.max(2.0, bodyRadius * 0.20)).toFixed(2);
  const footStrokeW = +(Math.max(1.9, bodyRadius * 0.19)).toFixed(2);
  const gunStrokeW = +(Math.max(1.2, bodyStrokeW * 0.6)).toFixed(2);

  const g = getInfantryGeometry(bodyRadius, 0, false);
  const tipR = Math.min(g.gunFrontHalfW, (g.gunEndX - g.gunStartX) * 0.25);
  const buttR = Math.min(g.gunBackHalfW, (g.gunEndX - g.gunStartX) * 0.25);

  const f = (n) => (+n.toFixed(2));
  const footLen = bodyRadius * 0.78;
  const footHalfW = bodyRadius * 0.36;
  const footD = buildFootSvgPath(footLen, footHalfW, f);
  const stanceHalfW = bodyRadius * 0.66;

  const rifleD = [
    `M ${f(g.gunStartX + buttR)} ${f(g.gunY - g.gunBackHalfW)}`,
    `L ${f(g.gunEndX - tipR)} ${f(g.gunY - g.gunFrontHalfW)}`,
    `Q ${f(g.gunEndX)} ${f(g.gunY - g.gunFrontHalfW)} ${f(g.gunEndX)} ${f(g.gunY)}`,
    `Q ${f(g.gunEndX)} ${f(g.gunY + g.gunFrontHalfW)} ${f(g.gunEndX - tipR)} ${f(g.gunY + g.gunFrontHalfW)}`,
    `L ${f(g.gunStartX + buttR)} ${f(g.gunY + g.gunBackHalfW)}`,
    `Q ${f(g.gunStartX)} ${f(g.gunY + g.gunBackHalfW)} ${f(g.gunStartX)} ${f(g.gunY)}`,
    `Q ${f(g.gunStartX)} ${f(g.gunY - g.gunBackHalfW)} ${f(g.gunStartX + buttR)} ${f(g.gunY - g.gunBackHalfW)}`,
    'Z'
  ].join(' ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">
    <g transform="translate(${f(cx)} ${f(cy)}) rotate(-90)">
      <path d="${footD}" transform="translate(${f(bodyRadius * 0.56)} ${f(-stanceHalfW)})" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="${footStrokeW}" stroke-linejoin="round"/>
      <path d="${footD}" transform="translate(${f(-bodyRadius * 0.46)} ${f(stanceHalfW)})" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="${footStrokeW}" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="${f(bodyRadius)}" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="${bodyStrokeW}"/>
      <path d="${rifleD}" fill="${gunFill}" stroke="${gunStroke}" stroke-width="${gunStrokeW}" stroke-linejoin="round"/>
      <circle cx="${f(g.frontHandX)}" cy="${f(g.frontHandY)}" r="${f(g.handRadius)}" fill="${bodyFill}" stroke="${handStroke}" stroke-width="${handStrokeW}"/>
      <circle cx="${f(g.rearHandX)}" cy="${f(g.rearHandY)}" r="${f(g.handRadius)}" fill="${bodyFill}" stroke="${handStroke}" stroke-width="${handStrokeW}"/>
    </g>
  </svg>`;
}
