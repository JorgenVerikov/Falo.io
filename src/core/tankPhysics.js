/**
 * REAL TANK PHYSICS (INDEPENDENT HULL STEERING + TURRET AIM)
 * Shared pure physics module used by Singleplayer, Co-op Server, Co-op Client
 * Prediction, and AI Allies for tracked hulls.
 */

const FULL_CIRCLE = Math.PI * 2;
const DEG_TO_RAD = Math.PI / 180;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function normalizeTankAngle(angle) {
  let wrapped = angle;
  while (wrapped > Math.PI) wrapped -= FULL_CIRCLE;
  while (wrapped < -Math.PI) wrapped += FULL_CIRCLE;
  return wrapped;
}

/**
 * Rotates and clamps a limited-traverse casemate gun toward `targetAngle`
 * within +/- `gunTraverseLimitDeg` of the hull's facing direction.
 */
export function stepLimitedCasemateAim(currentAngle, hullAngle, targetAngle, dt, chassisConfig) {
  const physicsConfig = chassisConfig?.realTankPhysics;
  const maxTraverseDegrees = physicsConfig?.gunTraverseLimitDeg || 0;
  const baseHullAngle = Number.isFinite(hullAngle)
    ? hullAngle
    : (Number.isFinite(currentAngle) ? currentAngle : 0);

  if (!(maxTraverseDegrees > 0)) return baseHullAngle;

  const maxTraverseRadians = maxTraverseDegrees * DEG_TO_RAD;
  let nextAimAngle = Number.isFinite(currentAngle) ? currentAngle : baseHullAngle;

  if (targetAngle !== null && targetAngle !== undefined && Number.isFinite(targetAngle)) {
    const relativeTargetAngle = normalizeTankAngle(targetAngle - baseHullAngle);
    const clampedRelativeAngle = clamp(relativeTargetAngle, -maxTraverseRadians, maxTraverseRadians);
    const desiredWorldAngle = normalizeTankAngle(baseHullAngle + clampedRelativeAngle);

    const traverseSpeed = physicsConfig?.gunTraverseSpeed ?? 3.0;
    const angleDifference = normalizeTankAngle(desiredWorldAngle - nextAimAngle);
    const maxStepThisFrame = traverseSpeed * Math.max(0.0005, dt || 0.016);

    nextAimAngle = Math.abs(angleDifference) <= maxStepThisFrame
      ? desiredWorldAngle
      : normalizeTankAngle(nextAimAngle + Math.sign(angleDifference) * maxStepThisFrame);
  }

  const finalRelativeAngle = clamp(
    normalizeTankAngle(nextAimAngle - baseHullAngle),
    -maxTraverseRadians,
    maxTraverseRadians
  );
  return normalizeTankAngle(baseHullAngle + finalRelativeAngle);
}

/**
 * Converts either desktop keyboard input or mobile joystick vectors into
 * normalized forward/reverse `throttle` (-1..1) and hull `steer` (-1..1).
 */
