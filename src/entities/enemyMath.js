/**
 * Enemy combat geometry helpers:
 * - Ballistic lead-shot interception against moving targets
 * - Perpendicular evasion steering away from incoming projectiles
 * - Smooth obstacle deflection around destructible shapes
 */

const _maneuverResult = { steerX: 0, steerY: 0, hasObstacle: false };
const _nearbyShapesScratch = [];

/**
 * Predicts where a moving target will be when a bullet fired at `bulletSpeed` reaches it.
 * Solves the quadratic intercept equation and falls back to simple time-of-flight prediction
 * if no clean near-term intercept exists.
 */
export function solveBallisticIntercept(
  shooterX,
  shooterY,
  targetX,
  targetY,
  targetVx,
  targetVy,
  bulletSpeed,
  out = null
) {
  const result = out || { x: targetX, y: targetY };
  const deltaX = targetX - shooterX;
  const deltaY = targetY - shooterY;
  const distanceSquared = deltaX * deltaX + deltaY * deltaY;

  if (distanceSquared === 0 || bulletSpeed <= 0) {
    result.x = targetX;
    result.y = targetY;
    return result;
  }

  // Quadratic coefficients for |targetPos + targetVel * t - shooterPos|^2 = (bulletSpeed * t)^2
  const a = (targetVx * targetVx + targetVy * targetVy) - (bulletSpeed * bulletSpeed);
  const b = 2 * (deltaX * targetVx + deltaY * targetVy);
  const c = distanceSquared;

  let interceptTime = -1;
  const discriminant = b * b - 4 * a * c;

  if (Math.abs(a) < 0.001) {
    if (Math.abs(b) > 0.001) {
      const linearTime = -c / b;
      if (linearTime > 0) interceptTime = linearTime;
    }
  } else if (discriminant >= 0) {
    const sqrtDiscriminant = Math.sqrt(discriminant);
    const root1 = (-b - sqrtDiscriminant) / (2 * a);
    const root2 = (-b + sqrtDiscriminant) / (2 * a);
    if (root1 > 0 && root2 > 0) {
      interceptTime = Math.min(root1, root2);
    } else if (root1 > 0) {
      interceptTime = root1;
    } else if (root2 > 0) {
      interceptTime = root2;
    }
  }

  if (interceptTime > 0 && interceptTime < 3.2) {
    result.x = targetX + targetVx * interceptTime;
    result.y = targetY + targetVy * interceptTime;
    return result;
  }

  const distance = Math.sqrt(distanceSquared);
  const fallbackLeadTime = Math.min(distance / bulletSpeed, 1.0);
  result.x = targetX + targetVx * fallbackLeadTime;
  result.y = targetY + targetVy * fallbackLeadTime;
  return result;
}

/**
 * Computes a unit dodge direction perpendicular to an incoming projectile's path.
 * Returns null when the projectile is too far away, moving away, or will miss safely.
 */
export function getBulletEvasionVector(
  enemyX,
  enemyY,
  enemyRadius,
  projectile,
  enemyVx = 0,
  enemyVy = 0,
  maxThreatDistance = 210,
  preferredSide = 0,
  out = null
) {
  const offsetX = enemyX - projectile.x;
  const offsetY = enemyY - projectile.y;
  if (Math.abs(offsetX) > maxThreatDistance || Math.abs(offsetY) > maxThreatDistance) {
    return null;
  }

  const distanceSquared = offsetX * offsetX + offsetY * offsetY;
  if (distanceSquared > maxThreatDistance * maxThreatDistance) {
    return null;
  }

  const projectileSpeedSquared = projectile.vx * projectile.vx + projectile.vy * projectile.vy;
  if (projectileSpeedSquared <= 1) return null;

  // Time until the projectile reaches its closest point to the enemy
  const timeToClosestPoint = (offsetX * projectile.vx + offsetY * projectile.vy) / projectileSpeedSquared;
  if (timeToClosestPoint <= 0 || timeToClosestPoint > 0.85) return null;

  const closestOffsetX = offsetX - projectile.vx * timeToClosestPoint;
  const closestOffsetY = offsetY - projectile.vy * timeToClosestPoint;
  const closestDistanceSquared = closestOffsetX * closestOffsetX + closestOffsetY * closestOffsetY;

  const dangerRadius = enemyRadius + (projectile.radius || 9) + 26;
  if (closestDistanceSquared >= dangerRadius * dangerRadius) return null;

  const projectileSpeed = Math.sqrt(projectileSpeedSquared);
  const leftNormalX = -projectile.vy / projectileSpeed;
  const leftNormalY = projectile.vx / projectileSpeed;

  let evadeDirX = 0;
  let evadeDirY = 0;

  if (closestDistanceSquared > 0.0001) {
    const closestDistance = Math.sqrt(closestDistanceSquared);
    let sideX = closestOffsetX / closestDistance;
    let sideY = closestOffsetY / closestDistance;

    if (preferredSide !== 0) {
      const alignmentWithLeft = sideX * leftNormalX + sideY * leftNormalY;
      if (Math.sign(alignmentWithLeft) !== Math.sign(preferredSide)) {
        sideX = leftNormalX * preferredSide;
        sideY = leftNormalY * preferredSide;
      }
    }
    evadeDirX = sideX;
    evadeDirY = sideY;
  } else {
    // Projectile is aimed dead-center; sidestep in the direction of existing momentum or preferred side
    const velocityAlignment = leftNormalX * enemyVx + leftNormalY * enemyVy;
    const chosenSide = preferredSide !== 0 ? preferredSide : (velocityAlignment < 0 ? -1 : 1);
    evadeDirX = leftNormalX * chosenSide;
    evadeDirY = leftNormalY * chosenSide;
  }

  if (out) {
    out.x = evadeDirX;
    out.y = evadeDirY;
    out.timeToImpact = timeToClosestPoint;
    return out;
  }

  return {
    x: evadeDirX,
    y: evadeDirY,
    timeToImpact: timeToClosestPoint
  };
}

