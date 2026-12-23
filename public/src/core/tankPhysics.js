/**
 * FALO SURVIVAL - REAL TANK PHYSICS (HULL + INDEPENDENT TURRET)
 * Shared pure physics module used by Singleplayer, Co-op Server, Co-op Client
 * Prediction, and AI Allies for tracked hulls with independent hull steering.
 */

export function normalizeTankAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Slews and clamps a casemate gun (main cannon + coaxial mount) toward targetAngle
 * within ±gunTraverseLimitDeg of hullAngle.
 */
export function stepLimitedCasemateAim(currentAngle, hullAngle, targetAngle, dt, chassisConfig) {
  const realCfg = chassisConfig?.realTankPhysics;
  const limitDeg = realCfg?.gunTraverseLimitDeg || 0;
  const baseHull = Number.isFinite(hullAngle) ? hullAngle : (Number.isFinite(currentAngle) ? currentAngle : 0);
  if (!(limitDeg > 0)) return baseHull;
  const maxRad = (limitDeg * Math.PI) / 180;
  let nextAngle = Number.isFinite(currentAngle) ? currentAngle : baseHull;
  if (targetAngle !== null && targetAngle !== undefined && Number.isFinite(targetAngle)) {
    const relTarget = normalizeTankAngle(targetAngle - baseHull);
    const clampedRel = Math.max(-maxRad, Math.min(maxRad, relTarget));
    const desiredWorld = normalizeTankAngle(baseHull + clampedRel);
    const slewRate = realCfg?.gunTraverseSpeed ?? 3.0;
    const diff = normalizeTankAngle(desiredWorld - nextAngle);
    const maxStep = slewRate * Math.max(0.0005, dt || 0.016);
    nextAngle = Math.abs(diff) <= maxStep
      ? desiredWorld
      : normalizeTankAngle(nextAngle + Math.sign(diff) * maxStep);
  }
  const finalRel = Math.max(-maxRad, Math.min(maxRad, normalizeTankAngle(nextAngle - baseHull)));
  return normalizeTankAngle(baseHull + finalRel);
}

/**
 * Resolves throttle (-1..1) and steering (-1..1, CCW negative, CW positive)
 * from either desktop keyboard inputs or mobile joystick vectors.
 */
export function resolveRealTankControls(unit, cfg, opts = {}) {
  const isMobile = Boolean(opts.isMobile);
  const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : (unit.angle || 0);

  if (isMobile) {
    const sx = opts.moveX || 0;
    const sy = opts.moveY || 0;
    const mag = Math.hypot(sx, sy);
    if (mag < 0.08) {
      return { throttle: 0, steer: 0, hasMoveInput: false };
    }
    const targetHeading = Math.atan2(sy, sx);
    const diff = normalizeTankAngle(targetHeading - hullAngle);
    const absDiff = Math.abs(diff);

    // If stick is pulled nearly straight behind the hull, reverse cleanly
    if (absDiff > Math.PI * 0.78) {
      const revDiff = normalizeTankAngle(targetHeading - (hullAngle + Math.PI));
      const steer = Math.max(-1, Math.min(1, revDiff / 0.45));
      const align = Math.max(0.25, Math.cos(revDiff));
      return {
        throttle: -Math.min(1, mag) * align,
        steer,
        hasMoveInput: true
      };
    }

    const steer = Math.max(-1, Math.min(1, diff / 0.42));
    const align = Math.max(0.12, Math.cos(diff));
    const throttle = absDiff > Math.PI * 0.58 ? 0.12 * Math.min(1, mag) : Math.min(1, mag) * align;
    return { throttle, steer, hasMoveInput: true };
  }

  // Desktop keyboard / Co-op wire format:
  // If rawThrottle / rawSteer are provided, use them directly.
  // Otherwise reconstruct from moveX (D - A) and moveY (S - W), restoring full
  // magnitude when diagonals were pre-normalized by 0.7071.
  let throttle = 0;
  let steer = 0;
  if (opts.rawThrottle !== undefined || opts.rawSteer !== undefined) {
    throttle = Math.max(-1, Math.min(1, opts.rawThrottle || 0));
    steer = Math.max(-1, Math.min(1, opts.rawSteer || 0));
  } else {
    const mx = opts.moveX || 0;
    const my = opts.moveY || 0;
    steer = Math.abs(mx) > 0.01 ? Math.sign(mx) * Math.min(1, Math.abs(mx) * 1.42) : 0;
    throttle = Math.abs(my) > 0.01 ? -Math.sign(my) * Math.min(1, Math.abs(my) * 1.42) : 0;
  }

  return {
    throttle,
    steer,
    hasMoveInput: Math.abs(throttle) > 0.01 || Math.abs(steer) > 0.01
  };
}