export function resolveRealTankControls(unit, _physicsConfig, opts = {}) {
  const isMobile = Boolean(opts.isMobile);
  const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : (unit.angle || 0);

  if (isMobile) {
    const stickX = opts.moveX || 0;
    const stickY = opts.moveY || 0;
    const stickMagnitude = Math.hypot(stickX, stickY);
    if (stickMagnitude < 0.08) {
      return { throttle: 0, steer: 0, hasMoveInput: false };
    }

    const desiredHeading = Math.atan2(stickY, stickX);
    const angleError = normalizeTankAngle(desiredHeading - hullAngle);
    const absAngleError = Math.abs(angleError);
    const clampedStickStrength = Math.min(1, stickMagnitude);

    // Pull straight behind the hull to drive cleanly in reverse
    if (absAngleError > Math.PI * 0.78) {
      const reverseAngleError = normalizeTankAngle(desiredHeading - (hullAngle + Math.PI));
      const reverseSteer = clamp(reverseAngleError / 0.45, -1, 1);
      const reverseAlignment = Math.max(0.25, Math.cos(reverseAngleError));
      return {
        throttle: -clampedStickStrength * reverseAlignment,
        steer: reverseSteer,
        hasMoveInput: true
      };
    }

    const forwardSteer = clamp(angleError / 0.42, -1, 1);
    const forwardAlignment = Math.max(0.12, Math.cos(angleError));
    const throttle = absAngleError > Math.PI * 0.58
      ? 0.12 * clampedStickStrength
      : clampedStickStrength * forwardAlignment;

    return { throttle, steer: forwardSteer, hasMoveInput: true };
  }

  // Desktop keyboard or Co-op network format:
  // Use rawThrottle/rawSteer directly when provided; otherwise unpack moveX (D - A)
  // and moveY (S - W), restoring full strength when diagonals were normalized by 0.7071.
  let throttle = 0;
  let steer = 0;
  if (opts.rawThrottle !== undefined || opts.rawSteer !== undefined) {
    throttle = clamp(opts.rawThrottle || 0, -1, 1);
    steer = clamp(opts.rawSteer || 0, -1, 1);
  } else {
    const inputX = opts.moveX || 0;
    const inputY = opts.moveY || 0;
    steer = Math.abs(inputX) > 0.01 ? Math.sign(inputX) * Math.min(1, Math.abs(inputX) * 1.42) : 0;
    throttle = Math.abs(inputY) > 0.01 ? -Math.sign(inputY) * Math.min(1, Math.abs(inputY) * 1.42) : 0;
  }

  return {
    throttle,
    steer,
    hasMoveInput: Math.abs(throttle) > 0.01 || Math.abs(steer) > 0.01
  };
}

/**
 * Updates hull angular velocity smoothly with separate acceleration and braking rates,
 * including clean zero-crossing when reversing turn direction.
 */
function stepHullTurnVelocity(currentTurnVel, targetTurnVel, turnAccel, turnDecel, dt) {
  const isReversingTurn = currentTurnVel !== 0
    && targetTurnVel !== 0
    && Math.sign(currentTurnVel) !== Math.sign(targetTurnVel);

  if (isReversingTurn) {
    const brakeStep = turnDecel * dt;
    if (Math.abs(currentTurnVel) <= brakeStep) {
      const remainingTime = Math.max(0, dt - Math.abs(currentTurnVel) / Math.max(0.001, turnDecel));
      return Math.sign(targetTurnVel) * Math.min(Math.abs(targetTurnVel), turnAccel * remainingTime);
    }
    return currentTurnVel - Math.sign(currentTurnVel) * brakeStep;
  }

  const velocityDifference = targetTurnVel - currentTurnVel;
  const isSpeedingUpTurn = Math.abs(targetTurnVel) > Math.abs(currentTurnVel);
  const maxStep = (isSpeedingUpTurn ? turnAccel : turnDecel) * dt;

  if (Math.abs(velocityDifference) <= maxStep) {
    return targetTurnVel;
  }
  return currentTurnVel + Math.sign(velocityDifference) * maxStep;
}

/**
 * Phase 1 of a real-tank simulation tick:
 * Rotates the hull (supporting stationary neutral-steer pivots), applies forward/reverse
 * engine thrust along the hull axis, and advances left/right tread animations.
 */