/**
 * Computes lateral deflection and perimeter-sliding steering around solid resource shapes
 * (ignoring tiny eggs and passable terrain props like bushes).
 * Reuses a module-level result object to avoid per-frame allocations.
 */
export function getShapeManeuverVector(posX, posY, radius, goalDirX, goalDirY, shapes, unitId = 0) {
  if (!shapes || shapes.length === 0) {
    _maneuverResult.steerX = 0;
    _maneuverResult.steerY = 0;
    _maneuverResult.hasObstacle = false;
    return _maneuverResult;
  }

  let totalSteerX = 0;
  let totalSteerY = 0;
  let hasObstacle = false;

  const leftOfGoalX = -goalDirY;
  const leftOfGoalY = goalDirX;

  const candidateShapes = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
    ? shapes._spatialGrid.query(posX, posY, radius + 111, _nearbyShapesScratch, 26)
    : shapes;

  for (let i = 0; i < candidateShapes.length; i++) {
    const shape = candidateShapes[i];
    if (shape.dead || shape.destroyed || shape.type === 'egg' || shape.isPassable || shape.config?.isPassable) {
      continue;
    }

    const toShapeX = shape.x - posX;
    const toShapeY = shape.y - posY;
    const clearanceRadius = radius + shape.radius + 26;
    const lookAheadDistance = clearanceRadius + 85;

    if (Math.abs(toShapeX) > lookAheadDistance || Math.abs(toShapeY) > lookAheadDistance) {
      continue;
    }

    const distanceSquared = toShapeX * toShapeX + toShapeY * toShapeY;
    if (distanceSquared > lookAheadDistance * lookAheadDistance || distanceSquared < 0.001) {
      continue;
    }

    const distance = Math.sqrt(distanceSquared);
    const forwardDistance = toShapeX * goalDirX + toShapeY * goalDirY;
    if (forwardDistance < -clearanceRadius * 0.35 && distance > clearanceRadius) {
      continue;
    }

    const sidewaysDistance = toShapeX * leftOfGoalX + toShapeY * leftOfGoalY;
    const absSidewaysDistance = Math.abs(sidewaysDistance);

    if (absSidewaysDistance < clearanceRadius && forwardDistance < lookAheadDistance) {
      hasObstacle = true;

      // Steer away from whichever side the obstacle is on (break exact ties by unitId)
      const deflectSide = absSidewaysDistance < 1.0
        ? (unitId % 2 === 0 ? 1 : -1)
        : (sidewaysDistance > 0 ? -1 : 1);

      const sidewaysOverlapRatio = (clearanceRadius - absSidewaysDistance) / clearanceRadius;
      const forwardUrgency = Math.max(0.4, (lookAheadDistance - Math.max(0, forwardDistance)) / lookAheadDistance);
      const steerStrength = sidewaysOverlapRatio * forwardUrgency * 1.6;

      totalSteerX += leftOfGoalX * deflectSide * steerStrength;
      totalSteerY += leftOfGoalY * deflectSide * steerStrength;

      // When already inside the clearance bubble, slide tangentially around the obstacle
      if (distance < clearanceRadius) {
        const awayFromShapeX = -toShapeX / distance;
        const awayFromShapeY = -toShapeY / distance;

        const tangentAX = -awayFromShapeY;
        const tangentAY = awayFromShapeX;
        const tangentBX = awayFromShapeY;
        const tangentBY = -awayFromShapeX;

        const alignA = tangentAX * goalDirX + tangentAY * goalDirY;
        const alignB = tangentBX * goalDirX + tangentBY * goalDirY;
        const slideTangentX = alignA >= alignB ? tangentAX : tangentBX;
        const slideTangentY = alignA >= alignB ? tangentAY : tangentBY;

        const proximityRatio = (clearanceRadius - distance) / clearanceRadius;
        totalSteerX += slideTangentX * proximityRatio * 1.5;
        totalSteerY += slideTangentY * proximityRatio * 1.5;

        // Push gently outward without fighting forward goal progress
        const outwardVsGoal = awayFromShapeX * goalDirX + awayFromShapeY * goalDirY;
        let safePushX = awayFromShapeX;
        let safePushY = awayFromShapeY;
        if (outwardVsGoal < 0) {
          safePushX -= outwardVsGoal * goalDirX;
          safePushY -= outwardVsGoal * goalDirY;
        }
        totalSteerX += safePushX * proximityRatio * 1.2;
        totalSteerY += safePushY * proximityRatio * 1.2;
      }
    }
  }

  const maxSteerStrength = 2.2;
  const steerMagnitudeSquared = totalSteerX * totalSteerX + totalSteerY * totalSteerY;
  if (steerMagnitudeSquared > maxSteerStrength * maxSteerStrength) {
    const steerMagnitude = Math.sqrt(steerMagnitudeSquared);
    totalSteerX = (totalSteerX / steerMagnitude) * maxSteerStrength;
    totalSteerY = (totalSteerY / steerMagnitude) * maxSteerStrength;
  }

  _maneuverResult.steerX = totalSteerX;
  _maneuverResult.steerY = totalSteerY;
  _maneuverResult.hasObstacle = hasObstacle;
  return _maneuverResult;
}