/**
 * Phase 1 of a real-tank simulation tick:
 * Rotates hull via A/D (supporting stationary neutral-steer pivot turns),
 * accelerates along hull forward/reverse axis, and advances left/right track phases.
 */
export function stepRealTankDrive(unit, dt, opts = {}) {
  const cfg = opts.realTankConfig || {};
  const baseDrag = opts.baseDrag ?? 4.0;
  const accel = opts.accel ?? 500;
  const riverSpeedMult = opts.riverSpeedMult ?? 1.0;

  if (!Number.isFinite(unit.hullAngle)) {
    unit.hullAngle = Number.isFinite(unit.angle) ? unit.angle : 0;
  }
  if (!Number.isFinite(unit.hullAngVel)) unit.hullAngVel = 0;
  if (!Number.isFinite(unit.trackOffsetL)) unit.trackOffsetL = 0;
  if (!Number.isFinite(unit.trackOffsetR)) unit.trackOffsetR = 0;

  const { throttle, steer, hasMoveInput } = resolveRealTankControls(unit, cfg, opts);

  const baseHullTurn = cfg.hullTurnSpeed ?? 2.25;
  const speedScaleTurn = opts.moveSpeedStatMult ? (1 + (opts.moveSpeedStatMult - 1) * 0.35) : 1.0;
  const mobileTurnBoost = opts.isMobile ? (cfg.mobileTurnSpeedMult ?? 1.28) : 1.0;
  const neutralTurnMult = Math.abs(throttle) < 0.05 ? (cfg.neutralTurnMult ?? 1.08) : 1.0;
  const riverTurnMult = riverSpeedMult < 1.0 ? (0.72 + 0.28 * riverSpeedMult) : 1.0;

  const targetHullAngVel = steer * baseHullTurn * speedScaleTurn * mobileTurnBoost * neutralTurnMult * riverTurnMult;
  const turnAccel = (cfg.hullTurnAccel ?? 3.6) * speedScaleTurn * mobileTurnBoost * riverTurnMult;
  const turnDecel = (cfg.hullTurnDecel ?? Math.max(turnAccel * 1.75, 6.0)) * speedScaleTurn * mobileTurnBoost;

  const prevHullAngVel = unit.hullAngVel;
  let hullAngVel = prevHullAngVel;

  if (hullAngVel !== 0 && targetHullAngVel !== 0 && Math.sign(hullAngVel) !== Math.sign(targetHullAngVel)) {
    // Reversing turn direction: brake rotational inertia toward 0 first, then accelerate opposite way
    const brakeStep = turnDecel * dt;
    if (Math.abs(hullAngVel) <= brakeStep) {
      const remDt = Math.max(0, dt - Math.abs(hullAngVel) / Math.max(0.001, turnDecel));
      hullAngVel = Math.sign(targetHullAngVel) * Math.min(Math.abs(targetHullAngVel), turnAccel * remDt);
    } else {
      hullAngVel -= Math.sign(hullAngVel) * brakeStep;
    }
  } else {
    const diffVel = targetHullAngVel - hullAngVel;
    const isAccelerating = Math.abs(targetHullAngVel) > Math.abs(hullAngVel);
    const rate = isAccelerating ? turnAccel : turnDecel;
    const step = rate * dt;
    if (Math.abs(diffVel) <= step) {
      hullAngVel = targetHullAngVel;
    } else {
      hullAngVel += Math.sign(diffVel) * step;
    }
  }

  unit.hullAngVel = hullAngVel;
  const avgHullAngVel = (prevHullAngVel + hullAngVel) * 0.5;
  const hullDelta = avgHullAngVel * dt;
  unit.hullAngle = normalizeTankAngle(unit.hullAngle + hullDelta);
  if (cfg.fixedTurretToHull && !(cfg.gunTraverseLimitDeg > 0)) {
    unit.angle = unit.hullAngle;
  } else if (hullDelta !== 0 && Number.isFinite(unit.angle)) {
    unit.angle = normalizeTankAngle(unit.angle + hullDelta);
  }
  if (cfg.gunTraverseLimitDeg > 0) {
    const maxRad = (cfg.gunTraverseLimitDeg * Math.PI) / 180;
    const rel = normalizeTankAngle((Number.isFinite(unit.angle) ? unit.angle : unit.hullAngle) - unit.hullAngle);
    unit.angle = normalizeTankAngle(unit.hullAngle + Math.max(-maxRad, Math.min(maxRad, rel)));
  }

  const cosH = Math.cos(unit.hullAngle);
  const sinH = Math.sin(unit.hullAngle);

  // Scale drive thrust so top speed = (accel / baseDrag) * throttle (preserving speedMultiplier & stats)
  const forwardDrag = cfg.forwardDrag ?? 3.4;
  const reverseMult = cfg.reverseSpeedMult ?? 0.62;
  const thrustRatio = forwardDrag / Math.max(0.1, baseDrag);
  const effectiveThrottle = throttle >= 0 ? throttle : throttle * reverseMult;
  const driveAccel = accel * thrustRatio * effectiveThrottle;

  unit.vx = (unit.vx || 0) + cosH * driveAccel * dt;
  unit.vy = (unit.vy || 0) + sinH * driveAccel * dt;

  // Advance independent left & right track tread phases (counter-rotating on neutral pivot!)
  const vFwd = unit.vx * cosH + unit.vy * sinH;
  const treadRadius = (unit.radius || 35) * (cfg.treadGaugeFactor ?? 0.82);
  // CW rotation (+hullAngVel in screen coords where +Y is down): left track moves forward, right track moves backward
  const vTrackL = vFwd + hullAngVel * treadRadius;
  const vTrackR = vFwd - hullAngVel * treadRadius;
  unit.trackOffsetL = (unit.trackOffsetL + vTrackL * dt) % 4096;
  unit.trackOffsetR = (unit.trackOffsetR + vTrackR * dt) % 4096;

  // Hull-aligned direction for dash & stealth detection
  const dashSign = throttle < -0.15 ? -1 : 1;
  const dashDirX = cosH * dashSign;
  const dashDirY = sinH * dashSign;

  return {
    throttle,
    steer,
    hullAngVel,
    hasMoveInput,
    dirX: hasMoveInput ? dashDirX : 0,
    dirY: hasMoveInput ? dashDirY : 0,
    dashDirX,
    dashDirY
  };
}