export function stepRealTankDrive(unit, dt, opts = {}) {
  const physicsConfig = opts.realTankConfig || {};
  const baseDrag = opts.baseDrag ?? 4.0;
  const engineAccel = opts.accel ?? 500;
  const riverSpeedMult = opts.riverSpeedMult ?? 1.0;

  if (!Number.isFinite(unit.hullAngle)) {
    unit.hullAngle = Number.isFinite(unit.angle) ? unit.angle : 0;
  }
  if (!Number.isFinite(unit.hullAngVel)) unit.hullAngVel = 0;
  if (!Number.isFinite(unit.trackOffsetL)) unit.trackOffsetL = 0;
  if (!Number.isFinite(unit.trackOffsetR)) unit.trackOffsetR = 0;

  const { throttle, steer, hasMoveInput } = resolveRealTankControls(unit, physicsConfig, opts);

  const baseHullTurnSpeed = physicsConfig.hullTurnSpeed ?? 2.25;
  const moveStatTurnBonus = opts.moveSpeedStatMult ? (1 + (opts.moveSpeedStatMult - 1) * 0.35) : 1.0;
  const mobileTurnBonus = opts.isMobile ? (physicsConfig.mobileTurnSpeedMult ?? 1.28) : 1.0;
  const stationaryPivotBonus = Math.abs(throttle) < 0.05 ? (physicsConfig.neutralTurnMult ?? 1.08) : 1.0;
  const riverTurnPenalty = riverSpeedMult < 1.0 ? (0.72 + 0.28 * riverSpeedMult) : 1.0;

  const targetTurnVel = steer * baseHullTurnSpeed * moveStatTurnBonus * mobileTurnBonus * stationaryPivotBonus * riverTurnPenalty;
  const turnAccel = (physicsConfig.hullTurnAccel ?? 3.6) * moveStatTurnBonus * mobileTurnBonus * riverTurnPenalty;
  const turnDecel = (physicsConfig.hullTurnDecel ?? Math.max(turnAccel * 1.75, 6.0)) * moveStatTurnBonus * mobileTurnBonus;

  const previousTurnVel = unit.hullAngVel;
  const nextTurnVel = stepHullTurnVelocity(previousTurnVel, targetTurnVel, turnAccel, turnDecel, dt);
  unit.hullAngVel = nextTurnVel;

  // Integrate hull angle using the average turn velocity across the frame
  const hullRotationDelta = (previousTurnVel + nextTurnVel) * 0.5 * dt;
  unit.hullAngle = normalizeTankAngle(unit.hullAngle + hullRotationDelta);

  // Keep casemate/fixed guns synced with hull rotation
  if (physicsConfig.fixedTurretToHull && !(physicsConfig.gunTraverseLimitDeg > 0)) {
    unit.angle = unit.hullAngle;
  } else if (hullRotationDelta !== 0 && Number.isFinite(unit.angle)) {
    unit.angle = normalizeTankAngle(unit.angle + hullRotationDelta);
  }

  if (physicsConfig.gunTraverseLimitDeg > 0) {
    const maxTraverseRadians = physicsConfig.gunTraverseLimitDeg * DEG_TO_RAD;
    const currentGunAngle = Number.isFinite(unit.angle) ? unit.angle : unit.hullAngle;
    const relativeGunAngle = normalizeTankAngle(currentGunAngle - unit.hullAngle);
    unit.angle = normalizeTankAngle(unit.hullAngle + clamp(relativeGunAngle, -maxTraverseRadians, maxTraverseRadians));
  }

  const hullForwardX = Math.cos(unit.hullAngle);
  const hullForwardY = Math.sin(unit.hullAngle);

  // Match top speed to (engineAccel / baseDrag) so speed upgrades scale tracked tanks predictably
  const forwardDrag = physicsConfig.forwardDrag ?? 3.4;
  const reverseSpeedMult = physicsConfig.reverseSpeedMult ?? 0.62;
  const thrustRatio = forwardDrag / Math.max(0.1, baseDrag);
  const effectiveThrottle = throttle >= 0 ? throttle : throttle * reverseSpeedMult;
  const driveAcceleration = engineAccel * thrustRatio * effectiveThrottle;

  unit.vx = (unit.vx || 0) + hullForwardX * driveAcceleration * dt;
  unit.vy = (unit.vy || 0) + hullForwardY * driveAcceleration * dt;

  // Advance independent left and right tread offsets (counter-rotating during neutral pivots)
  const forwardSpeed = unit.vx * hullForwardX + unit.vy * hullForwardY;
  const halfTrackWidth = (unit.radius || 35) * (physicsConfig.treadGaugeFactor ?? 0.82);
  const leftTrackSpeed = forwardSpeed + nextTurnVel * halfTrackWidth;
  const rightTrackSpeed = forwardSpeed - nextTurnVel * halfTrackWidth;
  unit.trackOffsetL = (unit.trackOffsetL + leftTrackSpeed * dt) % 4096;
  unit.trackOffsetR = (unit.trackOffsetR + rightTrackSpeed * dt) % 4096;

  // Hull-aligned travel direction used for dashing and stealth movement checks
  const dashDirectionSign = throttle < -0.15 ? -1 : 1;
  const dashDirX = hullForwardX * dashDirectionSign;
  const dashDirY = hullForwardY * dashDirectionSign;

  return {
    throttle,
    steer,
    hullAngVel: nextTurnVel,
    hasMoveInput,
    dirX: hasMoveInput ? dashDirX : 0,
    dirY: hasMoveInput ? dashDirY : 0,
    dashDirX,
    dashDirY
  };
}

/**
 * Phase 2 of a real-tank simulation tick (called after recoil and position update):
 * Applies anisotropic tread friction — rolling/braking drag along the hull axis and
 * high sideways grip across the tracks so the hull feels planted instead of icy.
 */
export function applyRealTankDrag(unit, dt, opts = {}) {
  const physicsConfig = opts.realTankConfig || {};
  const waterDragMult = opts.waterDragMult ?? 1.0;
  const throttle = opts.throttle ?? 0;

  const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : (unit.angle || 0);
  const hullForwardX = Math.cos(hullAngle);
  const hullForwardY = Math.sin(hullAngle);

  const vx = unit.vx || 0;
  const vy = unit.vy || 0;

  // Split world velocity into hull-forward speed and hull-sideways slip speed
  let forwardSpeed = vx * hullForwardX + vy * hullForwardY;
  let sidewaysSpeed = -vx * hullForwardY + vy * hullForwardX;

  const forwardDrag = physicsConfig.forwardDrag ?? 3.4;
  const brakeDrag = physicsConfig.brakeDrag ?? 7.5;
  const lateralDrag = physicsConfig.lateralDrag ?? 13.5;

  const isBrakingAgainstMotion = (throttle > 0.05 && forwardSpeed < -8) || (throttle < -0.05 && forwardSpeed > 8);
  const isCoasting = Math.abs(throttle) < 0.05;
  const coastDrag = Math.min(brakeDrag * 0.94, forwardDrag * 2.15);

  const activeForwardDrag = (isBrakingAgainstMotion ? brakeDrag : (isCoasting ? coastDrag : forwardDrag)) * waterDragMult;
  const activeSidewaysDrag = lateralDrag * waterDragMult;

  forwardSpeed *= Math.exp(-activeForwardDrag * dt);
  sidewaysSpeed *= Math.exp(-activeSidewaysDrag * dt);

  if (isCoasting && Math.abs(forwardSpeed) < 1.2) forwardSpeed = 0;
  if (Math.abs(sidewaysSpeed) < 0.8) sidewaysSpeed = 0;

  // Recombine back into world velocity
  unit.vx = hullForwardX * forwardSpeed - hullForwardY * sidewaysSpeed;
  unit.vy = hullForwardY * forwardSpeed + hullForwardX * sidewaysSpeed;
}

/**
 * Combined one-step helper used by Co-op prediction and physics tests.
 */
export function stepRealTankMovement(unit, dt, opts = {}) {
  const drive = stepRealTankDrive(unit, dt, opts);
  unit.x = (unit.x || 0) + (unit.vx || 0) * dt;
  unit.y = (unit.y || 0) + (unit.vy || 0) * dt;
  applyRealTankDrag(unit, dt, { ...opts, throttle: drive.throttle });
  return drive;
}