/**
 * Phase 2 of a real-tank simulation tick (called after recoil & position integration):
 * Applies anisotropic tracked friction — rolling/braking drag along the hull axis
 * and strong lateral grip across the treads so the tank tracks like steel treads on earth.
 */
export function applyRealTankDrag(unit, dt, opts = {}) {
  const cfg = opts.realTankConfig || {};
  const waterDragMult = opts.waterDragMult ?? 1.0;
  const throttle = opts.throttle ?? 0;

  const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : (unit.angle || 0);
  const cosH = Math.cos(hullAngle);
  const sinH = Math.sin(hullAngle);

  const vx = unit.vx || 0;
  const vy = unit.vy || 0;

  let vFwd = vx * cosH + vy * sinH;
  let vLat = -vx * sinH + vy * cosH;

  const forwardDrag = cfg.forwardDrag ?? 3.4;
  const brakeDrag = cfg.brakeDrag ?? 7.5;
  const lateralDrag = cfg.lateralDrag ?? 13.5;

  // Apply braking drag when actively opposing current forward motion or coasting to a stop (~0.4-0.8s from top speed)
  const opposingThrottle = (throttle > 0.05 && vFwd < -8) || (throttle < -0.05 && vFwd > 8);
  const coasting = Math.abs(throttle) < 0.05;
  const coastDrag = Math.min(brakeDrag * 0.94, forwardDrag * 2.15);
  const longDrag = (opposingThrottle ? brakeDrag : (coasting ? coastDrag : forwardDrag)) * waterDragMult;
  const latDrag = lateralDrag * waterDragMult;

  const longFactor = Math.exp(-longDrag * dt);
  const latFactor = Math.exp(-latDrag * dt);

  vFwd *= longFactor;
  vLat *= latFactor;

  if (coasting && Math.abs(vFwd) < 1.2) vFwd = 0;
  if (Math.abs(vLat) < 0.8) vLat = 0;

  unit.vx = cosH * vFwd - sinH * vLat;
  unit.vy = sinH * vFwd + cosH * vLat;
}

/**
 * Combined one-step helper used by Co-op prediction and unit tests.
 */
export function stepRealTankMovement(unit, dt, opts = {}) {
  const drive = stepRealTankDrive(unit, dt, opts);
  unit.x = (unit.x || 0) + (unit.vx || 0) * dt;
  unit.y = (unit.y || 0) + (unit.vy || 0) * dt;
  applyRealTankDrag(unit, dt, { ...opts, throttle: drive.throttle });
  return drive;
}
