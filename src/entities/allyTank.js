import { CONFIG, getTankRenderParts, getDynamicTankRenderParts, getRotaryBarrelColors, getRotaryDrumSeamFractions, getOuterArmorLayers, getOrbitShieldNodes, computeStrokeColor, resolveSolidColor, applyCanvasFill, applyCanvasStroke } from '../core/config.js';
import { findEvolutionPath } from '../core/progression.js';
import { WeaponSystem, WEAPON_TYPE } from './weapons.js';
import { tintHexColor } from './shapes.js';
import { ENEMY_BURNING_DEATH_CHANCE, drawEnemyBurningEffect } from './enemy.js';
import { syncUnitChassisAndStats } from './unitModifiers.js';
import { solveBallisticIntercept, getShapeManeuverVector } from './enemyMath.js';
import { AllyCommunicationSystem } from './allyComms.js';
import { getRiverSpeedMultiplier } from '../core/terrainRenderer.js';
import { getCustomPartWorldPose } from '../core/customTanks.js';
import { stepRealTankDrive, applyRealTankDrag, normalizeTankAngle, stepLimitedCasemateAim } from '../core/tankPhysics.js';
import {
  drawRealTankChassis,
  applyBodyShade,
  drawOtherworldBlankChassis,
  drawGustavChassis,
  drawVickersChassis,
  drawPanzer3Chassis,
  drawPz38tChassis,
  drawBt7Chassis,
  drawM3StuartChassis,
  drawCrusaderChassis,
  drawCromwellChassis,
  drawChurchillChassis,
  drawBlackPrinceChassis,
  drawHaGoChassis,
  drawChiHaChassis,
  drawChiNuChassis,
  drawChiRiChassis,
  drawShermanChassis,
  drawT34Chassis,
  drawKv1Chassis,
  drawPershingChassis,
  drawHerrscherChassis,
  drawT28Chassis,
  drawIs2Chassis,
  getCustomChassisModel,
  getCustomChassisMaxExtent
} from '../core/realTankRenderer.js';

const _allyShapeQueryScratch = [];
const _allyEnemyQueryScratch = [];
const _allySolidObsScratch = [];
const _allyLosQueryScratch = [];
const _losGoalScratch = { x: 0, y: 0, side: 1 };
const _navChoiceScratch = { angle: 0, clearance: 0, useReverse: false, blocked: false };

function isBreakableTreeShape(shape) {
  return Boolean(
    shape &&
    (shape.isTree || shape.config?.isTree) &&
    !(shape.isIndestructible || shape.config?.isIndestructible)
  );
}

function findSolidLineBlocker(ax, ay, bx, by, shapes, clearance = 6, ignoreShape = null) {
  if (!shapes || shapes.length === 0) return null;
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return null;

  const segLen = Math.sqrt(lenSq);
  const midX = (ax + bx) * 0.5;
  const midY = (ay + by) * 0.5;
  const queryR = segLen * 0.5 + 140;
  const list = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
    ? shapes._spatialGrid.query(midX, midY, queryR, _allyLosQueryScratch, 64)
    : shapes;

  let closestBlocker = null;
  let closestT = Infinity;

  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (!s || s === ignoreShape || s.dead || s.destroyed || s.isPassable || s.config?.isPassable) continue;
    if (!(s.isSolidWall || s.config?.isSolidWall)) continue;

    const sR = s.radius || 24;
    // Skip if the target center itself lies deeply inside this obstacle
    const tdx = bx - s.x;
    const tdy = by - s.y;
    if (tdx * tdx + tdy * tdy < (sR * 0.45) * (sR * 0.45)) continue;

    const t = Math.max(0, Math.min(1, ((s.x - ax) * dx + (s.y - ay) * dy) / lenSq));
    if (t <= 0.01 || t >= 0.99) continue;

    const cx = ax + dx * t;
    const cy = ay + dy * t;
    const distSq = (s.x - cx) * (s.x - cx) + (s.y - cy) * (s.y - cy);
    const blockR = sR + clearance;
    if (distSq < blockR * blockR && t < closestT) {
      closestT = t;
      closestBlocker = s;
    }
  }

  return closestBlocker;
}

function isPointClearOfSolids(px, py, shapes, minClearance) {
  if (!shapes || shapes.length === 0) return true;
  const queryR = minClearance + 120;
  const list = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
    ? shapes._spatialGrid.query(px, py, queryR, _allyLosQueryScratch, 36)
    : shapes;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (!s || s.dead || s.destroyed || s.isPassable || s.config?.isPassable) continue;
    if (!(s.isSolidWall || s.config?.isSolidWall)) continue;
    const blockR = (s.radius || 24) + minClearance;
    const dx = px - s.x;
    const dy = py - s.y;
    if (dx * dx + dy * dy < blockR * blockR) return false;
  }
  return true;
}

function computeClearShotPosition(allyX, allyY, targetX, targetY, blocker, allyRadius, desiredDist, shapes, preferSide = 1, ignoreTarget = null) {
  const bR = blocker.radius || 24;
  const clearPad = allyRadius + 34;
  const toBlockerX = blocker.x - allyX;
  const toBlockerY = blocker.y - allyY;
  const toBlockerAng = Math.atan2(toBlockerY, toBlockerX);
  const toAllyFromTarget = Math.atan2(allyY - targetY, allyX - targetX);
  const perpX = -Math.sin(toBlockerAng);
  const perpY = Math.cos(toBlockerAng);
  const clampedDist = Math.max(180, Math.min(540, desiredDist || Math.hypot(targetX - allyX, targetY - allyY)));

  const committedSide = preferSide >= 0 ? 1 : -1;
  let bestX = 0;
  let bestY = 0;
  let bestSide = committedSide;
  let bestScore = Infinity;

  const evalCandidate = (cx, cy, side) => {
    if (!isPointClearOfSolids(cx, cy, shapes, clearPad)) return;
    if (findSolidLineBlocker(cx, cy, targetX, targetY, shapes, 6, ignoreTarget)) return;
    const travel = Math.hypot(cx - allyX, cy - allyY);
    const sideBonus = (side === committedSide) ? -90 : 0;
    const score = travel + sideBonus;
    if (score < bestScore) {
      bestScore = score;
      bestX = cx;
      bestY = cy;
      bestSide = side;
    }
  };

  // Candidate ring around the blocking rock/tree (quickest peek-out angles)
  const radii = [bR + allyRadius + 58, bR + allyRadius + 128];
  const shiftAngles = [0, 0.42, -0.42];
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const side = sideIdx === 0 ? 1 : -1;
    const basePerpAng = toBlockerAng + side * (Math.PI * 0.5);
    for (let rIdx = 0; rIdx < radii.length; rIdx++) {
      const r = radii[rIdx];
      for (let aIdx = 0; aIdx < shiftAngles.length; aIdx++) {
        const ang = basePerpAng + shiftAngles[aIdx] * side;
        evalCandidate(blocker.x + Math.cos(ang) * r, blocker.y + Math.sin(ang) * r, side);
      }
    }
  }

  // Wider arc candidates orbiting around the target at preferred combat range
  const orbitOffsets = [0.55, 0.95, 1.35, 1.8];
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const side = sideIdx === 0 ? 1 : -1;
    for (let i = 0; i < orbitOffsets.length; i++) {
      const ang = toAllyFromTarget + side * orbitOffsets[i];
      evalCandidate(targetX + Math.cos(ang) * clampedDist, targetY + Math.sin(ang) * clampedDist, side);
    }
  }

  if (bestScore < Infinity) {
    _losGoalScratch.x = bestX;
    _losGoalScratch.y = bestY;
    _losGoalScratch.side = bestSide;
    return _losGoalScratch;
  }

  // Fallback when boxed behind a cluster: walk tangentially past the blocker on committed side
  const fallbackSide = preferSide >= 0 ? 1 : -1;
  const fallR = bR + allyRadius + 82;
  _losGoalScratch.x = blocker.x + perpX * fallbackSide * fallR;
  _losGoalScratch.y = blocker.y + perpY * fallbackSide * fallR;
  _losGoalScratch.side = fallbackSide;
  return _losGoalScratch;
}

function computeTrackedCorridorClearance(x, y, angle, maxDist, halfWidth, frontOffset, solidObs) {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  let minClear = maxDist;
  for (let i = 0; i < solidObs.length; i++) {
    const s = solidObs[i];
    const sR = s.radius || 24;
    const dx = s.x - x;
    const dy = s.y - y;
    const along = dx * ux + dy * uy;
    if (along <= 0) continue;
    const lat = Math.abs(-dx * uy + dy * ux);
    const hardR = Math.max(8, halfWidth - 4) + sR;
    const blockR = halfWidth + sR;
    if (lat >= blockR) continue;
    const dist = Math.hypot(dx, dy);
    // If already grazing alongside this rock within the soft margin, allow driving parallel/past
    if (lat >= hardR && dist < blockR + frontOffset && (along / Math.max(1, dist)) < 0.35) {
      continue;
    }
    const chord = Math.sqrt(Math.max(0, blockR * blockR - lat * lat));
    const hitDist = Math.max(0, along - chord - frontOffset);
    if (hitDist < minClear) {
      minClear = hitDist;
      if (minClear <= 0) return 0;
    }
  }
  return minClear;
}

function computeTrackedNavChoice(x, y, hullAngle, goalAngle, lookAhead, halfWidth, frontOffset, solidObs, hullTurnSpeed, commitAngle, commitTimer, preferSide, allowReverse = true) {
  const isHeavy = hullTurnSpeed < 1.2;
  const goalClear = computeTrackedCorridorClearance(x, y, goalAngle, lookAhead, halfWidth, frontOffset, solidObs);
  const directNeeded = Math.min(lookAhead * 0.72, Math.max(120, frontOffset + 120));
  if (goalClear >= directNeeded && (commitTimer <= 0 || goalClear >= directNeeded + 90)) {
    _navChoiceScratch.angle = goalAngle;
    _navChoiceScratch.clearance = goalClear;
    _navChoiceScratch.useReverse = false;
    _navChoiceScratch.blocked = false;
    return _navChoiceScratch;
  }

  // Test goal, hull forward, hull reverse, and 16 compass headings (zero allocations)
  const stepCount = 16;
  const stepRad = (Math.PI * 2) / stepCount;
  const hasCommit = commitTimer > 0 && Number.isFinite(commitAngle);
  const minUsableClear = Math.max(70, halfWidth * 0.55);

  let bestScore = -1e9;
  let bestAngle = goalAngle;
  let bestClear = goalClear;
  let bestRev = false;

  for (let i = 0; i < stepCount + 3; i++) {
    let cand;
    if (i < stepCount) {
      cand = normalizeTankAngle(goalAngle + i * stepRad);
    } else if (i === stepCount) {
      cand = goalAngle;
    } else if (i === stepCount + 1) {
      cand = hullAngle;
    } else {
      if (!allowReverse) continue;
      cand = normalizeTankAngle(hullAngle + Math.PI);
    }

    const clear = computeTrackedCorridorClearance(x, y, cand, lookAhead, halfWidth, frontOffset, solidObs);
    const diffFwd = Math.abs(normalizeTankAngle(cand - hullAngle));
    const diffRev = Math.abs(normalizeTankAngle(cand - (hullAngle + Math.PI)));
    const useRev = allowReverse
      ? (isHeavy ? (diffRev < diffFwd - 0.24) : (diffRev < diffFwd - 0.45))
      : false;
    const turnDiff = useRev ? diffRev : diffFwd;

    const clearNorm = Math.min(1, clear / lookAhead);
    const alignGoal = Math.cos(normalizeTankAngle(cand - goalAngle));
    const turnPenalty = (turnDiff / Math.PI) * (isHeavy ? 0.92 : 0.42);
    let score = clearNorm * 2.85 + alignGoal * 1.1 - turnPenalty;

    if (clear < minUsableClear) {
      score -= 2.2 * (1 - clear / minUsableClear);
    }

    if (preferSide) {
      const sideSin = Math.sin(normalizeTankAngle(cand - goalAngle));
      if (sideSin * preferSide > 0.15) {
        score += 0.45;
      }
    }

    if (hasCommit && clear >= minUsableClear) {
      const commitAlign = Math.cos(normalizeTankAngle(cand - commitAngle));
      if (commitAlign > 0) {
        score += commitAlign * 1.25;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestAngle = cand;
      bestClear = clear;
      bestRev = useRev;
    }
  }

  _navChoiceScratch.angle = bestAngle;
  _navChoiceScratch.clearance = bestClear;
  _navChoiceScratch.useReverse = bestRev;
  _navChoiceScratch.blocked = goalClear < directNeeded;
  return _navChoiceScratch;
}

function getSkillPointsForLevel(level) {
  const cfg = CONFIG.PLAYER.skillPointSchedule;
  if (level <= 1) return 0;
  if (level <= cfg.linearCapLevel) return level - 1;
  let points = cfg.linearCapLevel - 1;
  cfg.milestoneLevels.forEach(mLevel => {
    if (level >= mLevel) points++;
  });
  return Math.min(cfg.maxPoints, points);
}

const ALLY_STAT_KEYS = [
  'regenRate',
  'maxHp',
  'bodyDamage',
  'shellSpeed',
  'shellPenetration',
  'shellDamage',
  'reloadSpeed',
  'moveSpeed'
];

const ROLE_STAT_PROFILES = {
  rammer: {
    stats: [5, 7, 7, 0, 0, 0, 7, 7],
    priority: ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate', 'reloadSpeed']
  },
  smasher: {
    stats: [5, 10, 10, 0, 0, 0, 0, 8],
    priority: ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
  },
  autosmasher: {
    stats: [5, 10, 10, 0, 1, 1, 0, 6],
    priority: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate', 'shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed']
  },
  drone: {
    stats: [0, 2, 3, 7, 7, 7, 0, 7],
    priority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'moveSpeed', 'maxHp', 'bodyDamage', 'reloadSpeed', 'regenRate']
  },
  necromancer: {
    stats: [0, 0, 0, 7, 7, 7, 5, 7],
    priority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'moveSpeed', 'reloadSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  },
  sniper: {
    stats: [0, 0, 0, 7, 7, 7, 5, 7],
    priority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'reloadSpeed', 'moveSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  },
  heavy: {
    stats: [0, 2, 2, 6, 7, 7, 4, 5],
    priority: ['shellPenetration', 'shellDamage', 'shellSpeed', 'reloadSpeed', 'moveSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  },
  trapper: {
    stats: [1, 3, 2, 4, 7, 7, 5, 4],
    priority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'maxHp', 'shellSpeed', 'moveSpeed', 'bodyDamage', 'regenRate']
  },
  skirmisher: {
    stats: [0, 2, 2, 4, 6, 6, 6, 7],
    priority: ['moveSpeed', 'reloadSpeed', 'shellPenetration', 'shellDamage', 'shellSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  },
  healer: {
    stats: [1, 3, 0, 5, 7, 7, 7, 3],
    priority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed', 'maxHp', 'regenRate']
  },
  bullet: {
    stats: [0, 0, 0, 7, 7, 7, 7, 5],
    priority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  }
};

const HEALER_CHASSIS_SET = new Set(['healer', 'medic', 'ambulance', 'paramedic', 'scientist', 'nurse', 'trihealer', 'analyzer', 'psychiatrist', 'soother', 'renovator', 'physician']);
const SMASHER_ONLY_SET = new Set(['smasher', 'megasmasher', 'landmine', 'spike', 'bonker', 'banger', 'smasherdrifter', 'accelerator', 'pion']);
const ALL_SMASHER_SET = new Set(['smasher', 'megasmasher', 'landmine', 'autosmasher', 'spike', 'bonker', 'banger', 'smasherdrifter', 'accelerator', 'oversmasher', 'pion', 'revolutioner']);
const NECRO_CHASSIS_SET = new Set(['underseer', 'necromancer', 'maleficitor', 'infestor', 'prophet', 'prodigy', 'conjurer']);
const DRONE_CHASSIS_SET = new Set([
  'director', 'spawner', 'cruiser', 'overseer', 'overlord', 'manager', 'inspector', 'superintendent', 'honcho', 'directordrive',
  'foreman', 'foredriver', 'tyrant', 'autooverlord', 'overczar', 'general', 'spectre', 'headsman',
  'kingpin', 'despot', 'conveyor', 'warship', 'battleship', 'factory', 'autofactory', 'captain', 'productionist', 'baltimore', 'hangar', 'cruiserdrive', 'overtrapper',
  'overgunner', 'overdoubletwin', 'overdoublegunner', 'doublecorvette', 'overtrapguard', 'coalesce', 'banshee', 'pixie', 'autooverseer', 'oversmasher', 'overdrive', 'commander', 'carrier', 'autocruiser',
  'whirlwind', 'tornado', 'hurricane', 'megatornado', 'tempest', 'thunderbolt', 'typhoon', 'blizzard'
]);
const LONG_SNIPER_CHASSIS_SET = new Set([
  'sniper', 'marksman', 'rifle', 'autorifle', 'ransacker', 'thunderclap', 'crossbow', 'ballista', 'armsman', 'musket', 'doublemusket', 'flintlock', 'revolver', 'nimrod', 'fork',
  'bushwhacker', 'executor', 'railgun', 'coilgun', 'sharpshooter', 'buttbuttin', 'assassin', 'autoassassin', 'hitman', 'sniper3', 'enforcer', 'courser', 'deadeye', 'ranger', 'stalker', 'hunter',
  'autohunter', 'xhunter', 'poacher', 'ordnance', 'predator', 'megahunter', 'prober', 'scoper', 'butcher', 'reverberator', 'machgun'
]);
const SNIPER_CHASSIS_SET = new Set([
  'sniper', 'marksman', 'rifle', 'autorifle', 'ransacker', 'thunderclap', 'crossbow', 'ballista', 'armsman', 'musket', 'doublemusket', 'flintlock', 'revolver', 'nimrod', 'fork',
  'bushwhacker', 'executor', 'railgun', 'coilgun', 'sharpshooter', 'buttbuttin', 'assassin', 'autoassassin', 'hitman', 'sniper3', 'enforcer', 'courser', 'deadeye', 'ranger', 'stalker', 'hunter',
  'autohunter', 'xhunter', 'poacher', 'ordnance', 'predator', 'megahunter', 'prober', 'scoper', 'butcher', 'reverberator', 'machgun', 'dual', 'doubledual', 'threefold', 'heat', 'minigun', 'autominigun', 'bentminigun', 'bentdoubleminigun', 'flexedminigun', 'shredder', 'junker', 'streamliner', 'cropduster', 'zipper', 'widget'
]);
const HEAVY_CHASSIS_SET = new Set([
  'pounder', 'artillery', 'autoartillery', 'queller', 'force', 'foctillery', 'discharger', 'blare', 'outrider', 'unity', 'mortar', 'beekeeper', 'destroyer', 'conqueror', 'blower', 'launcher',
  'fieldgun', 'twister', 'beehive', 'pitcher', 'projector', 'heaver', 'autolauncher', 'launcherhurler', 'inception', 'annihilator', 'hybrid', 'skimmer', 'rocketeer',
  'glider', 'firework', 'gustav', 'tiger', 'herrscher', 'munition', 'vortex', 'subverter', 'deathstar', 'seriemas', 'supplant', 'pumper', 'ruination'
]);
const TRAPPER_CHASSIS_SET = new Set([
  'trapper', 'trapguard', 'autotrapguard', 'tritrapper', 'twintrapper', 'twintrapperflank', 'waarrk', 'hutch', 'cog', 'expeller', 'coalesce', 'autotwintrapper', 'megatwintrapper', 'machinetrapper', 'automachinetrapper', 'gunnertrapper', 'equalizer',
  'autotrapper', 'hexatrapper', 'fortress', 'septatrapper', 'barricade', 'builder',
  'autobuilder', 'architect', 'constructor', 'engineer', 'forger', 'boomer', 'assembler', 'whirlguard', 'frother', 'dieseltrapper', 'scout', 'encircler', 'machinemech', 'trimachine', 'deviation', 'pinwheel', 'outrider', 'machinemegatrapper', 'peashooter', 'incarcerator', 'mechguard', 'tritrapguard', 'garrison', 'overtrapguard', 'custodian', 'tricker', 'tripen', 'trimech', 'prodigy', 'trimegatrapper', 'tripletwintrapper', 'hewntrapper', 'autotwintrapperflank', 'bentdoubletrapper', 'doubleflanktrapper', 'doubleequalizer', 'satellite', 'guardrail', 'sealer', 'setup', 'pentatrapper', 'fungus', 'bentcatcher', 'blockade', 'chipmunk', 'pen', 'mech', 'operator', 'interner', 'autopen', 'cobbler', 'automech', 'sawedoff', 'sty', 'technician'
]);
const SKIRMISHER_CHASSIS_SET = new Set([
  'triangle', 'fighter', 'drifter', 'sidewinder', 'skyfinder', 'interceptor', 'vulture', 'phoenix', 'bomber', 'autotriangle', 'autobooster',
  'surfer', 'eagle', 'condor', 'defect', 'deficiency', 'bozo', 'cockatiel', 'integrator', 'quadangle', 'contestant', 'avian', 'raven', 'shoebill', 'erne', 'shotgun', 'pelletshot', 'dualbarrel', 'hewndouble', 'hewntriple', 'skewndouble', 'autohewndouble', 'hewnflankdouble', 'hewngunner', 'striker'
]);
const BROADSIDE_CHASSIS_SET = new Set([
  'fighter', 'drifter', 'sidewinder', 'skyfinder'
]);

function getBroadsideProfile(chassisKey, turrets) {
  if (!BROADSIDE_CHASSIS_SET.has(chassisKey) || !Array.isArray(turrets) || turrets.length === 0) {
    return null;
  }
  let hasFrontCannon = false;
  let hasManualSideCannon = false;
  let hasAutoSideCannon = false;
  let frontProjSpeed = 0;
  let sideProjSpeed = 0;

  for (let i = 0; i < turrets.length; i++) {
    const t = turrets[i];
    if (!t || !t.shootsBullet || t.type === WEAPON_TYPE.DRONE_SPAWNER || t.isTrap) continue;
    const normAng = Math.abs(Math.atan2(Math.sin(t.angleOffset || 0), Math.cos(t.angleOffset || 0)));
    if (normAng <= 0.42 && !t.isAutoTurret && (t.damage ?? 1) >= 0.25) {
      hasFrontCannon = true;
      if (t.shellSpeed && t.shellSpeed > frontProjSpeed) frontProjSpeed = t.shellSpeed;
    } else if (normAng >= 1.25 && normAng <= 1.90) {
      if (t.isAutoTurret) {
        hasAutoSideCannon = true;
      } else {
        hasManualSideCannon = true;
      }
      if (t.shellSpeed && t.shellSpeed > sideProjSpeed) sideProjSpeed = t.shellSpeed;
    }
  }

  if (!hasManualSideCannon && !hasAutoSideCannon) return null;

  let broadsideWeight = 0.56;
  let orbitRadius = 295;
  if (!hasFrontCannon) {
    broadsideWeight = 1.0;
    orbitRadius = 310;
  } else if (chassisKey === 'sidewinder') {
    broadsideWeight = 0.72;
    orbitRadius = 315;
  } else if (!hasManualSideCannon && hasAutoSideCannon) {
    // Auto side turrets (e.g., Skyfinder) track independently while orbiting, so keep front gun active more often
    broadsideWeight = 0.22;
    orbitRadius = 295;
  }

  return {
    hasFrontCannon,
    hasManualSideCannon,
    hasAutoSideCannon,
    frontProjSpeed,
    sideProjSpeed,
    broadsideWeight,
    orbitRadius
  };
}

const _evadeThreatsPool = [];
const _evadeThreatsActive = [];
const _evadeNearShapesScratch = [];
const _evadeNearEnemiesScratch = [];
const _evadeResultScratch = {
  x: 0,
  y: 0,
  bulletDirX: 0,
  bulletDirY: 0,
  chosenSide: 1,
  timeToImpact: 0,
  urgency: 0
};
const _interceptScratch = { x: 0, y: 0 };

export function inferChassisRole(chassisKey) {
  if (!chassisKey || chassisKey === 'basic') return 'bullet';
  if (HEALER_CHASSIS_SET.has(chassisKey)) return 'healer';
  if (chassisKey === 'autosmasher' || chassisKey === 'revolutioner') return 'autosmasher';
  if (SMASHER_ONLY_SET.has(chassisKey)) return 'smasher';
  if (chassisKey === 'booster') return 'rammer';
  if (NECRO_CHASSIS_SET.has(chassisKey)) return 'necromancer';
  if (DRONE_CHASSIS_SET.has(chassisKey)) return 'drone';
  if (SNIPER_CHASSIS_SET.has(chassisKey)) return 'sniper';
  if (HEAVY_CHASSIS_SET.has(chassisKey)) return 'heavy';
  if (TRAPPER_CHASSIS_SET.has(chassisKey)) return 'trapper';
  if (SKIRMISHER_CHASSIS_SET.has(chassisKey)) return 'skirmisher';

  const cfg = CONFIG.CHASSIS[chassisKey];
  if (!cfg) return 'bullet';
  if (cfg.isHealing) return 'healer';
  if (cfg.statRules?.blockBulletStats || cfg.outerArmor) return 'smasher';
  if (cfg.baseMaxDrones) return 'drone';
  return 'bullet';
}

function getDirectUnlockedEvolutions(currentKey, level, unlockedSet) {
  const results = [];
  const keys = Object.keys(CONFIG.CHASSIS);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (key === 'basic' || key === currentKey) continue;
    if (!unlockedSet.has(key)) continue;
    const cfg = CONFIG.CHASSIS[key];
    if (!cfg) continue;
    if (level < (cfg.reqLevel || 1)) continue;
    if (cfg.upgradesFrom && !cfg.upgradesFrom.includes(currentKey)) continue;
    results.push(key);
  }
  return results;
}

function getBestReachableDescendantInfo(startKey, unlockedSet, visited = new Set()) {
  if (visited.has(startKey)) return { maxReqLevel: 0, count: 0 };
  visited.add(startKey);
  const startCfg = CONFIG.CHASSIS[startKey];
  let maxReq = startCfg?.reqLevel || 1;
  let count = 1;

  const keys = Object.keys(CONFIG.CHASSIS);
  for (let i = 0; i < keys.length; i++) {
    const nextKey = keys[i];
    if (nextKey === 'basic' || !unlockedSet.has(nextKey)) continue;
    const cfg = CONFIG.CHASSIS[nextKey];
    if (!cfg) continue;
    if (cfg.upgradesFrom && cfg.upgradesFrom.includes(startKey)) {
      const sub = getBestReachableDescendantInfo(nextKey, unlockedSet, visited);
      if (sub.maxReqLevel > maxReq) maxReq = sub.maxReqLevel;
      count += sub.count;
    }
  }
  return { maxReqLevel: maxReq, count };
}

export function getDesiredStatMapForRole(role, telemetry = {}) {
  const base = ROLE_STAT_PROFILES[role] || ROLE_STAT_PROFILES.bullet;
  const stats = [...base.stats];
  const priority = [...base.priority];

  // Dynamically adapt stat investment to live battle telemetry
  const damageStress = telemetry.lowHpCount || 0;
  const kills = telemetry.kills || 0;
  const isNoBullet = (role === 'smasher' || role === 'rammer' || role === 'autosmasher');

  if (!isNoBullet) {
    if (damageStress >= 2) {
      // Shift 2 points from speed/glass-cannon stats into survivability when under heavy pressure
      stats[1] = Math.min(7, stats[1] + 2); // maxHp
      stats[0] = Math.min(7, stats[0] + 1); // regenRate
      if (stats[7] > 4) stats[7] -= 1;
      if (stats[3] > 4) stats[3] -= 1;
    } else if (kills >= 4 && damageStress === 0 && stats[6] < 7) {
      stats[6] = Math.min(7, stats[6] + 1); // reloadSpeed
    }
  }

  const map = {};
  for (let i = 0; i < ALLY_STAT_KEYS.length; i++) {
    map[ALLY_STAT_KEYS[i]] = stats[i] || 0;
  }
  return { map, priority };
}

function getBossDangerRadius(ally, boss) {
  const baseR = boss?.radius || 150;
  let hazardReach = baseR;
  if (boss?.config?.orbitShield) {
    const s = boss.config.orbitShield;
    hazardReach = Math.max(hazardReach, baseR * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
  }
  if (boss?.config?.outerArmor) {
    hazardReach = Math.max(hazardReach, baseR * (boss.config.outerArmor.radiusMultiplier ?? 1.4));
  }
  if (ally?.isSmasherClass?.() && !ally.isRetreatingToHeal) {
    return hazardReach + (ally?.radius || 25) + 45;
  }
  const dashPad = (boss?.config?.dashAbility || boss?.config?.boostAbility) ? 75 : 0;
  const retreatPad = ally?.isRetreatingToHeal ? 55 : 0;
  return hazardReach + (ally?.radius || 25) + 260 + dashPad + retreatPad;
}

function computeAllyBulletEvasion(ally, enemyBullets, shapes, enemies, isRammer, isRetreating, isSmasher = false) {
  if (!enemyBullets || enemyBullets.length === 0) return null;

  const activeSmasher = isSmasher && !isRetreating;
  const baseMaxDist = activeSmasher ? 175 : ((isRammer && !isRetreating) ? 250 : 370);
  const maxTimeHorizon = activeSmasher ? 0.45 : ((isRammer && !isRetreating) ? 0.72 : 1.05);
  const extraPad = activeSmasher ? 14 : ((isRammer && !isRetreating) ? 24 : 40);
  const threats = _evadeThreatsActive;
  threats.length = 0;

  for (let i = 0; i < enemyBullets.length; i++) {
    const proj = enemyBullets[i];
    if (!proj || proj.dead || proj.destroyed || (proj.damage || 0) <= 0) continue;

    const pVx = proj.vx || 0;
    const pVy = proj.vy || 0;
    const pSpeedSq = pVx * pVx + pVy * pVy;
    if (pSpeedSq <= 4) continue;

    const relX = ally.x - proj.x;
    const relY = ally.y - proj.y;
    if (Math.abs(relX) > 480 || Math.abs(relY) > 480) continue;

    const pSpeed = Math.sqrt(pSpeedSq);
    const maxDist = Math.min(480, Math.max(baseMaxDist, pSpeed * maxTimeHorizon + ally.radius + 40));
    if (Math.abs(relX) > maxDist || Math.abs(relY) > maxDist) continue;

    const distSq = relX * relX + relY * relY;
    if (distSq > maxDist * maxDist) continue;

    // Blend bullet velocity with partial ally velocity for closing prediction
    const relVx = pVx - ally.vx * 0.35;
    const relVy = pVy - ally.vy * 0.35;
    const relSpeedSq = relVx * relVx + relVy * relVy;
    if (relSpeedSq <= 4) continue;

    const tClosest = (relX * relVx + relY * relVy) / relSpeedSq;
    if (tClosest <= 0 || tClosest > maxTimeHorizon) continue;

    const perpX = relX - relVx * tClosest;
    const perpY = relY - relVy * tClosest;
    const perpDistSq = perpX * perpX + perpY * perpY;
    const dangerRadius = ally.radius + (proj.radius || 9) + extraPad;
    if (perpDistSq >= dangerRadius * dangerRadius) continue;

    const perpDist = Math.sqrt(perpDistSq);
    const clearanceRatio = Math.max(0.15, (dangerRadius - perpDist) / dangerRadius);
    const timeWeight = Math.max(0.25, 1.15 - (tClosest / maxTimeHorizon));
    const damageFactor = Math.min(1.6, 0.8 + (proj.damage || 10) * 0.015);
    const weight = clearanceRatio * timeWeight * damageFactor;

    const idx = threats.length;
    let slot = _evadeThreatsPool[idx];
    if (!slot) {
      slot = { proj: null, pVx: 0, pVy: 0, pSpeed: 0, tClosest: 0, perpX: 0, perpY: 0, perpDist: 0, weight: 0 };
      _evadeThreatsPool[idx] = slot;
    }
    slot.proj = proj;
    slot.pVx = pVx;
    slot.pVy = pVy;
    slot.pSpeed = pSpeed;
    slot.tClosest = tClosest;
    slot.perpX = perpX;
    slot.perpY = perpY;
    slot.perpDist = perpDist;
    slot.weight = weight;
    threats.push(slot);
  }

  if (threats.length === 0) return null;

  if (threats.length > 1) {
    threats.sort((a, b) => a.tClosest - b.tClosest);
  }
  const primary = threats[0];
  const bux = primary.pVx / primary.pSpeed;
  const buy = primary.pVy / primary.pSpeed;
  const normX = -buy;
  const normY = bux;

  const probeDist = ally.radius + 78;
  const nearShapes = _evadeNearShapesScratch;
  nearShapes.length = 0;
  if (shapes && shapes.length > 0) {
    const shapeCull = probeDist + ally.radius + 115;
    const shapeSource = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
      ? shapes._spatialGrid.query(ally.x, ally.y, shapeCull, _allyShapeQueryScratch, 40)
      : shapes;
    for (let j = 0; j < shapeSource.length; j++) {
      const sh = shapeSource[j];
      if (!sh || sh.dead || sh.destroyed || sh.type === 'egg') continue;
      if (Math.abs(sh.x - ally.x) <= shapeCull && Math.abs(sh.y - ally.y) <= shapeCull) {
        nearShapes.push(sh);
      }
    }
  }

  const nearEnemies = _evadeNearEnemiesScratch;
  nearEnemies.length = 0;
  if (enemies && enemies.length > 0 && !(isSmasher && !isRetreating)) {
    const enemySource = (enemies._spatialGrid && enemies._spatialGridLen === enemies.length)
      ? enemies._spatialGrid.query(ally.x, ally.y, probeDist + ally.radius + 95, _allyEnemyQueryScratch, 40)
      : enemies;
    for (let j = 0; j < enemySource.length; j++) {
      const en = enemySource[j];
      if (!en || en.dead || en.isDying || en.destroyed) continue;
      if (en.cloakAlpha !== undefined && en.cloakAlpha < 0.28) continue;
      const isBoss = Boolean(en.isBoss);
      if (!isBoss && isRammer && !isRetreating) continue;
      const maxEnReach = isBoss
        ? (getBossDangerRadius(ally, en) + probeDist)
        : (probeDist + ally.radius + (en.radius || 24) + 55);
      if (Math.abs(en.x - ally.x) <= maxEnReach && Math.abs(en.y - ally.y) <= maxEnReach) {
        nearEnemies.push(en);
      }
    }
  }

  // Evaluate both perpendicular dodge sides (+1 and -1) against nearby bullets, shapes, and enemies
  let chosenSide = 1;
  let bestSideScore = -Infinity;

  for (let sIdx = 0; sIdx < 2; sIdx++) {
    const side = sIdx === 0 ? 1 : -1;
    const candX = normX * side;
    const candY = normY * side;
    let score = 0;

    // Prefer moving away from the bullet's offset center if not dead-center
    if (primary.perpDist > 2) {
      const awayDot = (primary.perpX * candX + primary.perpY * candY) / primary.perpDist;
      score += awayDot * 3.0;
    }

    // Momentum & commitment hysteresis so ally does not jitter left-right
    const velDot = ally.vx * candX + ally.vy * candY;
    score += Math.max(-0.8, Math.min(1.2, velDot / 180));
    if (ally.evadeCommitSide !== 0) {
      score += (side === ally.evadeCommitSide) ? 0.95 : -0.4;
    }

    // Sample a short sidestep point and penalize secondary bullet overlap or obstacle hazards
    const probeX = ally.x + candX * probeDist;
    const probeY = ally.y + candY * probeDist;

    const checkLimit = Math.min(threats.length, 6);
    for (let j = 1; j < checkLimit; j++) {
      const t2 = threats[j];
      const stepT = Math.min(0.42, t2.tClosest);
      const futX = t2.proj.x + t2.pVx * stepT;
      const futY = t2.proj.y + t2.pVy * stepT;
      const pdx = probeX - futX;
      const pdy = probeY - futY;
      const safeR = ally.radius + (t2.proj.radius || 9) + 28;
      if (Math.abs(pdx) < safeR && Math.abs(pdy) < safeR) {
        const pdSq = pdx * pdx + pdy * pdy;
        if (pdSq < safeR * safeR) {
          score -= ((safeR - Math.sqrt(pdSq)) / safeR) * 3.4;
        }
      }
    }

    for (let j = 0; j < nearShapes.length; j++) {
      const sh = nearShapes[j];
      const dx = sh.x - probeX;
      const dy = sh.y - probeY;
      const minR = ally.radius + (sh.radius || 20) + 26;
      if (Math.abs(dx) > minR || Math.abs(dy) > minR) continue;
      const dSq = dx * dx + dy * dy;
      if (dSq < minR * minR) {
        const d = Math.sqrt(dSq);
        score -= ((minR - d) / minR) * (sh.type === 'alpha_pentagon' || sh.type === 'pentagon' ? 3.2 : 1.8);
      }
    }

    for (let j = 0; j < nearEnemies.length; j++) {
      const en = nearEnemies[j];
      const isBoss = Boolean(en.isBoss);
      const dx = en.x - probeX;
      const dy = en.y - probeY;
      const minR = isBoss
        ? getBossDangerRadius(ally, en)
        : (ally.radius + (en.radius || 24) + 55);
      if (Math.abs(dx) > minR || Math.abs(dy) > minR) continue;
      const dSq = dx * dx + dy * dy;
      if (dSq < minR * minR) {
        const d = Math.sqrt(dSq);
        score -= ((minR - d) / minR) * (isBoss ? 6.5 : 2.8);
      }
    }

    if (score > bestSideScore) {
      bestSideScore = score;
      chosenSide = side;
    }
  }

  let evadeX = normX * chosenSide;
  let evadeY = normY * chosenSide;
  let totalWeight = primary.weight;

  // Blend in secondary incoming threats to thread between multi-shot volleys
  const blendLimit = Math.min(threats.length, 5);
  for (let i = 1; i < blendLimit; i++) {
    const th = threats[i];
    const tNormX = -th.pVy / th.pSpeed;
    const tNormY = th.pVx / th.pSpeed;
    let sx = 0;
    let sy = 0;
    if (th.perpDist > 2) {
      sx = th.perpX / th.perpDist;
      sy = th.perpY / th.perpDist;
    } else {
      const align = (tNormX * evadeX + tNormY * evadeY) >= 0 ? 1 : -1;
      sx = tNormX * align;
      sy = tNormY * align;
    }
    const secW = th.weight * 0.55;
    evadeX = evadeX * totalWeight + sx * secW;
    evadeY = evadeY * totalWeight + sy * secW;
    totalWeight += secW;
  }

  const mag = Math.hypot(evadeX, evadeY) || 1;
  evadeX /= mag;
  evadeY /= mag;

  const urgency = Math.max(0.35, Math.min(1.5, 1.35 - (primary.tClosest / maxTimeHorizon) * 0.85 + Math.min(0.35, (threats.length - 1) * 0.12)));

  const directHitDist = ally.radius + (primary.proj.radius || 9) + 18;
  _evadeResultScratch.x = evadeX;
  _evadeResultScratch.y = evadeY;
  _evadeResultScratch.bulletDirX = bux;
  _evadeResultScratch.bulletDirY = buy;
  _evadeResultScratch.chosenSide = chosenSide;
  _evadeResultScratch.timeToImpact = primary.tClosest;
  _evadeResultScratch.willHitSoon = primary.perpDist <= directHitDist;
  _evadeResultScratch.threatCount = threats.length;
  _evadeResultScratch.urgency = urgency;
  return _evadeResultScratch;
}

let nextAllyUnitId = 1;

export class AllyTank {
  constructor(slotConfig, slotIndex, x, y, unlockedChassis = ['basic'], playerColor = null, initialPlayerChassis = 'basic') {
    this.unitId = nextAllyUnitId++;
    this.isAlly = true;
    this.slotIndex = slotIndex;
    this.id = slotConfig?.id || `ally_${slotIndex + 1}`;
    this.name = CONFIG.ALLIES.roster?.[slotIndex]?.name || slotConfig?.name || CONFIG.ALLIES.callsigns[slotIndex % CONFIG.ALLIES.callsigns.length] || `Ally ${slotIndex + 1}`;

    // Always match the player's color theme
    this.fillColor = playerColor?.fill || '#00b2e1';
    this.strokeColor = playerColor?.stroke || computeStrokeColor(this.fillColor);

    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = Math.random() * Math.PI * 2 - Math.PI;
    this.angularVel = 0;
    this.radius = CONFIG.PLAYER.radius || 25;
    this.accel = CONFIG.PLAYER.acceleration || 500;

    this.activeChassis = 'basic';
    this.level = 1;
    this.stats = {
      maxHp: 0,
      regenRate: 0,
      bodyDamage: 0,
      shellSpeed: 0,
      shellPenetration: 0,
      shellDamage: 0,
      reloadSpeed: 0,
      moveSpeed: 0
    };

    // Autonomous per-run AI personality & battle telemetry
    this.personalityAffinities = {
      bullet: 0.7 + Math.random() * 0.6,
      sniper: 0.7 + Math.random() * 0.6,
      drone: 0.7 + Math.random() * 0.6,
      rammer: 0.5 + Math.random() * 0.7,
      smasher: 0.5 + Math.random() * 0.7,
      heavy: 0.6 + Math.random() * 0.6,
      trapper: 0.55 + Math.random() * 0.6,
      skirmisher: 0.7 + Math.random() * 0.6
    };
    this.holdForSpecial45 = null;
    this.rollSpecialHoldDecision(unlockedChassis);

    this.telemetry = {
      lowHpCount: 0,
      hitsTaken: 0,
      kills: 0
    };
    this.preferredEarlyRole = this.pickInitialRole(unlockedChassis, slotIndex, initialPlayerChassis);
    this.currentRole = inferChassisRole(this.activeChassis);

    this.weaponSys = new WeaponSystem('basic');
    this.outerArmorAngle = 0;
    this.outerArmorTime = 0;

    this.maxHp = CONFIG.PLAYER.baseMaxHp;
    this.hp = this.maxHp;
    this.iFrameTimer = 0;
    this.flashTimer = 0;
    this.flashCooldown = 0;
    this.dashTimer = 0;
    this.timeSinceLastDamage = 999;
    this.cloakAlpha = 1.0;
    this.sonarTimer = 0;
    this.lastAttacker = null;
    this.lastAttackerTimer = 0;

    // Lifecycle & Downed/Revive State
    this.isDowned = false;
    this.downedTimer = 0;
    this.isBurningDowned = false;
    this.burnElapsed = 0;
    this.burnSeed = 0;
    this.reviveProgress = 0;
    this.isBeingRevived = false;
    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 0.36;
    this.deathScale = 1.0;
    this.deathAlpha = 1.0;
    this.destroyed = false;
    this.respawnAtWave = null;
    this.godMode = false;
    this.orderedEvolution = null;
    this.adminLockedChassis = null;
    this.adminLockedStats = false;
    this.adminMinLevel = 1;

    // Player-like Movement, Cursor Aiming & Target Commitment
    this.aimWorldX = x + Math.cos(this.angle) * 200;
    this.aimWorldY = y + Math.sin(this.angle) * 200;
    this.aimReactionTimer = 0;
    this.aimNoisePhase = Math.random() * Math.PI * 2;
    this.lastCombatTarget = null;
    this.isFiringLatched = false;
    this.isRechargingEnergy = false;
    this.isRechargingSecondaryEnergy = false;
    this.postKillFollowThrough = 0;

    this.inputMoveX = 0;
    this.inputMoveY = 0;
    this.roamAngle = (slotIndex * 2.1) + Math.random() * 0.8;
    this.roamDist = 175 + slotIndex * 28;
    this.roamTimer = 2.0 + Math.random() * 2.5;
    this.strafePhase = Math.random() * Math.PI * 2;
    this.goalHoldTimer = 0;
    this.lockedEnemy = null;
    this.lockedShape = null;
    this.lastSeenEnemy = null;
    this.lastSeenEnemyX = 0;
    this.lastSeenEnemyY = 0;
    this.lastSeenEnemyVx = 0;
    this.lastSeenEnemyVy = 0;
    this.lastSeenEnemyRadius = 24;
    this.lostSightTimer = 0;
    this.hasReachedLastSeen = false;
    this.searchWaypointX = null;
    this.searchWaypointY = null;
    this.searchWaypointTimer = 0;
    this.searchSweepPhase = Math.random() * Math.PI * 2;
    this.isRetreatingToHeal = false;

    this.smoothTargetVx = 0;
    this.smoothTargetVy = 0;
    this.evadeCommitSide = 0;
    this.evadeThreatTimer = 0;
    this.smoothEvadeX = 0;
    this.smoothEvadeY = 0;
    this.evadeInfluence = 0;
    this.orbitDir = (slotIndex % 2 === 0) ? 1 : -1;
    this.orbitTimer = 2.5 + Math.random() * 2.5;
    this.broadsideMode = 'broadside';
    this.broadsideModeTimer = 3.2 + Math.random() * 2.2;
    this.isBroadsideOrbiting = false;
    this._obstacleDetourSide = (slotIndex % 2 === 0) ? 1 : -1;
    this._obstacleDetourTimer = 0;
    this._losFlankSide = (slotIndex % 2 === 0) ? 1 : -1;
    this._losFlankTimer = 0;
    this._losTargetBlocked = false;
    this._stuckTimer = 0;
    this._stuckEscapeTimer = 0;
    this._navDetourAngle = null;
    this._navDetourTimer = 0;
    this._navReverseMode = false;
    this._navEscapePhase = 0;
    this._navEscapePhaseTimer = 0;
    this._navEscapeHeading = 0;
    this._navEscapeDir = -1;
    this._navEscapeSteerBias = 0;
    this._navEscapeStartX = x;
    this._navEscapeStartY = y;
    this._stuckAnchorX = x;
    this._stuckAnchorY = y;
    this._stuckAnchorTimer = 0;
    this._stuckConsecutiveCount = 0;
    this.currentTask = 'ESCORT';

    // Morale & Communication
    this.morale = 65;
    this.moraleState = 'NORMAL';
    this.chatText = null;
    this.chatTimer = 0;
    this.chatDuration = 2.2;
    this.chatCooldown = 1.5 + slotIndex * 0.8;
    this.moraleCommentCooldown = 3.5;
    this.banterCooldown = 7.0 + Math.random() * 8.0 + slotIndex * 2.5;
    this.jeerCooldown = 5.5 + Math.random() * 6.5;
    this.pendingReply = null;

    this._activeHumansScratch = [];
    this._shapeDpsTickMap = new Map();
    this._healCandidatesScratch = [];
    this._healDronePoolsScratch = [];
    this._activeBossScratch = [];
    this._weaponFireInputScratch = { primary: false, secondary: false };
    this._droneCtrlScratch = {
      mode: 'IDLE',
      targetX: 0,
      targetY: 0,
      attackTarget: null,
      spinReverse: false,
      autoCycleCharge: true,
      detonatePressed: false
    };
    this._searchTargetScratch = {
      enemy: null,
      x: 0,
      y: 0,
      navX: 0,
      navY: 0,
      vx: 0,
      vy: 0,
      radius: 24,
      distToMe: 0,
      lostAge: 0
    };
    this._fallbackAnchor = { x: this.x, y: this.y, radius: 25, isDowned: true };

    this.syncLevelAndProgression(1, unlockedChassis, {}, false, initialPlayerChassis, []);
  }

  setColorTheme(fillColor, strokeColor) {
    if (fillColor) {
      this.fillColor = fillColor;
      this.strokeColor = strokeColor || computeStrokeColor(fillColor);
      const drones = this.weaponSys?.drones;
      if (Array.isArray(drones)) {
        for (let i = 0; i < drones.length; i++) {
          const d = drones[i];
          if (!d) continue;
          if (!d.customColor) d.color = this.fillColor;
          if (!d.customStrokeColor) d.strokeColor = this.strokeColor;
        }
      }
    }
  }

  rollSpecialHoldDecision(unlockedChassis = ['basic']) {
    const unlockedSet = new Set(unlockedChassis);
    // Small organic chance to stay Basic until 45 for Auto Tank
    if (unlockedSet.has('autotank') && Math.random() < 0.12) {
      this.holdForSpecial45 = 'autotank';
    } else {
      this.holdForSpecial45 = null;
    }
  }

  pickInitialRole(unlockedChassis = ['basic'], slotIndex = 0, playerChassis = 'basic') {
    const unlockedSet = new Set(['basic', ...(unlockedChassis || [])]);
    const availableRoles = new Set(['bullet']);
    for (const key of unlockedSet) {
      if (key === 'basic') continue;
      availableRoles.add(inferChassisRole(key));
    }
    const pRole = inferChassisRole(playerChassis);
    const pool = Array.from(availableRoles).filter(r => r !== pRole);
    const choices = pool.length > 0 ? pool : Array.from(availableRoles);
    return choices[slotIndex % choices.length] || 'bullet';
  }

  chooseAdaptiveEvolution(unlockedSet, playerChassis = 'basic', allAllies = [], waveNumber = 1) {
    if (this.orderedEvolution && CONFIG.CHASSIS[this.orderedEvolution] && unlockedSet.has(this.orderedEvolution)) {
      if (this.activeChassis === this.orderedEvolution) {
        return null;
      }
      const orderedPath = findEvolutionPath(this.activeChassis, this.orderedEvolution, unlockedSet);
      if (orderedPath && orderedPath.length >= 2) {
        const nextStep = orderedPath[1];
        const nextReq = CONFIG.CHASSIS[nextStep]?.reqLevel || 1;
        return this.level >= nextReq ? nextStep : null;
      }
    }

    const candidates = getDirectUnlockedEvolutions(this.activeChassis, this.level, unlockedSet);
    if (candidates.length === 0) return null;

    // Respect optional autonomous holdouts (e.g., Basic -> Auto Tank at 45)
    if (this.activeChassis === 'basic' && this.level < 45 && this.holdForSpecial45 === 'autotank' && unlockedSet.has('autotank')) {
      return null;
    }

    const playerRole = inferChassisRole(playerChassis);
    const teammateChassis = new Set();
    const teammateRoles = new Map();

    teammateChassis.add(playerChassis);
    teammateRoles.set(playerRole, (teammateRoles.get(playerRole) || 0) + 1);

    for (let i = 0; i < allAllies.length; i++) {
      const a = allAllies[i];
      if (!a || a === this || a.dead || a.destroyed) continue;
      teammateChassis.add(a.activeChassis);
      const r = inferChassisRole(a.activeChassis);
      teammateRoles.set(r, (teammateRoles.get(r) || 0) + 1);
    }

    let bestKey = null;
    let bestScore = -Infinity;

    for (let i = 0; i < candidates.length; i++) {
      const candKey = candidates[i];
      const candRole = inferChassisRole(candKey);
      const descendant = getBestReachableDescendantInfo(candKey, unlockedSet);

      let score = 20;

      // Strongly favor branches that actually have higher unlocked tiers (30 / 45) reachable
      score += descendant.maxReqLevel * 1.4;
      score += Math.min(18, descendant.count * 3.5);

      // Avoid picking the exact same chassis as another squadmate unless no other option exists
      if (teammateChassis.has(candKey)) {
        score -= 22;
      }

      // Role synergy & squad diversity
      const sameRoleCount = teammateRoles.get(candRole) || 0;
      score -= sameRoleCount * 14;
      if (candRole !== playerRole) {
        score += 12;
      }

      // Situational tactical reasoning
      if (this.telemetry.lowHpCount >= 2) {
        if (candRole === 'trapper' || candRole === 'smasher' || candRole === 'autosmasher') score += 18;
      }
      if (waveNumber >= 6) {
        if (candRole === 'drone' || candRole === 'bullet' || candRole === 'heavy' || candRole === 'sniper') score += 8;
      }
      if (this.telemetry.kills >= 3 && (candRole === 'drone' || candRole === 'sniper' || candRole === 'skirmisher')) {
        score += 9;
      }
      if (candKey === this.holdForSpecial45) {
        score += 35;
      }

      // Per-run personality preference + gentle tie-break noise
      const affinity = this.personalityAffinities[candRole] || 1.0;
      score *= affinity;
      score += Math.random() * 6.0;

      if (score > bestScore) {
        bestScore = score;
        bestKey = candKey;
      }
    }

    return bestKey;
  }

  setOrderedEvolution(chassisKey = null, unlockedChassis = ['basic'], crewLevels = {}, godMode = false, playerChassis = 'basic', allAllies = [], waveNumber = 1) {
    const unlockedSet = new Set(['basic', ...(unlockedChassis || [])]);
    if (chassisKey === null || chassisKey === '' || chassisKey === 'random') {
      this.orderedEvolution = null;
      this.currentRole = inferChassisRole(this.activeChassis);
      if (!this.dead && !this.destroyed) {
        this.syncLevelAndProgression(
          this.level,
          unlockedChassis,
          crewLevels,
          Boolean(godMode || this.godMode),
          playerChassis,
          allAllies,
          waveNumber
        );
      }
      return { ok: true, target: null, path: null };
    }

    if (typeof chassisKey !== 'string' || !CONFIG.CHASSIS[chassisKey]) {
      return { ok: false, reason: 'invalid' };
    }
    if (!unlockedSet.has(chassisKey)) {
      return { ok: false, reason: 'locked' };
    }
    const path = findEvolutionPath(this.activeChassis, chassisKey, unlockedSet);
    if (!path) {
      return { ok: false, reason: 'unreachable' };
    }

    this.orderedEvolution = chassisKey;
    this.currentRole = inferChassisRole(this.activeChassis);
    if (!this.dead && !this.destroyed) {
      this.syncLevelAndProgression(
        this.level,
        unlockedChassis,
        crewLevels,
        Boolean(godMode || this.godMode),
        playerChassis,
        allAllies,
        waveNumber
      );
    }
    return { ok: true, target: chassisKey, path };
  }

  setAdminChassis(chassisKey, unlockedChassis = ['basic'], crewLevels = {}, godMode = false, playerChassis = 'basic', allAllies = [], waveNumber = 1) {
    if (!chassisKey || !CONFIG.CHASSIS[chassisKey]) return false;
    this.adminLockedChassis = chassisKey;
    this.activeChassis = chassisKey;
    this.currentRole = inferChassisRole(chassisKey);
    this.sonarTimer = 0;
    this.cloakAlpha = 1.0;

    const newCfg = CONFIG.CHASSIS[chassisKey] || {};
    const smasherRules = CONFIG.PLAYER.smasherRules;
    const statRules = newCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (chassisKey === 'smasher');
    const maxCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((chassisKey === 'smasher') ? smasherRules.maxStatLevel : CONFIG.PLAYER.maxStatLevel);

    if (blockBullets) {
      smasherRules.blockedStats.forEach(k => {
        this.stats[k] = 0;
      });
    }
    ALLY_STAT_KEYS.forEach(k => {
      if ((this.stats[k] || 0) > maxCap) {
        this.stats[k] = maxCap;
      }
    });

    this.isRechargingEnergy = false;
    this.isRechargingSecondaryEnergy = false;
    this.weaponSys.loadChassisConfig(chassisKey);
    this.syncLevelAndProgression(
      this.level,
      unlockedChassis,
      crewLevels,
      Boolean(godMode || this.godMode),
      playerChassis,
      allAllies,
      waveNumber
    );
    return true;
  }

  setAdminLevel(targetLevel, unlockedChassis = ['basic'], crewLevels = {}, godMode = false, playerChassis = 'basic', allAllies = [], waveNumber = 1) {
    const maxLvl = CONFIG.PLAYER.maxLevel || 150;
    const clamped = Math.max(1, Math.min(maxLvl, Math.floor(Number(targetLevel) || 1)));
    this.adminMinLevel = Math.max(this.adminMinLevel || 1, clamped);
    if (this.dead || this.destroyed) {
      this.level = Math.max(this.level || 1, this.adminMinLevel);
      return this.level;
    }
    this.syncLevelAndProgression(
      this.adminMinLevel,
      unlockedChassis,
      crewLevels,
      Boolean(godMode || this.godMode),
      playerChassis,
      allAllies,
      waveNumber
    );
    return this.level;
  }

  setAdminStat(statKey, value, crewLevels = {}, godMode = false) {
    if (!ALLY_STAT_KEYS.includes(statKey)) return false;
    const chassisCfg = CONFIG.CHASSIS[this.activeChassis] || {};
    const smasherRules = CONFIG.PLAYER.smasherRules;
    const statRules = chassisCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (this.activeChassis === 'smasher');
    if (blockBullets && smasherRules.blockedStats.includes(statKey)) {
      this.stats[statKey] = 0;
      return false;
    }

    const maxCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((this.activeChassis === 'smasher') ? smasherRules.maxStatLevel : CONFIG.PLAYER.maxStatLevel);
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    const otherSpent = ALLY_STAT_KEYS.reduce(
      (sum, k) => sum + (k === statKey ? 0 : (this.stats[k] || 0)),
      0
    );
    const maxAllowedForStat = Math.max(0, Math.min(maxCap, maxTotalPoints - otherSpent));
    const nextVal = Math.max(0, Math.min(maxAllowedForStat, Math.round(value)));

    this.adminLockedStats = true;
    this.stats[statKey] = nextVal;
    syncUnitChassisAndStats({
      unit: this,
      weaponSys: this.weaponSys,
      chassisKey: this.activeChassis,
      level: this.level,
      stats: this.stats,
      crewLevels,
      godMode: Boolean(godMode || this.godMode)
    });
    return true;
  }

  setAllAdminStats(mode = 'max', crewLevels = {}, godMode = false) {
    const chassisCfg = CONFIG.CHASSIS[this.activeChassis] || {};
    const smasherRules = CONFIG.PLAYER.smasherRules;
    const statRules = chassisCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (this.activeChassis === 'smasher');
    const maxCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((this.activeChassis === 'smasher') ? smasherRules.maxStatLevel : CONFIG.PLAYER.maxStatLevel);
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;

    this.adminLockedStats = true;
    ALLY_STAT_KEYS.forEach((statKey) => {
      if (blockBullets && smasherRules.blockedStats.includes(statKey)) {
        this.stats[statKey] = 0;
      } else if (mode === 'zero') {
        this.stats[statKey] = 0;
      }
    });

    if (mode !== 'zero') {
      let currentSpent = ALLY_STAT_KEYS.reduce((sum, k) => sum + (this.stats[k] || 0), 0);
      if (currentSpent > maxTotalPoints) {
        // Trim excess if any stat was somehow above the 45-point cap
        for (const k of ALLY_STAT_KEYS) {
          if (currentSpent <= maxTotalPoints) break;
          const cur = this.stats[k] || 0;
          const trim = Math.min(cur, currentSpent - maxTotalPoints);
          this.stats[k] = cur - trim;
          currentSpent -= trim;
        }
      }

      let remaining = Math.max(0, maxTotalPoints - currentSpent);
      const effectiveRole = (this.activeChassis === 'basic')
        ? this.preferredEarlyRole
        : inferChassisRole(this.activeChassis);
      const { map: targetMap, priority } = getDesiredStatMapForRole(effectiveRole, this.telemetry);

      let safety = 0;
      while (remaining > 0 && safety < 120) {
        safety++;
        let invested = false;
        for (const statKey of priority) {
          if (remaining <= 0) break;
          if (blockBullets && smasherRules.blockedStats.includes(statKey)) continue;
          const desired = Math.min(maxCap, targetMap[statKey] || 0);
          if ((this.stats[statKey] || 0) < desired) {
            this.stats[statKey]++;
            remaining--;
            invested = true;
          }
        }
        if (!invested) break;
      }

      const fallbackOrder = blockBullets
        ? ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
        : ['maxHp', 'bodyDamage', 'reloadSpeed', 'moveSpeed', 'shellPenetration', 'shellDamage', 'shellSpeed', 'regenRate'];

      while (remaining > 0) {
        let invested = false;
        for (const statKey of fallbackOrder) {
          if (remaining <= 0) break;
          if (blockBullets && smasherRules.blockedStats.includes(statKey)) continue;
          if ((this.stats[statKey] || 0) < maxCap) {
            this.stats[statKey]++;
            remaining--;
            invested = true;
          }
        }
        if (!invested) break;
      }
    }

    syncUnitChassisAndStats({
      unit: this,
      weaponSys: this.weaponSys,
      chassisKey: this.activeChassis,
      level: this.level,
      stats: this.stats,
      crewLevels,
      godMode: Boolean(godMode || this.godMode)
    });
  }

  syncLevelAndProgression(targetLevel, unlockedChassis = ['basic'], crewLevels = {}, godMode = false, playerChassis = 'basic', allAllies = [], waveNumber = 1) {
    if (this.dead || this.destroyed) return;
    const prevLevel = this.level;
    this.level = Math.max(1, targetLevel || 1, this.adminMinLevel || 1);
    const effectiveGodMode = Boolean(godMode || this.godMode);
    this.godMode = effectiveGodMode;

    const unlockedSet = new Set(['basic', ...(unlockedChassis || [])]);

    // Check adaptive evolutions sequentially unless locked by admin override
    let evolvedName = null;
    if (this.adminLockedChassis && CONFIG.CHASSIS[this.adminLockedChassis]) {
      if (this.activeChassis !== this.adminLockedChassis) {
        this.activeChassis = this.adminLockedChassis;
        this.currentRole = inferChassisRole(this.adminLockedChassis);
        this.weaponSys.loadChassisConfig(this.adminLockedChassis);
      }
    } else {
      for (let step = 0; step < 6; step++) {
        const nextStep = this.chooseAdaptiveEvolution(unlockedSet, playerChassis, allAllies, waveNumber);
        if (!nextStep || !unlockedSet.has(nextStep)) break;

        this.activeChassis = nextStep;
        this.currentRole = inferChassisRole(nextStep);
        const newCfg = CONFIG.CHASSIS[nextStep];
        const smasherRules = CONFIG.PLAYER.smasherRules;
        const blockBullets = newCfg?.statRules ? Boolean(newCfg.statRules.blockBulletStats) : (nextStep === 'smasher');
        if (blockBullets) {
          smasherRules.blockedStats.forEach(k => {
            this.stats[k] = 0;
          });
        }
        this.isRechargingEnergy = false;
        this.isRechargingSecondaryEnergy = false;
        this.weaponSys.loadChassisConfig(nextStep);
        evolvedName = newCfg?.name || nextStep;
      }

      if (evolvedName && prevLevel > 1) {
        AllyCommunicationSystem.tryBroadcast(
          this,
          allAllies.length ? allAllies : [this],
          'EVOLVED',
          false,
          2.1,
          false,
          { chassisName: evolvedName }
        );
      }
    }

    // Combat AI role always matches the ally's current chassis
    this.currentRole = inferChassisRole(this.activeChassis);

    // Stat build planning can still prepare for ordered target / early leaning
    const buildRole = (this.activeChassis === 'basic')
      ? (this.orderedEvolution ? inferChassisRole(this.orderedEvolution) : this.preferredEarlyRole)
      : this.currentRole;

    const totalEarned = getSkillPointsForLevel(this.level);
    const currentSpent = ALLY_STAT_KEYS.reduce((sum, k) => sum + (this.stats[k] || 0), 0);
    let available = Math.max(0, totalEarned - currentSpent);

    if (!this.adminLockedStats && available > 0) {
      const chassisCfg = CONFIG.CHASSIS[this.activeChassis] || {};
      const smasherRules = CONFIG.PLAYER.smasherRules;
      const statRules = chassisCfg.statRules || null;
      const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (this.activeChassis === 'smasher');
      const maxCap = statRules?.maxStatLevel
        ? statRules.maxStatLevel
        : ((this.activeChassis === 'smasher') ? smasherRules.maxStatLevel : CONFIG.PLAYER.maxStatLevel);

      const { map: targetMap, priority } = getDesiredStatMapForRole(buildRole, this.telemetry);

      let safety = 0;
      while (available > 0 && safety < 120) {
        safety++;
        let invested = false;
        for (const statKey of priority) {
          if (available <= 0) break;
          if (blockBullets && smasherRules.blockedStats.includes(statKey)) continue;
          const desired = Math.min(maxCap, targetMap[statKey] || 0);
          if ((this.stats[statKey] || 0) < desired) {
            this.stats[statKey]++;
            available--;
            invested = true;
          }
        }
        if (!invested) break;
      }

      const fallbackOrder = blockBullets
        ? ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
        : ['maxHp', 'bodyDamage', 'reloadSpeed', 'moveSpeed', 'shellPenetration', 'shellDamage', 'shellSpeed', 'regenRate'];

      while (available > 0) {
        let invested = false;
        for (const statKey of fallbackOrder) {
          if (available <= 0) break;
          if (blockBullets && smasherRules.blockedStats.includes(statKey)) continue;
          if ((this.stats[statKey] || 0) < maxCap) {
            this.stats[statKey]++;
            available--;
            invested = true;
          }
        }
        if (!invested) break;
      }
    }

    syncUnitChassisAndStats({
      unit: this,
      weaponSys: this.weaponSys,
      chassisKey: this.activeChassis,
      level: this.level,
      stats: this.stats,
      crewLevels,
      godMode: effectiveGodMode
    });
  }

  addMorale(delta) {
    this.morale = Math.max(0, Math.min(100, this.morale + delta));
    if (this.morale >= 68) {
      this.moraleState = 'HIGH';
    } else if (this.morale < 16) {
      this.moraleState = 'TERRIFIED';
    } else if (this.morale < 32) {
      this.moraleState = 'LOW';
    } else {
      this.moraleState = 'NORMAL';
    }
  }

  speak(text, duration = 2.1, allowDowned = false) {
    if (!AllyCommunicationSystem.canSpeak(this, allowDowned)) return;
    this.chatText = text;
    this.chatTimer = duration;
    this.chatDuration = duration;
    this.chatCooldown = 4.2 + Math.random() * 2.5;
  }

  takeDamage(amount, attacker = null, waveMgr = null, allAllies = []) {
    if (this.dead || this.isDying || this.isDowned || this.dashTimer > 0 || this.iFrameTimer > 0 || this.godMode) return;

    const chassisCfg = CONFIG.CHASSIS[this.activeChassis] || {};
    const resistance = chassisCfg.damageResistance !== undefined ? chassisCfg.damageResistance : 1.0;
    const finalDamage = amount * resistance;
    this.hp = Math.max(0, this.hp - finalDamage);
    this.iFrameTimer = CONFIG.PLAYER.iFrameDuration * 0.9;
    this.timeSinceLastDamage = 0;
    if (finalDamage > 0 && this.flashCooldown <= 0) {
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    this.telemetry.hitsTaken++;

    if (attacker && !attacker.dead && !attacker.destroyed) {
      this.lastAttacker = attacker;
      this.lastAttackerTimer = 8.0;
    }

    if (chassisCfg.stealth) {
      const bump = chassisCfg.stealth.damageRevealBump !== undefined ? chassisCfg.stealth.damageRevealBump : 0.55;
      this.sonarTimer = 0;
      this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 1.0, 0.25) + bump);
    }

    const isSmasher = this.isSmasherClass();
    const lowHpThresh = isSmasher ? 0.22 : 0.35;
    if (this.hp / Math.max(1, this.maxHp) < lowHpThresh) {
      this.telemetry.lowHpCount++;
      this.addMorale(isSmasher ? -2 : -6);
    }

    if (this.hp <= 0) {
      this.enterDownedState(waveMgr, allAllies);
    }
  }

  enterDownedState(waveMgr = null, allAllies = []) {
    if (this.dead || this.isDying || this.isDowned || this.godMode) return;
    this.hp = 0;
    this.isDowned = true;
    this.downedTimer = CONFIG.ALLIES.bleedoutDuration || 15.0;
    if (Math.random() < ENEMY_BURNING_DEATH_CHANCE) {
      this.isBurningDowned = true;
      this.burnElapsed = 0;
      this.burnSeed = Math.floor(Math.random() * 10000);
    } else {
      this.isBurningDowned = false;
      this.burnElapsed = 0;
    }
    this.reviveProgress = 0;
    this.isBeingRevived = false;
    this.cloakAlpha = 1.0;
    this.sonarTimer = 0;
    this.currentTask = 'DOWNED';
    this.lockedEnemy = null;
    this.lastSeenEnemy = null;
    this.lostSightTimer = 0;
    this.weaponSys.projectiles = [];
    this.weaponSys.drones = [];
    this.weaponSys.activeDroneCount = 0;
    if (waveMgr) {
      waveMgr.spawnShatterParticles(this.x, this.y, this.fillColor, 10);
    }
    AllyCommunicationSystem.onUnitDowned(this, allAllies, false);
  }

  revive(waveMgr = null, allAllies = []) {
    if (this.dead || this.isDying || !this.isDowned) return;
    this.isDowned = false;
    this.downedTimer = 0;
    this.isBurningDowned = false;
    this.burnElapsed = 0;
    this.reviveProgress = 0;
    this.isBeingRevived = false;
    this.hp = this.godMode ? Infinity : Math.max(1, Math.round(this.maxHp * (CONFIG.ALLIES.reviveHpRatio || 0.5)));
    this.iFrameTimer = CONFIG.ALLIES.iFrameAfterRevive || 2.0;
    this.timeSinceLastDamage = 0;
    this.isRetreatingToHeal = false;
    this.currentTask = 'ESCORT';
    if (waveMgr) {
      waveMgr.spawnShatterParticles(this.x, this.y, '#34d399', 14);
    }
    AllyCommunicationSystem.onUnitRevived(this, allAllies, false);
  }

  killPermanently(waveMgr = null) {
    if (this.dead || this.isDying) return;
    const curWave = waveMgr?.waveNumber || 1;
    const delayWaves = CONFIG.ALLIES?.respawnWaveDelay ?? 3;
    this.respawnAtWave = curWave + delayWaves;
    this.hp = 0;
    this.isDowned = false;
    this.isBurningDowned = false;
    this.burnElapsed = 0;
    this.dead = true;
    this.isDying = true;
    this.deathTimer = 0;
    this.deathScale = 1.0;
    this.deathAlpha = 1.0;
    this.lockedEnemy = null;
    this.lastSeenEnemy = null;
    this.lostSightTimer = 0;
    this.weaponSys.projectiles = [];
    this.weaponSys.drones = [];
    this.weaponSys.activeDroneCount = 0;
    if (waveMgr && typeof waveMgr.spawnShatterParticles === 'function') {
      waveMgr.spawnShatterParticles(this.x, this.y, this.fillColor, 18);
    }
  }

  respawn(x, y, waveMgr = null, unlockedChassis = ['basic'], crewLevels = {}, playerLevel = 1, playerChassis = 'basic', allAllies = []) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathScale = 1.0;
    this.deathAlpha = 1.0;
    this.destroyed = false;
    this.isDowned = false;
    this.downedTimer = 0;
    this.isBurningDowned = false;
    this.burnElapsed = 0;
    this.reviveProgress = 0;
    this.isBeingRevived = false;
    this.respawnAtWave = null;

    this.lockedEnemy = null;
    this.lockedShape = null;
    this.lastSeenEnemy = null;
    this.lostSightTimer = 0;
    this.lastAttacker = null;
    this.lastAttackerTimer = 0;
    this.isRetreatingToHeal = false;
    this.currentTask = 'ESCORT';
    this.morale = 70;
    this.moraleState = 'NORMAL';
    this.iFrameTimer = CONFIG.ALLIES?.iFrameAfterRevive || 2.0;
    this.timeSinceLastDamage = 999;
    this.cloakAlpha = 1.0;
    this.sonarTimer = 0;

    this.isFiringLatched = false;
    this.isRechargingEnergy = false;
    this.isRechargingSecondaryEnergy = false;
    this.weaponSys.projectiles = [];
    this.weaponSys.drones = [];
    this.weaponSys.activeDroneCount = 0;

    this.syncLevelAndProgression(
      playerLevel,
      unlockedChassis,
      crewLevels,
      this.godMode,
      playerChassis,
      allAllies,
      waveMgr?.waveNumber || 1
    );
    this.hp = this.godMode ? Infinity : this.maxHp;

    if (waveMgr && typeof waveMgr.spawnShatterParticles === 'function') {
      waveMgr.spawnShatterParticles(this.x, this.y, this.fillColor || '#34d399', 16);
    }
  }

  isSmasherClass() {
    const cfg = CONFIG.CHASSIS[this.activeChassis] || {};
    if (cfg.isHealing || cfg.isContactHealer) return false;
    if (ALL_SMASHER_SET.has(this.activeChassis)) return true;
    if (cfg.outerArmor || (cfg.statRules && cfg.statRules.maxStatLevel >= 10)) return true;
    return this.currentRole === 'smasher' || this.currentRole === 'autosmasher';
  }

  isRammerBuild() {
    const cfg = CONFIG.CHASSIS[this.activeChassis] || {};
    if (cfg.isHealing || cfg.isContactHealer) return false;
    if (cfg.statRules?.blockBulletStats || cfg.outerArmor) return true;
    return this.currentRole === 'rammer' || this.currentRole === 'smasher' || this.currentRole === 'autosmasher';
  }

  estimateShapeDps(shapeRadius = 38) {
    const isRammer = this.isRammerBuild();
    const isDrone = Boolean(this.weaponSys.isDroneClass || this.weaponSys.infectSquares);
    const shapePenDrain = CONFIG.WEAPONS?.shapePenetrationDrain || 3.0;
    const shapeDiameter = Math.max(12, shapeRadius * 2);
    let totalDps = 0;

    if (isRammer && !this.isRetreatingToHeal) {
      const bodyDmgStat = this.stats.bodyDamage || 0;
      const bodyInc = CONFIG.PLAYER.bodyDmgPerPointShape || 12;
      const baseBodyDmg = CONFIG.PLAYER.baseBodyDamageShapes || 30;
      const ramMult = CONFIG.PLAYER.collision?.shapeRamDamageMultiplier || 2.0;
      totalDps += (baseBodyDmg + bodyDmgStat * bodyInc) * ramMult;
    }

    if (isDrone) {
      const drones = this.weaponSys.drones || [];
      let livingManual = 0;
      let hasArmedDrone = false;
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        if (!d.dead) {
          if (!d.isAutoDrone) livingManual++;
          if (!hasArmedDrone && d.turrets && d.turrets.length > 0) hasArmedDrone = true;
        }
      }
      const activeSwarm = Math.max(livingManual, Math.min(12, this.weaponSys.maxDrones || 4));
      if (this.weaponSys.infectSquares && this.weaponSys.necromancerStats) {
        const nStats = this.weaponSys.necromancerStats;
        const nPenFactor = Math.min(5.0, Math.max(1.2, ((nStats.penetration || 4) / shapePenDrain) * 0.65));
        totalDps += (activeSwarm * (nStats.damage || 12) * nPenFactor) / 0.85;
      } else {
        const dTurret = (this.weaponSys._droneTurrets && this.weaponSys._droneTurrets[0]) || null;
        const dDmg = dTurret ? (dTurret.damage || 5) : 5;
        const dPen = dTurret ? (dTurret.penetration || 4) : 4;
        const dPenFactor = Math.min(5.5, Math.max(1.2, (dPen / shapePenDrain) * 0.65));
        totalDps += (activeSwarm * dDmg * dPenFactor) / 0.85;
      }
      if ((this.weaponSys.isFactoryClass || hasArmedDrone) && this.weaponSys.minionBulletStats) {
        const mB = this.weaponSys.minionBulletStats;
        const mPenHits = Math.max(1, Math.ceil((mB.penetration || 2) / shapePenDrain));
        const mOverlap = Math.max(1, Math.floor((shapeDiameter + (mB.radius || 5) * 2) / Math.max(2.5, (mB.speed || 128) / 60)));
        const mEffHits = Math.min(mPenHits, mOverlap);
        totalDps += activeSwarm * (((mB.damage || 3) * mEffHits) / Math.max(0.25, mB.fireIntervalSec || 1.3));
      }
    }

    const turrets = this.weaponSys.turrets || [];
    for (let i = 0; i < turrets.length; i++) {
      const t = turrets[i];
      if (!t.shootsBullet || t.type === WEAPON_TYPE.DRONE_SPAWNER) continue;
      const absAngle = Math.abs(Math.atan2(Math.sin(t.angleOffset || 0), Math.cos(t.angleOffset || 0)));
      const isBroadsideGun = BROADSIDE_CHASSIS_SET.has(this.activeChassis) && absAngle >= 1.25 && absAngle <= 1.90;
      const dirWeight = t.isAutoTurret ? 0.65 : (absAngle <= 0.85 ? 1.0 : (isBroadsideGun ? 0.78 : (absAngle <= 1.7 ? 0.45 : 0.15)));

      let shotDmg = 0;
      if (Array.isArray(t.pelletGroups) && t.pelletGroups.length > 0) {
        const baseSpeedUnit = (t.shellSpeed || 160) / Math.max(0.01, t.bulletSpeedMult || 1.0);
        for (let g = 0; g < t.pelletGroups.length; g++) {
          const grp = t.pelletGroups[g];
          const grpPen = (t.penetration || 2) * (grp.penetration ?? 1.0);
          const grpSpeed = baseSpeedUnit * (grp.bulletSpeed ?? t.bulletSpeedMult ?? 1.0);
          const grpPenHits = Math.max(1, Math.ceil(grpPen / shapePenDrain));
          const grpOverlap = Math.max(1, Math.floor((shapeDiameter + (t.shellRadius || 6) * 2) / Math.max(2.5, grpSpeed / 60)));
          const grpEffHits = Math.min(grpPenHits, grpOverlap);
          shotDmg += (t.damage || 7) * (grp.damage ?? 1.0) * (grp.bulletsPerShot || 1) * grpEffHits;
        }
      } else {
        const penHits = Math.max(1, Math.ceil((t.penetration || 2) / shapePenDrain));
        const pxPerFrame = Math.max(2.5, (t.shellSpeed || 160) / 60);
        const overlapFrames = t.isTrap
          ? penHits
          : Math.max(1, Math.floor((shapeDiameter + (t.shellRadius || 9) * 2) / pxPerFrame));
        const effHits = Math.min(penHits, overlapFrames);
        shotDmg = (t.damage || 7) * (t.bulletsPerShot || 1) * effHits;
      }

      if (t.missileProfile) shotDmg *= 1.35;
      const effInterval = (t.type === WEAPON_TYPE.READY_RACK && (t.maxRack || 1) <= 2)
        ? Math.max(t.fireIntervalSec || 0.5, t.reloadIntervalSec || 0.8)
        : (t.fireIntervalSec || 0.5);
      totalDps += (shotDmg / Math.max(0.18, effInterval)) * dirWeight;
    }

    return Math.max(14, totalDps);
  }

  update(dt, ctx) {
    const { player, humanPlayers, allies, enemies, shapes, enemyBullets, waveMgr, squadStance = 'AUTO', crewLevels = {}, allyGodMode } = ctx;
    const activeHumans = this._activeHumansScratch;
    activeHumans.length = 0;
    if (Array.isArray(humanPlayers) && humanPlayers.length > 0) {
      for (let i = 0; i < humanPlayers.length; i++) {
        const h = humanPlayers[i];
        if (h && !h.isSpectating && !h.dead && !h.destroyed && !h.isDying) {
          activeHumans.push(h);
        }
      }
    } else if (player && !player.isSpectating && !player.dead && !player.destroyed && !player.isDying) {
      activeHumans.push(player);
    }
    let anchorPlayer = player && !player.isSpectating && !player.dead && !player.destroyed && !player.isDying ? player : null;
    if (activeHumans.length > 0) {
      let bestAnchorDistSq = Infinity;
      let bestAnyDistSq = Infinity;
      let anyAnchor = activeHumans[0];
      for (let i = 0; i < activeHumans.length; i++) {
        const h = activeHumans[i];
        const dx = h.x - this.x;
        const dy = h.y - this.y;
        const dSq = dx * dx + dy * dy;
        if (!h.isDowned && dSq < bestAnchorDistSq) {
          bestAnchorDistSq = dSq;
          anchorPlayer = h;
        }
        if (dSq < bestAnyDistSq) {
          bestAnyDistSq = dSq;
          anyAnchor = h;
        }
      }
      if (!anchorPlayer) anchorPlayer = anyAnchor;
    }
    if (!anchorPlayer) {
      if (player) {
        anchorPlayer = player;
      } else {
        this._fallbackAnchor.x = this.x;
        this._fallbackAnchor.y = this.y;
        anchorPlayer = this._fallbackAnchor;
      }
    }
    if (allyGodMode !== undefined) {
      this.godMode = Boolean(allyGodMode);
    }

    if (this.chatCooldown > 0) this.chatCooldown -= dt;
    if (this.moraleCommentCooldown > 0) this.moraleCommentCooldown -= dt;
    if (this.banterCooldown > 0) this.banterCooldown -= dt;
    if (this.jeerCooldown > 0) this.jeerCooldown -= dt;
    if (this.chatTimer > 0) {
      this.chatTimer -= dt;
      if (this.chatTimer <= 0) {
        this.chatText = null;
        this.chatTimer = 0;
      }
    }

    if (this.pendingReply && !this.dead && !this.destroyed && !this.isDying && !this.isDowned) {
      this.pendingReply.timer -= dt;
      if (this.pendingReply.timer <= 0) {
        const reply = this.pendingReply;
        this.pendingReply = null;
        if (this.chatTimer <= 0) {
          AllyCommunicationSystem.tryBroadcast(
            this,
            allies,
            reply.category,
            true,
            2.1,
            false,
            {
              player: reply.player || player,
              mateName: reply.mateName,
              waveNumber: reply.waveNumber || waveMgr?.waveNumber || 1
            }
          );
        }
      }
    }

    if (this.isDying) {
      this.deathTimer += dt;
      const p = Math.min(1.0, this.deathTimer / Math.max(0.01, this.deathDuration || 0.36));
      const expandProgress = 1.0 - Math.pow(1.0 - p, 2.4);
      this.deathScale = 1.0 + expandProgress * 0.9;
      this.deathAlpha = Math.max(0, Math.pow(1.0 - p, 2.1));
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.92;
      this.vy *= 0.92;
      if (p >= 1.0) {
        this.destroyed = true;
      }
      return;
    }

    if (this.dead || this.destroyed) return;

    const chassisConfig = CONFIG.CHASSIS[this.activeChassis] || CONFIG.CHASSIS.basic;
    const armorLayers = getOuterArmorLayers(chassisConfig);
    if (armorLayers.length > 0 || chassisConfig.orbitShield || chassisConfig.extraOrbitShields?.length || chassisConfig.bodyEmblem?.spinSpeed) {
      this.outerArmorTime += dt;
      if (armorLayers.length > 0 && armorLayers[0].spinSpeed) {
        this.outerArmorAngle += armorLayers[0].spinSpeed * dt;
      }
    }

    // Downed State Update
    if (this.isDowned) {
      if (this.godMode) {
        this.isDowned = false;
        this.downedTimer = 0;
        this.isBurningDowned = false;
        this.burnElapsed = 0;
        this.reviveProgress = 0;
        this.isBeingRevived = false;
        this.maxHp = Infinity;
        this.hp = Infinity;
        this.isRetreatingToHeal = false;
        this.currentTask = 'ESCORT';
      } else {
        this.vx *= Math.max(0, 1 - 6.0 * dt);
        this.vy *= Math.max(0, 1 - 6.0 * dt);
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.cloakAlpha = 1.0;
        if (this.isBurningDowned) {
          this.burnElapsed = (this.burnElapsed || 0) + dt;
        }

        return;
      }
    }

    // Active Unit Timers & Regeneration
    if (this.iFrameTimer > 0) this.iFrameTimer -= dt;
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    if (this.flashCooldown > 0) this.flashCooldown = Math.max(0, this.flashCooldown - dt);
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.goalHoldTimer > 0) this.goalHoldTimer -= dt;
    if (this.aimReactionTimer > 0) this.aimReactionTimer -= dt;
    if (this.postKillFollowThrough > 0) this.postKillFollowThrough -= dt;
    if (this.lastAttackerTimer > 0) {
      this.lastAttackerTimer = Math.max(0, this.lastAttackerTimer - dt);
      if (this.lastAttackerTimer <= 0 || !this.lastAttacker || this.lastAttacker.dead || this.lastAttacker.destroyed) {
        this.lastAttacker = null;
      }
    }
    this.timeSinceLastDamage += dt;

    const regenStat = this.stats.regenRate || 0;
    const minRegenDelay = Math.max(0, Number(chassisConfig.inCombatRegenDelay) || 0);
    const regenRate = (CONFIG.PLAYER.baseRegenRate + (regenStat * CONFIG.PLAYER.regenRatePerPoint)) * (chassisConfig.regenMultiplier || 1.0);
    if (Number.isFinite(this.maxHp) && (this.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay || (regenStat > 0 && this.timeSinceLastDamage >= minRegenDelay))) {
      const activeRegen = (this.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay)
        ? (regenRate * CONFIG.PLAYER.outOfCombatRegenMult)
        : regenRate;
      this.hp = Math.min(this.maxHp, this.hp + activeRegen * dt * (this.maxHp / CONFIG.PLAYER.baseMaxHp));
    }
    const selfHealPct = Math.max(0, Number(chassisConfig.selfHealPercentPerSec) || 0);
    if (selfHealPct > 0 && !this.dead && !this.isDying && !this.isDowned && this.hp > 0 && this.hp < this.maxHp && Number.isFinite(this.maxHp)) {
      const healPowerBonus = 1 + (this.stats.shellDamage || 0) * 0.05;
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * selfHealPct * healPowerBonus * dt);
    }

    const broadsideProfile = getBroadsideProfile(this.activeChassis, this.weaponSys?.turrets);

    // Organic wandering & strafing cadence
    this.orbitTimer -= dt;
    if (this.orbitTimer <= 0) {
      if (broadsideProfile) {
        this.orbitTimer = 5.0 + Math.random() * 3.5;
        if (Math.random() < 0.25) this.orbitDir *= -1;
      } else {
        this.orbitTimer = 3.0 + Math.random() * 2.8;
        if (Math.random() < 0.35) this.orbitDir *= -1;
      }
    }
    if (broadsideProfile) {
      if (!broadsideProfile.hasFrontCannon) {
        this.broadsideMode = 'broadside';
      } else {
        this.broadsideModeTimer -= dt;
        if (this.broadsideModeTimer <= 0) {
          if (Math.random() < broadsideProfile.broadsideWeight) {
            this.broadsideMode = 'broadside';
            this.broadsideModeTimer = 3.8 + Math.random() * 2.2;
          } else {
            this.broadsideMode = 'headon';
            this.broadsideModeTimer = 2.6 + Math.random() * 1.6;
          }
        }
      }
    }
    this.roamTimer -= dt;
    if (this.roamTimer <= 0) {
      this.roamTimer = 3.2 + Math.random() * 3.0;
      this.roamAngle += (Math.random() - 0.5) * 1.4;
      if (this.activeChassis === 'gustav') {
        this.roamDist = Math.max(480, this.radius * 4.0) + Math.random() * 140;
      } else {
        this.roamDist = 165 + Math.random() * 115;
      }
    }
    this.strafePhase += dt * 1.65;
    this.aimNoisePhase += dt * 2.4;

    const hpRatio = (!Number.isFinite(this.hp) || !Number.isFinite(this.maxHp))
      ? 1.0
      : (this.hp / Math.max(1, this.maxHp));
    const isRammer = this.isRammerBuild();
    const isSmasher = this.isSmasherClass();
    const isDrone = Boolean(this.weaponSys.isDroneClass || this.weaponSys.infectSquares);
    const isSniper = LONG_SNIPER_CHASSIS_SET.has(this.activeChassis);
    const scopeMaxDist = chassisConfig.cameraScope?.maxDistance || 0;
    const isLongRange = isSniper || this.activeChassis === 'gustav' || scopeMaxDist > 0;
    const baseEngageRange = Math.max(820, scopeMaxDist ? (scopeMaxDist - 50) : (isSniper ? 1020 : 840));

    // Health-watching hysteresis (Smashers hold the line much deeper before falling back)
    const retreatEnterRatio = isSmasher ? 0.22 : (isRammer ? 0.45 : 0.38);
    const retreatExitRatio = isSmasher ? 0.50 : (isRammer ? 0.75 : 0.68);
    if (hpRatio < retreatEnterRatio) {
      this.isRetreatingToHeal = true;
    } else if (hpRatio >= retreatExitRatio) {
      this.isRetreatingToHeal = false;
    }
    const shouldAvoidContact = !isRammer || this.isRetreatingToHeal;
    const canSafelyRam = (target) => {
      if (!isRammer || this.isRetreatingToHeal || !target) return false;
      if (isSmasher) {
        if (target.isBoss) return hpRatio >= 0.28;
        return hpRatio >= 0.22;
      }
      if (hpRatio < 0.45) return false;
      if (target.isBoss) return false;
      if ((target.maxHp || 0) > this.maxHp * 1.4 && hpRatio < 0.68) return false;
      return true;
    };

    // Morale Passive Drift
    let downedMates = 0;
    for (let i = 0; i < activeHumans.length; i++) {
      if (activeHumans[i].isDowned && !activeHumans[i].isDying) downedMates++;
    }
    for (let i = 0; i < allies.length; i++) {
      const al = allies[i];
      if (al !== this && al.isDowned) downedMates++;
    }
    const moraleFloor = isSmasher ? 38 : 10;
    const smasherMoraleBonus = isSmasher ? 16 : 0;
    const targetMorale = Math.max(
      moraleFloor,
      Math.min(98, 62 + smasherMoraleBonus + (hpRatio - 0.5) * (isSmasher ? 24 : 35) - downedMates * (isSmasher ? 8 : 18))
    );
    this.addMorale((targetMorale - this.morale) * Math.min(1, dt * 0.6));

    // ====================================================
    // 1. PRIORITY TARGET EVALUATION (WITH HYSTERESIS)
    // ====================================================

    // 1A. Revive Target Priority
    let reviveTarget = null;
    let bestHumanDownDistSq = Infinity;
    for (let i = 0; i < activeHumans.length; i++) {
      const h = activeHumans[i];
      if (!h.isDowned || h.isDying) continue;
      const dSq = (h.x - this.x) ** 2 + (h.y - this.y) ** 2;
      if (dSq < bestHumanDownDistSq) {
        bestHumanDownDistSq = dSq;
        reviveTarget = h;
      }
    }
    if (!reviveTarget) {
      let bestAllyDistSq = Infinity;
      for (let i = 0; i < allies.length; i++) {
        const a = allies[i];
        if (a === this || !a.isDowned || a.dead || a.isDying) continue;
        const dSq = (a.x - this.x) ** 2 + (a.y - this.y) ** 2;
        if (dSq < bestAllyDistSq) {
          bestAllyDistSq = dSq;
          reviveTarget = a;
        }
      }
    }

    // 1B. Enemy Target Evaluation (invisible enemies cannot be targeted until visible; re-cloaking triggers last-seen search)
    const isEnemyVisible = (e) => Boolean(
      e && !e.dead && !e.isDying && !e.destroyed &&
      (e.cloakAlpha === undefined || e.cloakAlpha >= 0.28)
    );

    if (this.lockedEnemy && !isEnemyVisible(this.lockedEnemy)) {
      this.lockedEnemy = null;
    }
    let bestEnemy = null;
    let bestEnemyScore = -Infinity;
    let bestEnemyDist = Infinity;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!isEnemyVisible(e)) continue;
      const distToMe = Math.hypot(e.x - this.x, e.y - this.y);

      let distToPlayer = Math.hypot(e.x - anchorPlayer.x, e.y - anchorPlayer.y);
      for (let hIdx = 0; hIdx < activeHumans.length; hIdx++) {
        const h = activeHumans[hIdx];
        if (h.isDowned) continue;
        const dh = Math.hypot(e.x - h.x, e.y - h.y);
        if (dh < distToPlayer) distToPlayer = dh;
      }
      let score = 1200 - distToMe;
      if (e.isBoss) score += 520;
      else if (e.isBossMinion) score += 160;
      if (distToPlayer < 460) score += (460 - distToPlayer) * 1.15;
      if (e.hp < e.maxHp * 0.4) score += 160;
      const eTarget = e.currentTarget || e.bossActiveTarget || null;
      if (
        eTarget &&
        eTarget !== this &&
        !eTarget.dead &&
        !eTarget.destroyed &&
        !eTarget.isDowned &&
        (eTarget.currentRole === 'healer' || HEALER_CHASSIS_SET.has(eTarget.activeChassis) || CONFIG.CHASSIS[eTarget.activeChassis]?.isHealing)
      ) {
        const distToMedic = Math.hypot(eTarget.x - this.x, eTarget.y - this.y);
        if (distToMedic < 780) {
          score += 320 + Math.max(0, 380 - distToMedic) * 0.45;
        }
      }
      if (e === this.lastAttacker) score += 140;
      if (e === this.lockedEnemy) score += 190; // Commitment hysteresis
      if (squadStance === 'FOLLOW' && distToMe > (isLongRange ? 1050 : 620)) score -= 500;
      if (squadStance === 'FARM' && distToMe > (e.isBoss ? 760 : 360)) score -= 700;
      if (findSolidLineBlocker(this.x, this.y, e.x, e.y, shapes, 6)) {
        score -= e.isBoss ? 90 : (isRammer ? 110 : 240);
      }

      if (score > bestEnemyScore) {
        bestEnemyScore = score;
        bestEnemy = e;
        bestEnemyDist = distToMe;
      }
    }
    if (bestEnemy && (bestEnemy !== this.lockedEnemy || this.goalHoldTimer <= 0)) {
      this.lockedEnemy = bestEnemy;
      this.goalHoldTimer = 0.45;
    } else if (this.lockedEnemy) {
      bestEnemy = this.lockedEnemy;
      bestEnemyDist = Math.hypot(bestEnemy.x - this.x, bestEnemy.y - this.y);
    }

    let searchTarget = null;
    if (bestEnemy) {
      this.lastSeenEnemy = bestEnemy;
      this.lastSeenEnemyX = bestEnemy.x;
      this.lastSeenEnemyY = bestEnemy.y;
      this.lastSeenEnemyVx = bestEnemy.vx || 0;
      this.lastSeenEnemyVy = bestEnemy.vy || 0;
      this.lastSeenEnemyRadius = bestEnemy.radius || 24;
      this.lostSightTimer = 0;
      this.hasReachedLastSeen = false;
      this.searchWaypointX = null;
      this.searchWaypointY = null;
      this.searchWaypointTimer = 0;
    } else if (this.lastSeenEnemy) {
      const ghost = this.lastSeenEnemy;
      if (ghost.dead || ghost.isDying || ghost.destroyed) {
        this.lastSeenEnemy = null;
        this.lostSightTimer = 0;
      } else if (ghost.cloakAlpha !== undefined && ghost.cloakAlpha < 0.28) {
        this.lostSightTimer += dt;
        const distFromPlayer = Math.hypot(this.lastSeenEnemyX - anchorPlayer.x, this.lastSeenEnemyY - anchorPlayer.y);
        if (this.lostSightTimer > 5.8 || (!reviveTarget && distFromPlayer > 950)) {
          this.lastSeenEnemy = null;
          this.lostSightTimer = 0;
        } else {
          const predSec = Math.min(1.65, this.lostSightTimer) * 0.72;
          const predX = this.lastSeenEnemyX + this.lastSeenEnemyVx * predSec;
          const predY = this.lastSeenEnemyY + this.lastSeenEnemyVy * predSec;
          const distToPred = Math.hypot(predX - this.x, predY - this.y);
          const arrivalDist = (isRammer && !this.isRetreatingToHeal) ? 68 : (isSniper ? 260 : 210);
          if (distToPred <= arrivalDist) {
            this.hasReachedLastSeen = true;
          }

          let navX = predX;
          let navY = predY;
          if (this.hasReachedLastSeen) {
            this.searchWaypointTimer -= dt;
            const wpDist = (this.searchWaypointX !== null)
              ? Math.hypot(this.searchWaypointX - this.x, this.searchWaypointY - this.y)
              : 0;
            if (this.searchWaypointTimer <= 0 || this.searchWaypointX === null || wpDist < 42) {
              const sweepMin = (isRammer && !this.isRetreatingToHeal) ? 55 : 100;
              const sweepSpan = (isRammer && !this.isRetreatingToHeal) ? 105 : 130;
              const sweepR = sweepMin + Math.random() * sweepSpan;
              const sweepA = Math.random() * Math.PI * 2;
              this.searchWaypointX = predX + Math.cos(sweepA) * sweepR;
              this.searchWaypointY = predY + Math.sin(sweepA) * sweepR;
              this.searchWaypointTimer = 0.85 + Math.random() * 0.75;
            }
            navX = this.searchWaypointX;
            navY = this.searchWaypointY;
          }

          const velDecay = Math.max(0, 1.0 - this.lostSightTimer * 0.85);
          const st = this._searchTargetScratch;
          st.enemy = ghost;
          st.x = predX;
          st.y = predY;
          st.navX = navX;
          st.navY = navY;
          st.vx = this.lastSeenEnemyVx * velDecay;
          st.vy = this.lastSeenEnemyVy * velDecay;
          st.radius = this.lastSeenEnemyRadius;
          st.distToMe = distToPred;
          st.lostAge = this.lostSightTimer;
          searchTarget = st;
        }
      } else {
        this.lastSeenEnemy = null;
        this.lostSightTimer = 0;
      }
    }

    // 1C. Shape Target Evaluation (prioritize quick kills at low DPS, and scale up to bigger targets when DPS can melt them fast)
    if (this.lockedShape && (this.lockedShape.dead || this.lockedShape.isDying || this.lockedShape.destroyed)) {
      this.lockedShape = null;
    }
    let bestShape = null;
    let bestShapeScore = -Infinity;
    let bestShapeDist = Infinity;
    const infectShapeType = this.weaponSys.infectShapeType || (this.weaponSys.infectSquares ? 'square' : null);
    const needsSquares = Boolean(infectShapeType && this.weaponSys.activeDroneCount < (this.weaponSys.maxDrones || 22));
    const dpsMap = this._shapeDpsTickMap;
    dpsMap.clear();
    const anchorX = anchorPlayer.x;
    const anchorY = anchorPlayer.y;
    const evalShapeSource = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
      ? shapes._spatialGrid.query(anchorX, anchorY, 880, _allyShapeQueryScratch, 40)
      : shapes;
    for (let i = 0; i < evalShapeSource.length; i++) {
      const s = evalShapeSource[i];
      if (!s || s.dead || s.isDying || s.destroyed || s.isSolidWall || s.isPassable || s.config?.isPassable || s.config?.ignoreAutoTarget) continue;
      const adx = s.x - anchorX;
      if (adx > 880 || adx < -880) continue;
      const ady = s.y - anchorY;
      if (ady > 880 || ady < -880) continue;
      if (adx * adx + ady * ady > 774400) continue;
      const dMe = Math.hypot(s.x - this.x, s.y - this.y);

      const remHp = Math.max(1, s.hp || 1);
      const maxHp = Math.max(remHp, s.maxHp || remHp);
      const xp = s.xp || 1;
      const sRadius = s.radius || 30;
      let shapeDps = dpsMap.get(sRadius);
      if (shapeDps === undefined) {
        shapeDps = this.estimateShapeDps(sRadius);
        dpsMap.set(sRadius, shapeDps);
      }
      const ttk = remHp / shapeDps;

      let sScore;
      if (s.type === 'egg') {
        sScore = 14 - dMe * 0.30;
      } else {
        const rewardScore = Math.sqrt(xp) * 18 + Math.min(xp, 250) * 0.35;
        const quickKillFactor = 1.0 / (1.0 + Math.pow(ttk / 3.8, 3.0));
        const hpRatioShape = remHp / maxHp;
        const finishBonus = (hpRatioShape < 0.45 && ttk < 4.5) ? ((1.0 - hpRatioShape) * 140) : 0;
        const slowPenalty = (ttk > 4.2) ? ((ttk - 4.2) * 55) : (ttk * 14);
        sScore = rewardScore * quickKillFactor + finishBonus - slowPenalty - (dMe * 0.28);
      }

      if (needsSquares && s.type === infectShapeType) sScore += 550;
      if (s === this.lockedShape) sScore += 55;
      if (findSolidLineBlocker(this.x, this.y, s.x, s.y, shapes, 6, s)) sScore -= 280;
      if (sScore > bestShapeScore) {
        bestShapeScore = sScore;
        bestShape = s;
        bestShapeDist = dMe;
      }
    }
    this.lockedShape = bestShape;

    // Choose Active Mode
    const isGraceOrBreak = (waveMgr.graceTimer > 0 || waveMgr.isBreak);
    let combatTarget = null;
    let activeSearchTarget = null;
    let moveGoalX = anchorPlayer.x;
    let moveGoalY = anchorPlayer.y;

    // Player-independent roaming escort offset (does NOT spin whenever player turns mouse!)
    const isGustav = this.activeChassis === 'gustav';
    const effectiveRoamDist = isGustav
      ? Math.max(this.roamDist, Math.max(480, this.radius * 4.0))
      : this.roamDist;
    const escortX = anchorPlayer.x + Math.cos(this.roamAngle) * effectiveRoamDist;
    const escortY = anchorPlayer.y + Math.sin(this.roamAngle) * effectiveRoamDist;

    const chatCtx = {
      player: anchorPlayer,
      waveNumber: waveMgr?.waveNumber || 1
    };

    // Active Healer support flag
    const isHealer = Boolean(this.currentRole === 'healer' || chassisConfig.isHealing);
    let healTarget = null;
    if (isHealer && !reviveTarget) {
      let bestHealScore = -Infinity;
      const candidates = this._healCandidatesScratch;
      candidates.length = 0;
      for (let i = 0; i < activeHumans.length; i++) {
        const h = activeHumans[i];
        if (!h.dead && !h.destroyed && !h.isDying && !h.isDowned && Number.isFinite(h.maxHp)) {
          candidates.push(h);
        }
      }
      const humanCandCount = candidates.length;
      for (let i = 0; i < allies.length; i++) {
        const a = allies[i];
        if (a && a !== this && !a.dead && !a.destroyed && !a.isDying && !a.isDowned && Number.isFinite(a.maxHp)) {
          candidates.push(a);
        }
      }
      for (let i = 0; i < candidates.length; i++) {
        const mate = candidates[i];
        const missing = mate.maxHp - mate.hp;
        if (missing <= 0.5) continue;
        const missingRatio = missing / Math.max(1, mate.maxHp);
        const dMate = Math.hypot(mate.x - this.x, mate.y - this.y);
        const isHumanCandidate = i < humanCandCount;
        let hScore = missingRatio * 600 - dMate * 0.35 + (isHumanCandidate ? 45 : 0);
        if (findSolidLineBlocker(this.x, this.y, mate.x, mate.y, shapes, 6)) hScore -= 260;
        if (hScore > bestHealScore) {
          bestHealScore = hScore;
          healTarget = mate;
        }
      }
      if (!healTarget) {
        const dronePools = this._healDronePoolsScratch;
        dronePools.length = 0;
        for (let i = 0; i < activeHumans.length; i++) {
          if (activeHumans[i]?.weaponSys?.drones) dronePools.push(activeHumans[i].weaponSys.drones);
        }
        for (let i = 0; i < allies.length; i++) {
          if (allies[i] && allies[i] !== this && !allies[i].dead && !allies[i].destroyed) {
            dronePools.push(allies[i].weaponSys?.drones);
          }
        }
        let bestDroneScore = -Infinity;
        for (let pIdx = 0; pIdx < dronePools.length; pIdx++) {
          const dList = dronePools[pIdx];
          if (!dList) continue;
          for (let k = 0; k < dList.length; k++) {
            const dr = dList[k];
            if (!dr || dr.dead || !Number.isFinite(dr.maxPenetration) || dr.penetration >= dr.maxPenetration - 0.15) continue;
            const dDist = Math.hypot(dr.x - this.x, dr.y - this.y);
            if (dDist > 680) continue;
            const dScore = ((dr.maxPenetration - dr.penetration) / Math.max(1, dr.maxPenetration)) * 300 - dDist * 0.4;
            if (dScore > bestDroneScore) {
              bestDroneScore = dScore;
              healTarget = dr;
            }
          }
        }
      }
    }

    const activeBossList = this._activeBossScratch;
    activeBossList.length = 0;
    if (Array.isArray(enemies)) {
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e && e.isBoss && !e.dead && !e.isDying && !e.destroyed && (e.cloakAlpha === undefined || e.cloakAlpha >= 0.28)) {
          activeBossList.push(e);
        }
      }
    }

    const enemyEngageLimit = bestEnemy?.isBoss ? (baseEngageRange + 220) : baseEngageRange;
    const searchEngageLimit = searchTarget?.enemy?.isBoss ? (baseEngageRange + 220) : baseEngageRange;

    if (reviveTarget) {
      this.currentTask = 'REVIVE';
      const distToRevive = Math.hypot(reviveTarget.x - this.x, reviveTarget.y - this.y);
      moveGoalX = reviveTarget.x;
      moveGoalY = reviveTarget.y;
      if (!isHealer) {
        if (bestEnemy && bestEnemyDist <= enemyEngageLimit) {
          combatTarget = bestEnemy;
        } else if (searchTarget && searchTarget.distToMe <= searchEngageLimit) {
          activeSearchTarget = searchTarget;
        }
      }
      if (distToRevive < (CONFIG.ALLIES.reviveRadius || 105)) {
        if (Math.random() < dt * 0.45) {
          AllyCommunicationSystem.tryBroadcast(this, allies, 'REVIVING', false, 2.0, false, chatCtx);
        }
      } else if (Math.random() < dt * 0.65) {
        const isHumanTarget = activeHumans.includes(reviveTarget);
        AllyCommunicationSystem.tryBroadcast(
          this,
          allies,
          isHumanTarget ? 'PLAYER_DOWNED' : 'ALLY_DOWNED',
          isHumanTarget,
          2.2,
          false,
          {
            ...chatCtx,
            player: isHumanTarget ? reviveTarget : anchorPlayer,
            mateUnit: !isHumanTarget ? reviveTarget : null
          }
        );
      }
    } else if (isHealer) {
      let targetingThreat = null;
      let targetingThreatDist = Infinity;
      let targetingThreatScore = -Infinity;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!isEnemyVisible(e)) continue;
        const isTargetingMe = (
          e.currentTarget === this ||
          e.bossActiveTarget === this ||
          (e === this.lastAttacker && (this.lastAttackerTimer || 0) > 0)
        );
        if (!isTargetingMe) continue;
        const dThreat = Math.hypot(e.x - this.x, e.y - this.y);
        const threatRange = e.isBoss ? (getBossDangerRadius(this, e) + 320) : 850;
        if (dThreat > threatRange) continue;
        const threatScore = (e.isBoss ? 400 : 0) + (e === this.lastAttacker ? 150 : 0) - dThreat;
        if (threatScore > targetingThreatScore) {
          targetingThreatScore = threatScore;
          targetingThreat = e;
          targetingThreatDist = dThreat;
        }
      }

      let protector = null;
      if (targetingThreat) {
        let bestProtScore = -Infinity;
        const considerProtector = (cand, isCombatAlly, isHumanCand) => {
          if (!cand || cand === this || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
          const dProt = Math.hypot(cand.x - this.x, cand.y - this.y);
          const hpPct = Number.isFinite(cand.maxHp) && cand.maxHp > 0 ? Math.max(0, Math.min(1, cand.hp / cand.maxHp)) : 1;
          let pScore = -dProt + hpPct * 180;
          if (isCombatAlly) pScore += 180;
          if (isHumanCand) pScore += 90;
          if (pScore > bestProtScore) {
            bestProtScore = pScore;
            protector = cand;
          }
        };
        for (let i = 0; i < activeHumans.length; i++) {
          considerProtector(activeHumans[i], true, true);
        }
        for (let i = 0; i < allies.length; i++) {
          const a = allies[i];
          if (!a || a === this) continue;
          const isAllyHealer = Boolean(
            a.currentRole === 'healer' ||
            HEALER_CHASSIS_SET.has(a.activeChassis) ||
            CONFIG.CHASSIS[a.activeChassis]?.isHealing
          );
          if (!isAllyHealer) {
            considerProtector(a, true, false);
          }
        }
        if (!protector) {
          for (let i = 0; i < allies.length; i++) {
            const a = allies[i];
            if (a && a !== this) considerProtector(a, false, false);
          }
        }
      }

      let seekingAllyShelter = false;
      if (targetingThreat && protector) {
        seekingAllyShelter = true;
        this.currentTask = healTarget ? 'HEAL' : 'ESCORT';
        if (healTarget) combatTarget = healTarget;

        const safeAngle = Math.atan2(protector.y - targetingThreat.y, protector.x - targetingThreat.x);
        const shelterDist = Math.min(
          210,
          105 + (protector.radius || 25) + (this.radius || 25)
        );
        moveGoalX = protector.x + Math.cos(safeAngle) * shelterDist;
        moveGoalY = protector.y + Math.sin(safeAngle) * shelterDist;

        // If the threatening enemy is directly between the medic and the protector, curve sideways around it
        const toProtX = protector.x - this.x;
        const toProtY = protector.y - this.y;
        const toProtLen = Math.hypot(toProtX, toProtY);
        const toThreatX = targetingThreat.x - this.x;
        const toThreatY = targetingThreat.y - this.y;
        const threatGap = targetingThreatDist;
        const minClear = (targetingThreat.radius || 24) + (this.radius || 25) + 125;
        if (toProtLen > 120 && threatGap < toProtLen && threatGap < minClear + 180) {
          const dirProtX = toProtX / toProtLen;
          const dirProtY = toProtY / toProtLen;
          const proj = toThreatX * dirProtX + toThreatY * dirProtY;
          if (proj > 0 && proj < toProtLen) {
            const cross = toThreatX * dirProtY - toThreatY * dirProtX;
            const perpDist = Math.abs(cross);
            if (perpDist < minClear) {
              const side = cross >= 0 ? 1 : -1;
              const avoidWeight = Math.min(1.0, (minClear - perpDist) / Math.max(1, minClear));
              moveGoalX = this.x + dirProtX * 220 + (-dirProtY * side) * (200 * avoidWeight + 90);
              moveGoalY = this.y + dirProtY * 220 + (dirProtX * side) * (200 * avoidWeight + 90);
            }
          }
        }
      } else if (healTarget) {
        this.currentTask = 'HEAL';
        combatTarget = healTarget;
        const safeRef = bestEnemy
          ? Math.atan2(healTarget.y - bestEnemy.y, healTarget.x - bestEnemy.x)
          : this.roamAngle;
        const isContactHealer = Boolean(chassisConfig.isContactHealer);
        const supportDist = isContactHealer ? 0 : 230;
        moveGoalX = healTarget.x + Math.cos(safeRef) * supportDist;
        moveGoalY = healTarget.y + Math.sin(safeRef) * supportDist;
      } else {
        this.currentTask = 'ESCORT';
        moveGoalX = escortX;
        moveGoalY = escortY;
      }

      if (bestEnemy && !seekingAllyShelter) {
        const minSafeEnemy = bestEnemy.isBoss ? getBossDangerRadius(this, bestEnemy) : 380;
        if (Math.hypot(moveGoalX - bestEnemy.x, moveGoalY - bestEnemy.y) < minSafeEnemy) {
          const awayFromThreat = Math.atan2(this.y - bestEnemy.y, this.x - bestEnemy.x);
          const pushDist = bestEnemy.isBoss ? (minSafeEnemy + 30) : 400;
          moveGoalX = bestEnemy.x + Math.cos(awayFromThreat) * pushDist;
          moveGoalY = bestEnemy.y + Math.sin(awayFromThreat) * pushDist;
        }
      }
    } else if (squadStance === 'FOLLOW') {
      this.currentTask = 'FOLLOW';
      this.isBroadsideOrbiting = false;
      moveGoalX = escortX;
      moveGoalY = escortY;
      const followRange = bestEnemy?.isBoss ? Math.min(enemyEngageLimit, 1120) : (isLongRange ? 980 : 600);
      if (bestEnemy && bestEnemyDist <= followRange) combatTarget = bestEnemy;
      else if (searchTarget && searchTarget.distToMe <= (isLongRange ? 900 : 580)) activeSearchTarget = searchTarget;
      else if (bestShape && bestShapeDist < 340 && isGraceOrBreak) combatTarget = bestShape;
      if (isSmasher && combatTarget && canSafelyRam(combatTarget)) {
        const enemyDistToPlayer = Math.hypot(combatTarget.x - anchorPlayer.x, combatTarget.y - anchorPlayer.y);
        const interceptCap = combatTarget.isBoss ? 560 : 380;
        if (enemyDistToPlayer <= interceptCap) {
          moveGoalX = combatTarget.x + (combatTarget.vx || 0) * (combatTarget.isBoss ? 0.14 : 0.2);
          moveGoalY = combatTarget.y + (combatTarget.vy || 0) * (combatTarget.isBoss ? 0.14 : 0.2);
        }
      }
      if (!combatTarget && !activeSearchTarget && this.banterCooldown <= 0) {
        this.banterCooldown = 12 + Math.random() * 10;
        AllyCommunicationSystem.tryBroadcast(this, allies, 'BANTER_SQUAD', false, 2.2, false, chatCtx);
      }
    } else if (squadStance === 'FARM' || (isGraceOrBreak && (!bestEnemy || bestEnemyDist > (bestEnemy.isBoss ? enemyEngageLimit : 420)))) {
      const farmEnemyLimit = bestEnemy?.isBoss ? Math.min(enemyEngageLimit, 820) : 360;
      if (bestEnemy && bestEnemyDist < farmEnemyLimit && !this.isRetreatingToHeal) {
        this.currentTask = 'COMBAT';
        this.isBroadsideOrbiting = false;
        combatTarget = bestEnemy;
        const safeRamEnemy = canSafelyRam(bestEnemy);
        if (safeRamEnemy) {
          moveGoalX = bestEnemy.x;
          moveGoalY = bestEnemy.y;
        } else {
          const awayAngle = Math.atan2(this.y - bestEnemy.y, this.x - bestEnemy.x);
          const standoff = bestEnemy.isBoss ? (getBossDangerRadius(this, bestEnemy) + 75) : 290;
          moveGoalX = bestEnemy.x + Math.cos(awayAngle) * standoff;
          moveGoalY = bestEnemy.y + Math.sin(awayAngle) * standoff;
        }
      } else if (!isGraceOrBreak && searchTarget && searchTarget.distToMe < 320 && !this.isRetreatingToHeal) {
        this.currentTask = 'COMBAT';
        this.isBroadsideOrbiting = false;
        activeSearchTarget = searchTarget;
        if (canSafelyRam(searchTarget.enemy)) {
          moveGoalX = searchTarget.navX;
          moveGoalY = searchTarget.navY;
        } else {
          const awayAngle = Math.atan2(this.y - searchTarget.y, this.x - searchTarget.x);
          const standoff = searchTarget.enemy?.isBoss ? (getBossDangerRadius(this, searchTarget.enemy) + 60) : 240;
          moveGoalX = searchTarget.x + Math.cos(awayAngle) * standoff;
          moveGoalY = searchTarget.y + Math.sin(awayAngle) * standoff;
        }
      } else if (bestShape && (!isRammer || !this.isRetreatingToHeal)) {
        this.currentTask = 'FARM';
        combatTarget = bestShape;
        const desiredFarmDist = canSafelyRam(bestShape) ? 0 : ((bestShape.radius || 25) + 185);
        const angleToShape = Math.atan2(this.y - bestShape.y, this.x - bestShape.x);
        if (broadsideProfile && !canSafelyRam(bestShape)) {
          if (bestShapeDist <= desiredFarmDist * 1.18) {
            this.isBroadsideOrbiting = true;
          } else if (bestShapeDist > desiredFarmDist * 1.42) {
            this.isBroadsideOrbiting = false;
          }
          if (this.isBroadsideOrbiting) {
            const isBroadsideCircle = !broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside';
            if (isBroadsideCircle) {
              const farmLead = this.orbitDir * 0.64;
              const farmRadial = bestShapeDist < desiredFarmDist * 0.85
                ? desiredFarmDist * 1.12
                : desiredFarmDist * 1.04;
              moveGoalX = bestShape.x + Math.cos(angleToShape + farmLead) * farmRadial;
              moveGoalY = bestShape.y + Math.sin(angleToShape + farmLead) * farmRadial;
            } else {
              const headonAngle = angleToShape + Math.sin(this.strafePhase) * 0.20 + this.orbitDir * 0.12;
              moveGoalX = bestShape.x + Math.cos(headonAngle) * (desiredFarmDist * 1.06);
              moveGoalY = bestShape.y + Math.sin(headonAngle) * (desiredFarmDist * 1.06);
            }
          } else {
            const approachDist = Math.max(85, desiredFarmDist * 0.85);
            const entryLead = bestShapeDist < desiredFarmDist * 1.45 ? (this.orbitDir * 0.16) : 0;
            moveGoalX = bestShape.x + Math.cos(angleToShape + entryLead) * approachDist;
            moveGoalY = bestShape.y + Math.sin(angleToShape + entryLead) * approachDist;
          }
        } else {
          this.isBroadsideOrbiting = false;
          moveGoalX = bestShape.x + Math.cos(angleToShape) * desiredFarmDist;
          moveGoalY = bestShape.y + Math.sin(angleToShape) * desiredFarmDist;
        }
        if (this.banterCooldown <= 0) {
          this.banterCooldown = 11 + Math.random() * 9;
          const cat = Math.random() < 0.48 ? 'BANTER_SQUAD' : 'FARMING';
          AllyCommunicationSystem.tryBroadcast(this, allies, cat, false, 2.0, false, chatCtx);
        }
      } else {
        this.currentTask = 'ESCORT';
        this.isBroadsideOrbiting = false;
        moveGoalX = escortX;
        moveGoalY = escortY;
        if (bestEnemy && bestEnemyDist <= enemyEngageLimit) combatTarget = bestEnemy;
        if (this.banterCooldown <= 0) {
          this.banterCooldown = 12 + Math.random() * 10;
          AllyCommunicationSystem.tryBroadcast(this, allies, 'BANTER_SQUAD', false, 2.2, false, chatCtx);
        }
      }
    } else if (bestEnemy && (squadStance === 'AGGRESSIVE' || bestEnemyDist <= enemyEngageLimit || Math.hypot(bestEnemy.x - anchorPlayer.x, bestEnemy.y - anchorPlayer.y) < 760)) {
      this.currentTask = 'COMBAT';
      combatTarget = bestEnemy;

      if (Math.random() < dt * 0.22) {
        AllyCommunicationSystem.tryBroadcast(this, allies, 'THREAT_SPOTTED', false, 1.9, false, chatCtx);
      } else if (!this.isRetreatingToHeal && this.jeerCooldown <= 0 && bestEnemyDist < 540) {
        this.jeerCooldown = 8.0 + Math.random() * 7.0;
        const lowEnemy = bestEnemy.hp < bestEnemy.maxHp * 0.55;
        if (this.moraleState === 'HIGH' || lowEnemy || Math.random() < 0.6) {
          AllyCommunicationSystem.tryBroadcast(this, allies, 'JEER_ENEMY', false, 2.1, false, chatCtx);
        }
      }

      if (this.isRetreatingToHeal) {
        this.isBroadsideOrbiting = false;
        // Watch health: fall back to safe distance behind the player to regenerate
        const awayFromEnemy = Math.atan2(this.y - bestEnemy.y, this.x - bestEnemy.x);
        const safeAnchorX = anchorPlayer.isDowned ? this.x : anchorPlayer.x;
        const safeAnchorY = anchorPlayer.isDowned ? this.y : anchorPlayer.y;
        const retreatDist = isRammer ? 240 : 210;
        moveGoalX = safeAnchorX + Math.cos(awayFromEnemy) * retreatDist;
        moveGoalY = safeAnchorY + Math.sin(awayFromEnemy) * retreatDist;
        const minRetreatEnemyDist = bestEnemy.isBoss ? (getBossDangerRadius(this, bestEnemy) + 90) : 360;
        if (Math.hypot(moveGoalX - bestEnemy.x, moveGoalY - bestEnemy.y) < minRetreatEnemyDist) {
          moveGoalX = bestEnemy.x + Math.cos(awayFromEnemy) * (minRetreatEnemyDist + 25);
          moveGoalY = bestEnemy.y + Math.sin(awayFromEnemy) * (minRetreatEnemyDist + 25);
        }
        if (this.moraleCommentCooldown <= 0) {
          this.moraleCommentCooldown = 6.5;
          const cat = this.moraleState === 'TERRIFIED' ? 'TERRIFIED' : 'LOW_MORALE';
          AllyCommunicationSystem.tryBroadcast(this, allies, cat, false, 2.1, false, chatCtx);
        }
      } else if (canSafelyRam(bestEnemy)) {
        this.isBroadsideOrbiting = false;
        const ramLead = bestEnemy.isBoss ? 0.12 : 0.22;
        moveGoalX = bestEnemy.x + (bestEnemy.vx || 0) * ramLead;
        moveGoalY = bestEnemy.y + (bestEnemy.vy || 0) * ramLead;
      } else {
        if (this.moraleState === 'HIGH' && this.moraleCommentCooldown <= 0 && Math.random() < dt * 0.35) {
          this.moraleCommentCooldown = 9.0;
          AllyCommunicationSystem.tryBroadcast(this, allies, 'HIGH_MORALE', false, 2.0, false, chatCtx);
        }

        const radiusPad = Math.max(0, (bestEnemy.radius || 25) - 25);
        let idealDist = (broadsideProfile
          ? broadsideProfile.orbitRadius
          : (isLongRange ? 490 : (isDrone ? 350 : (isRammer ? 310 : (this.currentRole === 'skirmisher' ? 245 : 310))))) + radiusPad;
        if (bestEnemy.isBoss) {
          const bossSafeDist = getBossDangerRadius(this, bestEnemy);
          const bossExtra = isLongRange ? 185 : (isDrone ? 120 : (broadsideProfile ? 105 : 85));
          idealDist = Math.max(idealDist, bossSafeDist + bossExtra);
        }
        const awayAngle = Math.atan2(this.y - bestEnemy.y, this.x - bestEnemy.x);
        if (broadsideProfile) {
          if (bestEnemyDist <= idealDist * 1.18) {
            this.isBroadsideOrbiting = true;
          } else if (bestEnemyDist > idealDist * 1.42) {
            this.isBroadsideOrbiting = false;
          }
          if (this.isBroadsideOrbiting) {
            // If a front-cannon variant gets close during a head-on pass, bank into a broadside orbit so recoil doesn't dive in
            if (this.broadsideMode === 'headon' && broadsideProfile.hasManualSideCannon && bestEnemyDist < idealDist * 0.78) {
              this.broadsideMode = 'broadside';
              this.broadsideModeTimer = 3.2 + Math.random() * 1.8;
            }
            const isBroadsideCircle = !broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside';
            if (isBroadsideCircle) {
              const orbitLead = this.orbitDir * 0.65;
              const radialDist = bestEnemyDist < idealDist * 0.85
                ? idealDist * 1.12
                : idealDist * 1.03;
              moveGoalX = bestEnemy.x + Math.cos(awayAngle + orbitLead) * radialDist;
              moveGoalY = bestEnemy.y + Math.sin(awayAngle + orbitLead) * radialDist;
            } else {
              // Head-on attack mode for front-cannon variants: hold steady weave facing the target rather than crabbing 90°
              const headonAngle = awayAngle + Math.sin(this.strafePhase) * 0.22 + this.orbitDir * 0.14;
              const headonDist = idealDist * 1.08;
              moveGoalX = bestEnemy.x + Math.cos(headonAngle) * headonDist;
              moveGoalY = bestEnemy.y + Math.sin(headonAngle) * headonDist;
            }
          } else {
            // Move closer first (nose-first) toward the orbit perimeter before starting to circle
            const approachDist = Math.max(100, idealDist * 0.85);
            const entryLead = bestEnemyDist < idealDist * 1.45 ? (this.orbitDir * 0.16) : 0;
            moveGoalX = bestEnemy.x + Math.cos(awayAngle + entryLead) * approachDist;
            moveGoalY = bestEnemy.y + Math.sin(awayAngle + entryLead) * approachDist;
          }
        } else {
          this.isBroadsideOrbiting = false;
          const weave = Math.sin(this.strafePhase) * 0.35 + this.orbitDir * 0.32;
          const strafeAngle = awayAngle + weave;
          moveGoalX = bestEnemy.x + Math.cos(strafeAngle) * idealDist;
          moveGoalY = bestEnemy.y + Math.sin(strafeAngle) * idealDist;
        }

        const maxPlayerLeash = (bestEnemy.isBoss || isLongRange) ? 860 : 580;
        const distFromPlayer = Math.hypot(moveGoalX - anchorPlayer.x, moveGoalY - anchorPlayer.y);
        if (distFromPlayer > maxPlayerLeash) {
          const blend = Math.min(0.65, (distFromPlayer - maxPlayerLeash) / 420);
          moveGoalX = moveGoalX * (1 - blend) + escortX * blend;
          moveGoalY = moveGoalY * (1 - blend) + escortY * blend;
        }
      }
    } else if (searchTarget && (squadStance === 'AGGRESSIVE' || searchTarget.distToMe <= searchEngageLimit || Math.hypot(searchTarget.x - anchorPlayer.x, searchTarget.y - anchorPlayer.y) < 760)) {
      this.currentTask = 'COMBAT';
      activeSearchTarget = searchTarget;

      if (this.isRetreatingToHeal) {
        this.isBroadsideOrbiting = false;
        const awayFromLastSeen = Math.atan2(this.y - searchTarget.y, this.x - searchTarget.x);
        const safeAnchorX = anchorPlayer.isDowned ? this.x : anchorPlayer.x;
        const safeAnchorY = anchorPlayer.isDowned ? this.y : anchorPlayer.y;
        const retreatDist = isRammer ? 240 : 210;
        moveGoalX = safeAnchorX + Math.cos(awayFromLastSeen) * retreatDist;
        moveGoalY = safeAnchorY + Math.sin(awayFromLastSeen) * retreatDist;
        const minRetreatDist = searchTarget.enemy?.isBoss ? (getBossDangerRadius(this, searchTarget.enemy) + 80) : 340;
        if (Math.hypot(moveGoalX - searchTarget.x, moveGoalY - searchTarget.y) < minRetreatDist) {
          moveGoalX = searchTarget.x + Math.cos(awayFromLastSeen) * (minRetreatDist + 20);
          moveGoalY = searchTarget.y + Math.sin(awayFromLastSeen) * (minRetreatDist + 20);
        }
      } else if (canSafelyRam(searchTarget.enemy)) {
        this.isBroadsideOrbiting = false;
        moveGoalX = searchTarget.navX;
        moveGoalY = searchTarget.navY;
      } else {
        let searchDist = broadsideProfile
          ? (broadsideProfile.orbitRadius - 20)
          : (isLongRange ? 430 : (isDrone ? 300 : (this.currentRole === 'skirmisher' ? 225 : 265)));
        if (searchTarget.enemy?.isBoss) {
          searchDist = Math.max(searchDist, getBossDangerRadius(this, searchTarget.enemy) + 95);
        }
        const awayAngle = Math.atan2(this.y - searchTarget.y, this.x - searchTarget.x);
        if (broadsideProfile) {
          if (searchTarget.distToMe <= searchDist * 1.18) {
            this.isBroadsideOrbiting = true;
          } else if (searchTarget.distToMe > searchDist * 1.42) {
            this.isBroadsideOrbiting = false;
          }
          if (this.isBroadsideOrbiting) {
            const isBroadsideCircle = !broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside';
            if (isBroadsideCircle) {
              const orbitLead = this.orbitDir * 0.65;
              const radialDist = searchTarget.distToMe < searchDist * 0.85
                ? searchDist * 1.12
                : searchDist * 1.03;
              moveGoalX = searchTarget.x + Math.cos(awayAngle + orbitLead) * radialDist;
              moveGoalY = searchTarget.y + Math.sin(awayAngle + orbitLead) * radialDist;
            } else {
              const headonAngle = awayAngle + Math.sin(this.strafePhase * 1.1) * 0.22 + this.orbitDir * 0.14;
              moveGoalX = searchTarget.x + Math.cos(headonAngle) * (searchDist * 1.06);
              moveGoalY = searchTarget.y + Math.sin(headonAngle) * (searchDist * 1.06);
            }
          } else {
            const approachDist = Math.max(100, searchDist * 0.85);
            const entryLead = searchTarget.distToMe < searchDist * 1.45 ? (this.orbitDir * 0.16) : 0;
            moveGoalX = searchTarget.x + Math.cos(awayAngle + entryLead) * approachDist;
            moveGoalY = searchTarget.y + Math.sin(awayAngle + entryLead) * approachDist;
          }
        } else {
          this.isBroadsideOrbiting = false;
          const weave = Math.sin(this.strafePhase * 1.1) * 0.42 + this.orbitDir * 0.36;
          const sweepAngle = awayAngle + weave;
          moveGoalX = searchTarget.x + Math.cos(sweepAngle) * searchDist;
          moveGoalY = searchTarget.y + Math.sin(sweepAngle) * searchDist;
        }

        const maxPlayerLeash = (searchTarget.enemy?.isBoss || isLongRange) ? 860 : 580;
        const distFromPlayer = Math.hypot(moveGoalX - anchorPlayer.x, moveGoalY - anchorPlayer.y);
        if (distFromPlayer > maxPlayerLeash) {
          const blend = Math.min(0.65, (distFromPlayer - maxPlayerLeash) / 420);
          moveGoalX = moveGoalX * (1 - blend) + escortX * blend;
          moveGoalY = moveGoalY * (1 - blend) + escortY * blend;
        }
      }
    } else if (bestShape && this.level < CONFIG.PLAYER.maxLevel && (!isRammer || !this.isRetreatingToHeal)) {
      this.currentTask = 'FARM';
      combatTarget = bestShape;
      const desiredFarmDist = canSafelyRam(bestShape) ? 0 : ((bestShape.radius || 25) + 185);
      const angleToShape = Math.atan2(this.y - bestShape.y, this.x - bestShape.x);
      if (broadsideProfile && !canSafelyRam(bestShape)) {
        if (bestShapeDist <= desiredFarmDist * 1.18) {
          this.isBroadsideOrbiting = true;
        } else if (bestShapeDist > desiredFarmDist * 1.42) {
          this.isBroadsideOrbiting = false;
        }
        if (this.isBroadsideOrbiting) {
          const isBroadsideCircle = !broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside';
          if (isBroadsideCircle) {
            const farmLead = this.orbitDir * 0.64;
            const farmRadial = bestShapeDist < desiredFarmDist * 0.85
              ? desiredFarmDist * 1.12
              : desiredFarmDist * 1.04;
            moveGoalX = bestShape.x + Math.cos(angleToShape + farmLead) * farmRadial;
            moveGoalY = bestShape.y + Math.sin(angleToShape + farmLead) * farmRadial;
          } else {
            const headonAngle = angleToShape + Math.sin(this.strafePhase) * 0.20 + this.orbitDir * 0.12;
            moveGoalX = bestShape.x + Math.cos(headonAngle) * (desiredFarmDist * 1.06);
            moveGoalY = bestShape.y + Math.sin(headonAngle) * (desiredFarmDist * 1.06);
          }
        } else {
          const approachDist = Math.max(85, desiredFarmDist * 0.85);
          const entryLead = bestShapeDist < desiredFarmDist * 1.45 ? (this.orbitDir * 0.16) : 0;
          moveGoalX = bestShape.x + Math.cos(angleToShape + entryLead) * approachDist;
          moveGoalY = bestShape.y + Math.sin(angleToShape + entryLead) * approachDist;
        }
      } else {
        this.isBroadsideOrbiting = false;
        moveGoalX = bestShape.x + Math.cos(angleToShape) * desiredFarmDist;
        moveGoalY = bestShape.y + Math.sin(angleToShape) * desiredFarmDist;
      }
      if (this.banterCooldown <= 0) {
        this.banterCooldown = 11 + Math.random() * 9;
        const cat = Math.random() < 0.45 ? 'BANTER_SQUAD' : 'FARMING';
        AllyCommunicationSystem.tryBroadcast(this, allies, cat, false, 2.0, false, chatCtx);
      }
    } else {
      this.currentTask = 'ESCORT';
      this.isBroadsideOrbiting = false;
      moveGoalX = escortX;
      moveGoalY = escortY;
      if (bestEnemy && bestEnemyDist <= enemyEngageLimit) combatTarget = bestEnemy;
      else if (bestShape && bestShapeDist < 420) combatTarget = bestShape;
      if (this.banterCooldown <= 0) {
        this.banterCooldown = 12 + Math.random() * 10;
        AllyCommunicationSystem.tryBroadcast(this, allies, 'BANTER_SQUAD', false, 2.2, false, chatCtx);
      }
    }

    if (!reviveTarget && activeBossList.length > 0) {
      for (let i = 0; i < activeBossList.length; i++) {
        const b = activeBossList[i];
        if (isSmasher && !this.isRetreatingToHeal && canSafelyRam(b)) continue;
        const safeR = getBossDangerRadius(this, b);
        const dx = moveGoalX - b.x;
        const dy = moveGoalY - b.y;
        const d = Math.hypot(dx, dy);
        if (d < safeR) {
          const ang = d > 1 ? Math.atan2(dy, dx) : Math.atan2(this.y - b.y, this.x - b.x);
          moveGoalX = b.x + Math.cos(ang) * safeR;
          moveGoalY = b.y + Math.sin(ang) * safeR;
        }
      }
    }

    // Line-of-sight repositioning: walk around rocks/trees blocking combatTarget so ally gets an unobstructed shot
    this._losFlankTimer = Math.max(0, (this._losFlankTimer || 0) - dt);
    const losTarget = combatTarget || activeSearchTarget;
    const losTargetIgnore = combatTarget || null;
    const losBlocker = (losTarget && !reviveTarget && !this.isRetreatingToHeal)
      ? findSolidLineBlocker(this.x, this.y, losTarget.x, losTarget.y, shapes, 6, losTargetIgnore)
      : null;
    this._losTargetBlocked = Boolean(losBlocker);
    if (losBlocker && this.currentTask !== 'ESCORT' && !isDrone) {
      const targetDistNow = Math.hypot(losTarget.x - this.x, losTarget.y - this.y);
      const desiredLosDist = this.currentTask === 'FARM'
        ? Math.max(180, (losTarget.radius || 25) + 185)
        : (this.currentTask === 'HEAL'
            ? 230
            : (isLongRange ? Math.min(480, Math.max(260, targetDistNow)) : Math.min(340, Math.max(200, targetDistNow))));
      const clearPos = computeClearShotPosition(
        this.x,
        this.y,
        losTarget.x,
        losTarget.y,
        losBlocker,
        this.radius || 25,
        desiredLosDist,
        shapes,
        this._losFlankSide || 1,
        losTargetIgnore
      );
      if (this._losFlankTimer <= 0) {
        this._losFlankSide = clearPos.side;
        this._losFlankTimer = 1.05;
      }
      if (this.currentTask === 'FOLLOW') {
        if (Math.hypot(clearPos.x - escortX, clearPos.y - escortY) < 280) {
          moveGoalX = clearPos.x;
          moveGoalY = clearPos.y;
        }
      } else {
        moveGoalX = clearPos.x;
        moveGoalY = clearPos.y;
      }
    } else if (!losBlocker) {
      this._losFlankTimer = 0;
    }

    // ====================================================
    // 2. SMOOTH PLAYER-LIKE MOVEMENT, DODGING & SEPARATION
    // ====================================================
    const goalDx = moveGoalX - this.x;
    const goalDy = moveGoalY - this.y;
    const goalDist = Math.hypot(goalDx, goalDy);

    // Comfortable deadzone during escort so allies coast instead of jittering around a single pixel
    const stopThreshold = (this.currentTask === 'ESCORT' || this.currentTask === 'FOLLOW') ? 52 : 16;
    const slowZone = (this.currentTask === 'ESCORT' || this.currentTask === 'FOLLOW') ? 140 : 65;
    let rawMoveX = goalDist > stopThreshold ? (goalDx / goalDist) : 0;
    let rawMoveY = goalDist > stopThreshold ? (goalDy / goalDist) : 0;
    if (goalDist > stopThreshold && goalDist < slowZone) {
      const slow = (goalDist - stopThreshold) / Math.max(1, slowZone - stopThreshold);
      rawMoveX *= slow;
      rawMoveY *= slow;
    }

    // Bullet Dodging (multi-bullet threat scoring, safe-side selection & responsive steering)
    let hazardUrgency = 0;
    const isDashingSmasher = isSmasher && (this.dashTimer || 0) > 0;
    const bestEvade = isDashingSmasher
      ? null
      : computeAllyBulletEvasion(
          this,
          enemyBullets,
          shapes,
          enemies,
          isRammer,
          this.isRetreatingToHeal,
          isSmasher
        );

    if (bestEvade) {
      this.evadeCommitSide = bestEvade.chosenSide;
      this.evadeThreatTimer = 0.42;

      const baseWeight = reviveTarget
        ? 0.95
        : ((isSmasher && !this.isRetreatingToHeal)
            ? 0.26
            : ((isRammer && !this.isRetreatingToHeal) ? 0.78 : 1.45));
      const evadeWeight = baseWeight * bestEvade.urgency;

      // Suppress movement straight into an incoming bullet stream unless a healthy Smasher is charging directly
      const intoBulletDot = -(rawMoveX * bestEvade.bulletDirX + rawMoveY * bestEvade.bulletDirY);
      if (intoBulletDot > 0 && !(isSmasher && !this.isRetreatingToHeal && hpRatio >= 0.32)) {
        const suppress = Math.min(0.85, bestEvade.urgency * 0.65) * intoBulletDot;
        rawMoveX += bestEvade.bulletDirX * suppress;
        rawMoveY += bestEvade.bulletDirY * suppress;
      }

      const evadeBlend = Math.min(1, dt * (11.5 + bestEvade.urgency * 4.5));
      this.smoothEvadeX += (bestEvade.x * evadeWeight - this.smoothEvadeX) * evadeBlend;
      this.smoothEvadeY += (bestEvade.y * evadeWeight - this.smoothEvadeY) * evadeBlend;
      this.evadeInfluence = Math.min(1.0, this.evadeInfluence + dt * 9.5);
      hazardUrgency = Math.max(hazardUrgency, Math.min(1.0, bestEvade.urgency * (isSmasher && !this.isRetreatingToHeal ? 0.35 : 0.9)));

      if (!isSmasher && Math.random() < dt * 0.22) {
        AllyCommunicationSystem.tryBroadcast(this, allies, 'EVADING', false, 1.7);
      }
    } else {
      this.evadeThreatTimer = Math.max(0, this.evadeThreatTimer - dt);
      if (this.evadeThreatTimer <= 0) this.evadeCommitSide = 0;
      this.evadeInfluence = Math.max(0, this.evadeInfluence - dt * (isDashingSmasher ? 16.0 : 4.2));
    }

    rawMoveX += this.smoothEvadeX * this.evadeInfluence;
    rawMoveY += this.smoothEvadeY * this.evadeInfluence;

    // Shape Obstacle Steering (velocity-aware lookahead + 360-degree proximity repulsion)
    const velMag = Math.hypot(this.vx, this.vy);
    const rawMoveLen = Math.hypot(rawMoveX, rawMoveY);
    let steerDirX = 0;
    let steerDirY = 0;
    if (rawMoveLen > 0.05) {
      steerDirX = rawMoveX / rawMoveLen;
      steerDirY = rawMoveY / rawMoveLen;
    } else if (velMag > 8) {
      steerDirX = this.vx / velMag;
      steerDirY = this.vy / velMag;
    }

    const realTankCfg = chassisConfig && chassisConfig.realTankPhysics ? chassisConfig.realTankPhysics : null;
    const canBreakTrees = Boolean(chassisConfig?.breaksTreesOnContact);
    const activeHitbox = this._hullHitbox || chassisConfig?.hullHitbox || null;
    const hullHalfLen = (realTankCfg && activeHitbox) ? Math.max(this.radius, activeHitbox.halfLength * this.radius) : this.radius;
    const hullHalfWidth = (realTankCfg && activeHitbox) ? Math.max(this.radius * 0.9, activeHitbox.halfWidth * this.radius) : this.radius;
    const navSweepRadius = realTankCfg ? Math.hypot(hullHalfLen, hullHalfWidth) : this.radius;
    const navRadius = (realTankCfg && activeHitbox)
      ? Math.max(
          this.radius,
          Math.round(this.radius * Math.min(1.45, Math.max(activeHitbox.halfWidth, activeHitbox.halfLength * 0.65)))
        )
      : this.radius;
    const goalUnitX = goalDist > 0.001 ? (goalDx / goalDist) : steerDirX;
    const goalUnitY = goalDist > 0.001 ? (goalDy / goalDist) : steerDirY;
    this._obstacleDetourTimer = Math.max(0, (this._obstacleDetourTimer || 0) - dt);
    this._navDetourTimer = Math.max(0, (this._navDetourTimer || 0) - dt);
    let nearSolidWall = false;
    let nearestSolidDist = Infinity;
    let nearestSolidObj = null;
    let goalInsideSolid = false;

    const isDangerousShape = (s) => {
      if (!s) return false;
      if ((s.ramDamage || 0) > 0) return true;
      const v = s.config?.shapeVariant;
      if (v === 'beta' || v === 'alpha' || v === 'omega') return true;
      return (
        s.type === 'pentagon' ||
        s.type === 'alpha_pentagon' ||
        s.type === 'hexagon' ||
        s.type === 'heptagon' ||
        s.type === 'octagon'
      );
    };
    const shapeHullRadius = isGustav
      ? Math.max(hullHalfLen, navSweepRadius - 12)
      : (realTankCfg ? Math.max(navRadius, hullHalfLen * 0.78) : this.radius);

    const solidObs = _allySolidObsScratch;
    solidObs.length = 0;
    if (realTankCfg && shapes && shapes.length > 0) {
      const solidQueryR = navSweepRadius + (isGustav ? 560 : 460);
      const solidSource = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
        ? shapes._spatialGrid.query(this.x, this.y, solidQueryR, _allyShapeQueryScratch, isGustav ? 64 : 48)
        : shapes;
      for (let i = 0; i < solidSource.length; i++) {
        const s = solidSource[i];
        if (!s || s.dead || s.destroyed || s.isPassable || s.config?.isPassable) continue;
        const isSolidWall = Boolean(s.isSolidWall || s.config?.isSolidWall);
        const treatAsHazardShape = isGustav && isDangerousShape(s);
        if (!isSolidWall && !treatAsHazardShape) continue;
        if (isSolidWall && canBreakTrees && isBreakableTreeShape(s)) continue;
        const sdx = this.x - s.x;
        const sdy = this.y - s.y;
        const sDist = Math.hypot(sdx, sdy);
        if (sDist > solidQueryR + (s.radius || 24)) continue;
        solidObs.push(s);
        if (sDist < nearestSolidDist) {
          nearestSolidDist = sDist;
          nearestSolidObj = s;
        }
        if (sDist < navSweepRadius + (s.radius || 24) + (isGustav && !isSolidWall ? 120 : 95)) {
          nearSolidWall = true;
        }
        const goalBlockPad = (isGustav && !isSolidWall) ? (navSweepRadius * 0.65) : (hullHalfWidth + 18);
        if (Math.hypot(moveGoalX - s.x, moveGoalY - s.y) < (s.radius || 24) + goalBlockPad) {
          goalInsideSolid = true;
        }
      }
    }

    if ((shouldAvoidContact || (realTankCfg && !canBreakTrees)) && !realTankCfg && (steerDirX !== 0 || steerDirY !== 0)) {
      const shapeSteer = getShapeManeuverVector(
        this.x,
        this.y,
        navRadius,
        steerDirX,
        steerDirY,
        shapes,
        this.unitId
      );
      if (shapeSteer.hasObstacle) {
        const steerWeight = hpRatio < 0.55 ? 1.45 : 1.15;
        rawMoveX += shapeSteer.steerX * steerWeight;
        rawMoveY += shapeSteer.steerY * steerWeight;
        hazardUrgency = Math.max(hazardUrgency, 0.7);
      }
    }

    // Direct 360-degree proximity repulsion from shapes (tracked tanks handle solid walls via corridor planner below)
    if (shapes && shapes.length > 0) {
      const queryPad = isGustav ? 320 : (realTankCfg ? 160 : 190);
      const repQueryR = Math.max(navRadius, shapeHullRadius) + queryPad;
      const repShapeSource = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
        ? shapes._spatialGrid.query(this.x, this.y, repQueryR, _allyShapeQueryScratch, isGustav ? 64 : 40)
        : shapes;
      for (let i = 0; i < repShapeSource.length; i++) {
        const s = repShapeSource[i];
        if (!s || s.dead || s.destroyed || s.isPassable || s.config?.isPassable) continue;
        const isSolidWall = Boolean(s.isSolidWall || s.config?.isSolidWall);
        if (canBreakTrees && isBreakableTreeShape(s)) continue;
        if (realTankCfg && isSolidWall) continue;
        const dangerousShape = isDangerousShape(s);
        // Rammers at healthy HP intentionally collide with shapes they're targeting or minor shapes (never solid walls; Reinhard avoids dangerous shapes)
        if (!isSolidWall && !isGustav && !shouldAvoidContact && canSafelyRam(s)) continue;
        if (s.type === 'egg' && !this.isRetreatingToHeal) continue;

        const isHeavyShape = isSolidWall || dangerousShape;
        const baseMargin = isSolidWall
          ? 70
          : (isGustav ? (isHeavyShape ? 150 : 95) : (isHeavyShape ? 82 : 52));
        const safeMargin = this.isRetreatingToHeal ? (baseMargin + 30) : baseMargin;
        const effRadius = isSolidWall ? navRadius : shapeHullRadius;
        const safeDist = effRadius + (s.radius || 16) + safeMargin;
        const hardDist = effRadius + (s.radius || 16) + (isSolidWall ? 28 : (isGustav ? 65 : 16));

        const sdx = this.x - s.x;
        const sdy = this.y - s.y;
        if (Math.abs(sdx) > safeDist || Math.abs(sdy) > safeDist) continue;
        const sDist = Math.hypot(sdx, sdy);
        if (sDist < safeDist && sDist > 0.001) {
          const outX = sdx / sDist;
          const outY = sdy / sDist;
          const prox = (safeDist - sDist) / safeDist;
          const pushWeight = (isHeavyShape ? (isGustav ? 3.2 : 2.4) : 1.75) * (0.45 + prox * 1.15);
          rawMoveX += outX * pushWeight;
          rawMoveY += outY * pushWeight;
          hazardUrgency = Math.max(hazardUrgency, prox);

          // Tangential wall/hazard skirting around solid obstacles (and dangerous shapes for Reinhard)
          if (isSolidWall || (isGustav && dangerousShape)) {
            nearSolidWall = true;
            const inwardDot = -(rawMoveX * outX + rawMoveY * outY);
            const goalInward = -(goalUnitX * outX + goalUnitY * outY);
            if (inwardDot > 0 || goalInward > 0.15) {
              const suppressFactor = sDist < hardDist
                ? 1.0
                : Math.min(1.0, (safeDist - sDist) / Math.max(1, safeDist - hardDist));

              if (this._obstacleDetourTimer <= 0) {
                const tangLeftX = -outY;
                const tangLeftY = outX;
                const alignLeft = tangLeftX * goalUnitX + tangLeftY * goalUnitY;
                if (Math.abs(alignLeft) > 0.12) {
                  this._obstacleDetourSide = alignLeft >= 0 ? 1 : -1;
                } else if (!this._obstacleDetourSide) {
                  this._obstacleDetourSide = this.orbitDir || 1;
                }
                this._obstacleDetourTimer = 0.65;
              }

              const tangX = -outY * (this._obstacleDetourSide || 1);
              const tangY = outX * (this._obstacleDetourSide || 1);

              if (inwardDot > 0) {
                rawMoveX += outX * inwardDot * suppressFactor;
                rawMoveY += outY * inwardDot * suppressFactor;
              }
              const skirtDrive = Math.max(0.65, Math.max(inwardDot, goalInward) + 0.5);
              const skirtWeight = skirtDrive * suppressFactor * 1.15;
              rawMoveX += tangX * skirtWeight;
              rawMoveY += tangY * skirtWeight;
            }
          }
        }
      }
    }

    // Direct Enemy Hull Avoidance & Close-Threat Dash Tracking
    let enemyDodgeUrgency = 0;
    let enemyDodgeX = 0;
    let enemyDodgeY = 0;
    if (enemies && enemies.length > 0) {
      const enemySafePad = this.isRetreatingToHeal ? 145 : (hpRatio < 0.55 ? 125 : 100);
      const hullEnemySource = (enemies._spatialGrid && enemies._spatialGridLen === enemies.length)
        ? enemies._spatialGrid.query(this.x, this.y, this.radius + enemySafePad + 60, _allyEnemyQueryScratch, 40)
        : enemies;
      for (let i = 0; i < hullEnemySource.length; i++) {
        const e = hullEnemySource[i];
        if (!e || e.dead || e.isDying || e.destroyed || e.isBoss) continue;
        if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
        const ex = e.x + (e.vx || 0) * 0.2;
        const ey = e.y + (e.vy || 0) * 0.2;
        const edx = this.x - ex;
        const edy = this.y - ey;
        const sumRadius = this.radius + (e.radius || 22);
        const safeEnemyDist = sumRadius + enemySafePad;
        if (Math.abs(edx) > safeEnemyDist || Math.abs(edy) > safeEnemyDist) continue;
        const eDist = Math.hypot(edx, edy);
        if (eDist < safeEnemyDist && eDist > 0.001) {
          const awayX = edx / eDist;
          const awayY = edy / eDist;
          const prox = (safeEnemyDist - eDist) / safeEnemyDist;
          if (shouldAvoidContact) {
            const pushWeight = 2.2 * (0.4 + prox * 1.25);
            rawMoveX += awayX * pushWeight;
            rawMoveY += awayY * pushWeight;
            hazardUrgency = Math.max(hazardUrgency, prox);
          }

          const isThreatEnemy = !isSmasher && (
            shouldAvoidContact ||
            (e.dashTimer || 0) > 0 ||
            Boolean(e.config?.rammer || e.config?.dashAbility)
          );
          if (isThreatEnemy) {
            const dashRange = sumRadius + (this.isRetreatingToHeal ? 115 : (hpRatio < 0.55 ? 95 : 78));
            if (eDist < dashRange) {
              const closingSpeed = ((e.vx || 0) * awayX + (e.vy || 0) * awayY);
              const rushBoost = (e.dashTimer || 0) > 0 ? 0.35 : (closingSpeed > 45 ? 0.22 : 0);
              const baseProx = (dashRange - eDist) / dashRange;
              const threatLevel = Math.min(1.0, baseProx + rushBoost);
              enemyDodgeUrgency = Math.max(enemyDodgeUrgency, threatLevel);
              enemyDodgeX += awayX * (0.6 + threatLevel);
              enemyDodgeY += awayY * (0.6 + threatLevel);
            }
          }
        }
      }
    }

    // Boss Exclusion Zone (healthy Smashers charge straight in; retreating Smashers & other classes keep safe distance)
    if (activeBossList.length > 0) {
      for (let i = 0; i < activeBossList.length; i++) {
        const boss = activeBossList[i];
        if (isSmasher && !this.isRetreatingToHeal && canSafelyRam(boss)) continue;
        const bx = boss.x + (boss.vx || 0) * 0.22;
        const by = boss.y + (boss.vy || 0) * 0.22;
        const bdx = this.x - bx;
        const bdy = this.y - by;
        const safeBossDist = getBossDangerRadius(this, boss);
        const orbitBand = safeBossDist + 90;
        const bDist = Math.hypot(bdx, bdy) || 0.001;
        if (bDist < orbitBand) {
          const outX = bdx / bDist;
          const outY = bdy / bDist;
          const inwardDot = -(rawMoveX * outX + rawMoveY * outY);
          const tangX = -outY * this.orbitDir;
          const tangY = outX * this.orbitDir;
          if (inwardDot > 0) {
            const suppressFactor = bDist < safeBossDist ? 1.0 : Math.min(1.0, (orbitBand - bDist) / 90);
            rawMoveX += outX * inwardDot * suppressFactor;
            rawMoveY += outY * inwardDot * suppressFactor;
            // Convert suppressed inward intent into smooth tangential skirting around the boss
            rawMoveX += tangX * inwardDot * 0.55 * suppressFactor;
            rawMoveY += tangY * inwardDot * 0.55 * suppressFactor;
          }
          if (bDist < safeBossDist) {
            const prox = (safeBossDist - bDist) / safeBossDist;
            const pushWeight = 2.6 + prox * 3.8;
            rawMoveX += outX * pushWeight;
            rawMoveY += outY * pushWeight;
            hazardUrgency = Math.max(hazardUrgency, Math.min(1.0, 0.55 + prox * 0.75));
            const bossDashBoost = (boss.dashTimer || 0) > 0 ? 0.35 : 0;
            const bossThreat = Math.min(1.0, 0.38 + prox * 0.75 + bossDashBoost);
            enemyDodgeUrgency = Math.max(enemyDodgeUrgency, bossThreat);
            enemyDodgeX += (outX * 0.85 + tangX * 0.35) * (0.8 + bossThreat);
            enemyDodgeY += (outY * 0.85 + tangY * 0.35) * (0.8 + bossThreat);
          }
        }
      }
    }

    // Soft Squad Separation (hull-aware standoff for Reinhard so it keeps clear distance from the player)
    const sepMargin = 62;
    const selfSpaceR = isGustav ? Math.max(navSweepRadius, hullHalfLen + 40) : this.radius;
    const humanSepMargin = isGustav ? 175 : sepMargin;
    for (let hIdx = 0; hIdx < activeHumans.length; hIdx++) {
      const h = activeHumans[hIdx];
      if (!h || (h.isDowned && reviveTarget === h)) continue;
      const pdx = this.x - h.x;
      const pdy = this.y - h.y;
      const pDist = Math.hypot(pdx, pdy) || 0.001;
      const minP = selfSpaceR + (h.radius || 25) + humanSepMargin;
      if (pDist < minP) {
        const outX = pdx / pDist;
        const outY = pdy / pDist;
        const frac = (minP - pDist) / minP;
        if (isGustav) {
          const dotIn = rawMoveX * (-outX) + rawMoveY * (-outY);
          if (dotIn > 0) {
            const block = Math.min(1.0, (minP - pDist) / Math.max(1, humanSepMargin * 0.85));
            rawMoveX += outX * dotIn * block;
            rawMoveY += outY * dotIn * block;
          }
          const push = frac * 2.25;
          rawMoveX += outX * push;
          rawMoveY += outY * push;
        } else {
          const push = frac * 0.85;
          rawMoveX += outX * push;
          rawMoveY += outY * push;
        }
      }
    }
    for (let i = 0; i < allies.length; i++) {
      const other = allies[i];
      if (!other || other === this || other.dead || other.destroyed) continue;
      if (other.isDowned && reviveTarget === other) continue;
      const otherIsGustav = other.activeChassis === 'gustav';
      const otherSpaceR = otherIsGustav ? Math.max(other.radius * 2.35, 290) : other.radius;
      const allySepMargin = (isGustav || otherIsGustav) ? 140 : sepMargin;
      const adx = this.x - other.x;
      const ady = this.y - other.y;
      const aDist = Math.hypot(adx, ady) || 0.001;
      const minA = selfSpaceR + otherSpaceR + allySepMargin;
      if (aDist < minA) {
        const push = ((minA - aDist) / minA) * ((isGustav || otherIsGustav) ? 1.45 : 0.85);
        rawMoveX += (adx / aDist) * push;
        rawMoveY += (ady / aDist) * push;
      }
    }

    const rawMag = Math.hypot(rawMoveX, rawMoveY);
    if (rawMag > 1.0) {
      rawMoveX /= rawMag;
      rawMoveY /= rawMag;
    }

    // Smooth WASD-like human input inertia (snappier reaction when dodging bullets or avoiding collisions)
    const smoothRate = 5.4 + hazardUrgency * 7.2;
    const inputSmoothing = Math.min(1.0, dt * smoothRate);
    this.inputMoveX += (rawMoveX - this.inputMoveX) * inputSmoothing;
    this.inputMoveY += (rawMoveY - this.inputMoveY) * inputSmoothing;

    const smoothedMag = Math.hypot(this.inputMoveX, this.inputMoveY);
    if (ctx && ctx.terrainSeed !== undefined) {
      this.terrainSeed = ctx.terrainSeed;
    }
    const riverSpeedMult = getRiverSpeedMultiplier(this.x, this.y, this.terrainSeed);
    const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
    this.useHullTrackAngle = Boolean(realTankCfg);
    let allyRealTankDrive = null;
    if (realTankCfg) {
      const moveStatMult = 1 + (this.stats.moveSpeed || 0) * CONFIG.PLAYER.statIncrements.moveSpeedMult;
      const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : (this.angle || 0);
      const hullTurnSpeed = realTankCfg.hullTurnSpeed ?? 1.2;
      const corridorHalfW = hullHalfWidth + (isGustav ? 24 : 14);
      const frontOffset = isGustav ? (hullHalfLen * 0.95) : (hullHalfLen * 0.45);
      const lookAhead = navSweepRadius + (isGustav ? 340 : 240);
      const isFollowingPlayer = (this.currentTask === 'FOLLOW' || this.currentTask === 'ESCORT');
      const allowReverseDrive = !isFollowingPlayer && (
        nearSolidWall ||
        goalDist < Math.max(190, navSweepRadius * 0.95)
      );
      const escortBlockedSettle = (
        goalInsideSolid &&
        isFollowingPlayer &&
        goalDist < navSweepRadius + (isGustav ? 160 : 115)
      );
      const wantsToMove = !escortBlockedSettle && Math.min(1, rawMag) > 0.16 && goalDist > stopThreshold;

      // Progress-based stuck detector (catches tracked hulls oscillating or turning in place)
      if (wantsToMove && nearSolidWall && this._navEscapePhase === 0) {
        if (!Number.isFinite(this._stuckAnchorX) || !Number.isFinite(this._stuckAnchorY)) {
          this._stuckAnchorX = this.x;
          this._stuckAnchorY = this.y;
          this._stuckAnchorTimer = 0;
        }
        this._stuckAnchorTimer = (this._stuckAnchorTimer || 0) + dt;
        const checkWindow = Math.max(0.75, Math.min(1.2, 0.52 / Math.max(0.35, hullTurnSpeed)));
        if (this._stuckAnchorTimer >= checkWindow) {
          const netMoved = Math.hypot(this.x - this._stuckAnchorX, this.y - this._stuckAnchorY);
          this._stuckAnchorX = this.x;
          this._stuckAnchorY = this.y;
          this._stuckAnchorTimer = 0;
          if (netMoved < Math.max(40, this.radius * 0.36)) {
            if ((this._stuckConsecutiveCount || 0) > 0) {
              this._obstacleDetourSide = -(this._obstacleDetourSide || 1);
            }
            this._stuckConsecutiveCount = (this._stuckConsecutiveCount || 0) + 1;
            const fwdClear = computeTrackedCorridorClearance(this.x, this.y, hullAngle, lookAhead, corridorHalfW, frontOffset, solidObs);
            const revClear = computeTrackedCorridorClearance(this.x, this.y, normalizeTankAngle(hullAngle + Math.PI), lookAhead, corridorHalfW, frontOffset, solidObs);
            this._navEscapeDir = (revClear >= fwdClear * 0.85) ? -1 : 1;
            const escapeHeading = this._navEscapeDir < 0 ? normalizeTankAngle(hullAngle + Math.PI) : hullAngle;
            const clearLeft = computeTrackedCorridorClearance(this.x, this.y, normalizeTankAngle(escapeHeading + 0.38), lookAhead, corridorHalfW, frontOffset, solidObs);
            const clearRight = computeTrackedCorridorClearance(this.x, this.y, normalizeTankAngle(escapeHeading - 0.38), lookAhead, corridorHalfW, frontOffset, solidObs);
            if (Math.abs(clearLeft - clearRight) > 18) {
              this._navEscapeSteerBias = clearLeft > clearRight ? 1 : -1;
            } else {
              this._navEscapeSteerBias = this._obstacleDetourSide || 1;
            }
            // Also avoid turning straight into the nearest obstacle while backing out
            if (nearestSolidObj && Math.abs(clearLeft - clearRight) <= 18) {
              const sideDot = (nearestSolidObj.x - this.x) * (-Math.sin(hullAngle)) + (nearestSolidObj.y - this.y) * Math.cos(hullAngle);
              this._navEscapeSteerBias = sideDot >= 0 ? -1 : 1;
            }
            this._navEscapeStartX = this.x;
            this._navEscapeStartY = this.y;
            this._navEscapePhase = 1;
            this._navEscapePhaseTimer = Math.max(1.15, Math.min(2.35, 0.9 / Math.max(0.32, hullTurnSpeed)));
          } else if (netMoved >= Math.max(92, this.radius * 0.72)) {
            this._stuckConsecutiveCount = 0;
          }
        }
      } else if (!nearSolidWall || !wantsToMove) {
        this._stuckAnchorX = this.x;
        this._stuckAnchorY = this.y;
        this._stuckAnchorTimer = 0;
        if (!nearSolidWall) {
          this._stuckConsecutiveCount = 0;
        }
      }

      // 2-Phase Escape: (1) Back out / drive free -> (2) Neutral-pivot toward clearest corridor
      if (this._navEscapePhase === 1) {
        this._navEscapePhaseTimer -= dt;
        const movedFromStart = Math.hypot(this.x - (this._navEscapeStartX || this.x), this.y - (this._navEscapeStartY || this.y));
        const clearedTrap = nearestSolidDist > navSweepRadius + 55 && movedFromStart > hullHalfLen * 0.55;
        if (this._navEscapePhaseTimer <= 0 || clearedTrap) {
          const desiredAngle = Math.atan2(rawMoveY || goalUnitY, rawMoveX || goalUnitX);
          const pick = computeTrackedNavChoice(
            this.x,
            this.y,
            hullAngle,
            desiredAngle,
            lookAhead + 100,
            corridorHalfW,
            frontOffset,
            solidObs,
            hullTurnSpeed,
            null,
            0,
            this._obstacleDetourSide,
            false
          );
          this._navEscapeHeading = pick.angle;
          this._navEscapePhase = 2;
          this._navEscapePhaseTimer = Math.max(1.3, Math.min(3.1, 1.35 / Math.max(0.32, hullTurnSpeed)));
          this._navReverseMode = false;
        } else {
          allyRealTankDrive = stepRealTankDrive(this, dt, {
            realTankConfig: realTankCfg,
            baseDrag: CONFIG.PLAYER.drag,
            accel: this.accel * riverSpeedMult * waterDragMult,
            riverSpeedMult,
            moveSpeedStatMult: moveStatMult,
            isMobile: false,
            rawThrottle: this._navEscapeDir * 0.88,
            rawSteer: (this._navEscapeSteerBias || 1) * 0.42
          });
        }
      } else if (this._navEscapePhase === 2) {
        this._navEscapePhaseTimer -= dt;
        const targetHeading = this._navReverseMode
          ? normalizeTankAngle(this._navEscapeHeading + Math.PI)
          : this._navEscapeHeading;
        const diff = normalizeTankAngle(targetHeading - hullAngle);
        if (Math.abs(diff) <= 0.26 || this._navEscapePhaseTimer <= 0) {
          this._navEscapePhase = 0;
          this._navDetourAngle = this._navEscapeHeading;
          this._navDetourTimer = Math.max(1.8, Math.min(3.8, 1.25 / Math.max(0.32, hullTurnSpeed)));
          this._stuckAnchorX = this.x;
          this._stuckAnchorY = this.y;
          this._stuckAnchorTimer = 0;
        } else {
          allyRealTankDrive = stepRealTankDrive(this, dt, {
            realTankConfig: realTankCfg,
            baseDrag: CONFIG.PLAYER.drag,
            accel: this.accel * riverSpeedMult * waterDragMult,
            riverSpeedMult,
            moveSpeedStatMult: moveStatMult,
            isMobile: false,
            rawThrottle: 0,
            rawSteer: Math.max(-1, Math.min(1, diff / 0.3))
          });
        }
      }

      // For fixed-turret railway/casemate hulls, pivot hull toward active combat target when nearly stationary
      if (!allyRealTankDrive && realTankCfg.fixedTurretToHull && combatTarget && smoothedMag < 0.25 && !nearSolidWall && !wantsToMove) {
        const aimDx = (this.aimWorldX ?? combatTarget.x) - this.x;
        const aimDy = (this.aimWorldY ?? combatTarget.y) - this.y;
        const aimDist = Math.hypot(aimDx, aimDy);
        if (aimDist > 1) {
          const aimHeading = Math.atan2(aimDy, aimDx);
          const diff = normalizeTankAngle(aimHeading - hullAngle);
          const rawSteer = Math.max(-1, Math.min(1, diff / 0.28));
          allyRealTankDrive = stepRealTankDrive(this, dt, {
            realTankConfig: realTankCfg,
            baseDrag: CONFIG.PLAYER.drag,
            accel: this.accel * riverSpeedMult * waterDragMult,
            riverSpeedMult,
            moveSpeedStatMult: moveStatMult,
            isMobile: false,
            rawThrottle: 0,
            rawSteer
          });
        }
      }

      if (!allyRealTankDrive) {
        if (!wantsToMove) {
          this._navReverseMode = false;
          allyRealTankDrive = stepRealTankDrive(this, dt, {
            realTankConfig: realTankCfg,
            baseDrag: CONFIG.PLAYER.drag,
            accel: this.accel * riverSpeedMult * waterDragMult,
            riverSpeedMult,
            moveSpeedStatMult: moveStatMult,
            isMobile: false,
            rawThrottle: 0,
            rawSteer: 0
          });
        } else {
          const desiredAngle = Math.atan2(rawMoveY, rawMoveX);
          let navAngle = desiredAngle;
          let navWantsRev = false;
          if (solidObs.length > 0) {
            const pick = computeTrackedNavChoice(
              this.x,
              this.y,
              hullAngle,
              desiredAngle,
              lookAhead,
              corridorHalfW,
              frontOffset,
              solidObs,
              hullTurnSpeed,
              this._navDetourAngle,
              this._navDetourTimer,
              this._obstacleDetourSide,
              allowReverseDrive
            );
            navAngle = pick.angle;
            navWantsRev = pick.useReverse;
            if (pick.blocked) {
              const sideDiff = Math.sin(normalizeTankAngle(pick.angle - desiredAngle));
              if (Math.abs(sideDiff) > 0.14) {
                this._obstacleDetourSide = sideDiff >= 0 ? 1 : -1;
              }
              this._navDetourAngle = pick.angle;
              this._navDetourTimer = Math.max(
                this._navDetourTimer,
                Math.max(1.3, Math.min(3.2, 0.95 / Math.max(0.32, hullTurnSpeed)))
              );
            } else if (this._navDetourTimer <= 0) {
              this._navDetourAngle = null;
            }
          } else {
            this._navDetourAngle = null;
            this._navDetourTimer = 0;
          }

          // Tracked drive controller: prefer forward travel when following/escorting or in open ground
          const diffFwd = normalizeTankAngle(navAngle - hullAngle);
          const diffRev = normalizeTankAngle(navAngle - (hullAngle + Math.PI));
          const absFwd = Math.abs(diffFwd);
          const absRev = Math.abs(diffRev);
          if (!allowReverseDrive) {
            this._navReverseMode = false;
          } else if (this._navReverseMode) {
            if (!navWantsRev && absFwd < Math.PI * 0.62) {
              this._navReverseMode = false;
            }
          } else if (
            (nearSolidWall && absFwd > Math.PI * 0.84) ||
            (navWantsRev && absRev < Math.PI * 0.42)
          ) {
            this._navReverseMode = true;
          }

          const activeDiff = this._navReverseMode ? diffRev : diffFwd;
          const absDiff = Math.abs(activeDiff);
          const driveSign = this._navReverseMode ? -1 : 1;
          const rawSteer = Math.max(-1, Math.min(1, activeDiff / 0.36));
          const throttleScale = Math.min(1, Math.max(0.45, rawMag));
          let rawThrottle = 0;
          if (!allowReverseDrive && absDiff > Math.PI * 0.45) {
            // Pivot in place to face forward before driving instead of following in reverse
            rawThrottle = 0;
          } else if (absDiff > Math.PI * 0.42 && nearSolidWall) {
            // Neutral-steer pivot first when heavily misaligned near obstacles instead of ramming nose-first
            rawThrottle = 0;
          } else if (isGustav && !this._navReverseMode && nearestSolidDist < navSweepRadius + 140 && absDiff > 0.42) {
            // Give Reinhard room to finish turning its long hull clear of nearby hazards
            rawThrottle = 0;
          } else if (absDiff > Math.PI * 0.56) {
            rawThrottle = driveSign * 0.08 * throttleScale;
          } else {
            rawThrottle = driveSign * Math.max(0.22, Math.min(1, Math.cos(activeDiff))) * throttleScale;
          }

          allyRealTankDrive = stepRealTankDrive(this, dt, {
            realTankConfig: realTankCfg,
            baseDrag: CONFIG.PLAYER.drag,
            accel: this.accel * riverSpeedMult * waterDragMult,
            riverSpeedMult,
            moveSpeedStatMult: moveStatMult,
            isMobile: false,
            rawThrottle,
            rawSteer
          });
        }
      }
    } else {
      this.vx += this.inputMoveX * this.accel * riverSpeedMult * waterDragMult * dt;
      this.vy += this.inputMoveY * this.accel * riverSpeedMult * waterDragMult * dt;
      this.hullAngle = this.angle;
      this.hullAngVel = 0;
    }

    // ====================================================
    // 3. HUMAN-LIKE SMOOTH CURSOR AIMING & WEAPON CONTROL
    // ====================================================
    const currentTargetIdentity = combatTarget || (activeSearchTarget ? activeSearchTarget.enemy : null);
    if (currentTargetIdentity !== this.lastCombatTarget) {
      this.isBroadsideOrbiting = false;
      if (combatTarget) {
        this.aimReactionTimer = 0.11 + Math.random() * 0.09; // Human target-acquisition delay
      } else if (this.lastCombatTarget && (this.lastCombatTarget.dead || this.lastCombatTarget.destroyed)) {
        this.postKillFollowThrough = 0.18;
      }
      this.lastCombatTarget = currentTargetIdentity;
    }

    let shouldFire = false;
    let detonatePressed = false;
    let droneMode = 'IDLE';
    let droneTargetX = this.aimWorldX;
    let droneTargetY = this.aimWorldY;
    let droneAttackTarget = null;

    if (combatTarget) {
      const tVx = combatTarget.vx || 0;
      const tVy = combatTarget.vy || 0;
      const vAlpha = Math.min(1.0, dt / 0.18);
      this.smoothTargetVx += (tVx - this.smoothTargetVx) * vAlpha;
      this.smoothTargetVy += (tVy - this.smoothTargetVy) * vAlpha;

      const wsTurrets = this.weaponSys.turrets;
      let primaryTurret = this.weaponSys._primaryManualTurrets?.[0] || null;
      if (!primaryTurret) {
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            primaryTurret = wsTurrets[ti];
            break;
          }
        }
        if (!primaryTurret) primaryTurret = wsTurrets[0];
      }
      const isActivelyCircling = Boolean(
        broadsideProfile &&
        this.isBroadsideOrbiting &&
        !this.isRetreatingToHeal &&
        (this.currentTask === 'COMBAT' || this.currentTask === 'FARM')
      );
      const useBroadsideAim = Boolean(
        isActivelyCircling &&
        (!broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside')
      );
      const fallbackSpd = this.weaponSys.infectSquares
        ? (this.weaponSys.necromancerStats?.speed || 160)
        : 220;
      const chosenProjSpeed = useBroadsideAim
        ? (broadsideProfile.sideProjSpeed || ((primaryTurret && primaryTurret.shootsBullet && primaryTurret.shellSpeed) ? primaryTurret.shellSpeed : fallbackSpd))
        : ((broadsideProfile && broadsideProfile.frontProjSpeed) || ((primaryTurret && primaryTurret.shootsBullet && primaryTurret.shellSpeed) ? primaryTurret.shellSpeed : fallbackSpd));
      const projSpeed = Math.max(120, chosenProjSpeed);

      const intercept = solveBallisticIntercept(
        this.x,
        this.y,
        combatTarget.x,
        combatTarget.y,
        this.smoothTargetVx,
        this.smoothTargetVy,
        projSpeed,
        _interceptScratch
      );

      // Add subtle natural human tracking drift around the predicted point (zero drift when healing teammates)
      const dist = Math.hypot(combatTarget.x - this.x, combatTarget.y - this.y);
      const driftAmp = isHealer ? 0 : Math.min(20, 4 + dist * 0.022);
      const targetAimX = intercept.x + Math.sin(this.aimNoisePhase) * driftAmp;
      const targetAimY = intercept.y + Math.cos(this.aimNoisePhase * 0.77) * driftAmp;

      // Smoothly glide the virtual mouse cursor toward the target (slower right after switching targets)
      const cursorFollowRate = this.aimReactionTimer > 0 ? 3.5 : 7.8;
      const cAlpha = Math.min(1.0, dt * cursorFollowRate);
      this.aimWorldX += (targetAimX - this.aimWorldX) * cAlpha;
      this.aimWorldY += (targetAimY - this.aimWorldY) * cAlpha;

      let desiredAngle = Math.atan2(this.aimWorldY - this.y, this.aimWorldX - this.x);
      if (useBroadsideAim) {
        // Point the hull tangent to the orbit so the active side cannon (+90° when orbitDir=+1, -90° when -1) aims at the target
        desiredAngle -= (this.orbitDir || 1) * (Math.PI * 0.5);
      } else if (broadsideProfile && !broadsideProfile.hasFrontCannon && !reviveTarget) {
        // Drifter (no front cannon) flies nose-first while closing distance, and angles a broadside if stationary
        desiredAngle = smoothedMag > 0.22
          ? Math.atan2(this.inputMoveY, this.inputMoveX)
          : (desiredAngle - (this.orbitDir || 1) * (Math.PI * 0.5));
      } else if (isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25 && !reviveTarget) {
        desiredAngle = Math.atan2(this.inputMoveY, this.inputMoveX);
      }

      if (realTankCfg?.fixedTurretToHull && !(realTankCfg.gunTraverseLimitDeg > 0)) {
        this.angle = Number.isFinite(this.hullAngle) ? this.hullAngle : this.angle;
        const absDiff = Math.abs(Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle)));
        if (this.isFiringLatched) {
          this.isFiringLatched = absDiff < 0.35;
        } else {
          this.isFiringLatched = absDiff < 0.22 && this.aimReactionTimer <= 0.04;
        }
        let canFireManualTurret = false;
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            canFireManualTurret = true;
            break;
          }
        }
        shouldFire = canFireManualTurret && this.isFiringLatched;
      } else if (realTankCfg?.gunTraverseLimitDeg > 0) {
        this.angle = stepLimitedCasemateAim(this.angle, this.hullAngle, desiredAngle, dt, chassisConfig);
        const absDiff = Math.abs(Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle)));
        if (this.isFiringLatched) {
          this.isFiringLatched = absDiff < 0.35;
        } else {
          this.isFiringLatched = absDiff < 0.22 && this.aimReactionTimer <= 0.04;
        }
        let canFireManualTurret = false;
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            canFireManualTurret = true;
            break;
          }
        }
        shouldFire = canFireManualTurret && this.isFiringLatched;
      } else if (chassisConfig.alwaysAutoSpin) {
        this.angle += (chassisConfig.autoSpinSpeed || 0.55) * dt;
      } else {
        // Spring-damped turret rotation (smooth acceleration & deceleration, zero snap)
        const diff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
        const maxTurnSpeed = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
          ? Math.min(6.2, chassisConfig.turnSpeed)
          : 6.2;
        const desiredAngVel = Math.max(-maxTurnSpeed, Math.min(maxTurnSpeed, diff * 7.5));
        this.angularVel += (desiredAngVel - this.angularVel) * Math.min(1.0, dt * 11.0);
        this.angle += this.angularVel * dt;
        if (this.angle > Math.PI) this.angle -= Math.PI * 2;
        else if (this.angle < -Math.PI) this.angle += Math.PI * 2;

        // Hysteresis firing window so shots don't flicker on/off
        const absDiff = Math.abs(Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle)));
        if (this.isFiringLatched) {
          this.isFiringLatched = absDiff < 0.75;
        } else {
          this.isFiringLatched = absDiff < 0.42 && this.aimReactionTimer <= 0.04;
        }
        let canFireManualTurret = false;
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            canFireManualTurret = true;
            break;
          }
        }
        shouldFire = (canFireManualTurret && this.isFiringLatched) || (isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25);
      }

      // Suppress firing when a rock or tree blocks the shot line to the target or aim point
      const shotClearance = Math.max(4, Math.min(12, ((primaryTurret && primaryTurret.shellRadius) || 9) * 0.65));
      const directLineBlocked = Boolean(findSolidLineBlocker(this.x, this.y, combatTarget.x, combatTarget.y, shapes, shotClearance, combatTarget));
      const aimLineBlocked = Boolean(findSolidLineBlocker(this.x, this.y, this.aimWorldX, this.aimWorldY, shapes, shotClearance, combatTarget));
      const frontNoseBlocked = !useBroadsideAim && Boolean(findSolidLineBlocker(this.x, this.y, this.x + Math.cos(this.angle) * Math.min(160, dist), this.y + Math.sin(this.angle) * Math.min(160, dist), shapes, 5));
      if (directLineBlocked || aimLineBlocked || (shouldFire && frontNoseBlocked && dist > 160)) {
        const allowBoosterThrust = Boolean(isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25 && !frontNoseBlocked);
        shouldFire = allowBoosterThrust;
        this.isFiringLatched = false;
      }

      // Smasher Kinetic Surge Dash Trigger (uses surface-to-surface gap so large bosses are dashed reliably)
      if (this.weaponSys.hasDashAbility || (wsTurrets.length === 0 && (this.weaponSys.type === WEAPON_TYPE.COOLDOWN || this.weaponSys.type === WEAPON_TYPE.ENERGY))) {
        const targetDist = Math.hypot(combatTarget.x - this.x, combatTarget.y - this.y);
        const surfaceDist = Math.max(0, targetDist - (this.radius || 25) - (combatTarget.radius || 25));
        const minDashGap = combatTarget.isBoss ? 12 : 45;
        const maxDashGap = combatTarget.isBoss ? 420 : 340;
        const rushDist = reviveTarget ? Math.hypot(reviveTarget.x - this.x, reviveTarget.y - this.y) : 0;
        const dashDesired = reviveTarget
          ? Math.atan2(reviveTarget.y - this.y, reviveTarget.x - this.x)
          : desiredAngle;
        const dashAlign = chassisConfig.alwaysAutoSpin
          ? 0
          : Math.abs(Math.atan2(Math.sin(dashDesired - this.angle), Math.cos(dashDesired - this.angle)));
        if (((reviveTarget && rushDist > 160 && this.weaponSys.cooldownTimer <= 0) ||
            (canSafelyRam(combatTarget) && surfaceDist >= minDashGap && surfaceDist < maxDashGap && this.weaponSys.cooldownTimer <= 0)) &&
            dashAlign < 0.48) {
          shouldFire = true;
        }
      }

      // Drone Control Logic (track combatTarget directly with tight swarm-relative lead)
      if (isDrone) {
        if (hpRatio < 0.24) {
          droneMode = 'IDLE';
        } else if (reviveTarget && Math.hypot(reviveTarget.x - this.x, reviveTarget.y - this.y) < 220 && (!bestEnemy || bestEnemyDist > 300)) {
          droneMode = 'ATTRACT';
          droneTargetX = reviveTarget.x;
          droneTargetY = reviveTarget.y;
        } else {
          droneMode = 'ATTRACT';
          droneAttackTarget = combatTarget;
          const droneListT = this.weaponSys._droneTurrets || [];
          let droneTurret = droneListT[0] || null;
          for (let ti = 0; ti < droneListT.length; ti++) {
            if (!droneListT[ti].isAutoDrone) {
              droneTurret = droneListT[ti];
              break;
            }
          }
          const droneSpd = this.weaponSys.infectSquares
            ? (this.weaponSys.necromancerStats?.speed || 160)
            : ((droneTurret && droneTurret.shellSpeed) ? droneTurret.shellSpeed : 160);
          let swarmX = this.x;
          let swarmY = this.y;
          let manualCount = 0;
          let sumX = 0;
          let sumY = 0;
          const activeDrones = this.weaponSys.drones || [];
          for (let i = 0; i < activeDrones.length; i++) {
            const dr = activeDrones[i];
            if (!dr.dead && !dr.isAutoDrone) {
              sumX += dr.x;
              sumY += dr.y;
              manualCount++;
            }
          }
          if (manualCount > 0) {
            swarmX = sumX / manualCount;
            swarmY = sumY / manualCount;
          }
          const swarmDist = Math.hypot(combatTarget.x - swarmX, combatTarget.y - swarmY);
          const leadSec = Math.min(0.16, swarmDist / Math.max(120, droneSpd));
          let leadX = this.smoothTargetVx * leadSec;
          let leadY = this.smoothTargetVy * leadSec;
          const leadMag = Math.hypot(leadX, leadY);
          if (leadMag > 28) {
            leadX = (leadX / leadMag) * 28;
            leadY = (leadY / leadMag) * 28;
          }
          droneTargetX = combatTarget.x + leadX;
          droneTargetY = combatTarget.y + leadY;
        }
      }

      // Firework Rocket Smart Airburst Detonation
      if (this.weaponSys.hasRightClickDetonate) {
        for (let i = 0; i < this.weaponSys.projectiles.length; i++) {
          const p = this.weaponSys.projectiles[i];
          if (!p || p.dead || p.hasDetonated || !p.detonateConfig?.onRightClick) continue;
          for (let j = 0; j < enemies.length; j++) {
            const e = enemies[j];
            if (!e || e.dead || e.isDying || e.destroyed) continue;
            if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
            const ed = Math.hypot(e.x - p.x, e.y - p.y);
            if (ed <= (e.radius + 78)) {
              detonatePressed = true;
              break;
            }
          }
          if (detonatePressed) break;
        }
      }
    } else if (activeSearchTarget) {
      this.searchSweepPhase += dt * (isSniper ? 2.4 : 4.2);

      const wsTurrets = this.weaponSys.turrets;
      let primaryTurret = this.weaponSys._primaryManualTurrets?.[0] || null;
      if (!primaryTurret) {
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            primaryTurret = wsTurrets[ti];
            break;
          }
        }
        if (!primaryTurret) primaryTurret = wsTurrets[0];
      }
      const isActivelyCirclingSearch = Boolean(
        broadsideProfile &&
        this.isBroadsideOrbiting &&
        !this.isRetreatingToHeal &&
        (this.currentTask === 'COMBAT' || this.currentTask === 'FARM')
      );
      const useBroadsideSearchAim = Boolean(
        isActivelyCirclingSearch &&
        (!broadsideProfile.hasFrontCannon || this.broadsideMode === 'broadside')
      );
      const fallbackSpd = this.weaponSys.infectSquares
        ? (this.weaponSys.necromancerStats?.speed || 160)
        : 220;
      const chosenSearchProjSpeed = useBroadsideSearchAim
        ? (broadsideProfile.sideProjSpeed || ((primaryTurret && primaryTurret.shootsBullet && primaryTurret.shellSpeed) ? primaryTurret.shellSpeed : fallbackSpd))
        : ((broadsideProfile && broadsideProfile.frontProjSpeed) || ((primaryTurret && primaryTurret.shootsBullet && primaryTurret.shellSpeed) ? primaryTurret.shellSpeed : fallbackSpd));
      const projSpeed = Math.max(120, chosenSearchProjSpeed);

      const intercept = solveBallisticIntercept(
        this.x,
        this.y,
        activeSearchTarget.x,
        activeSearchTarget.y,
        activeSearchTarget.vx,
        activeSearchTarget.vy,
        projSpeed,
        _interceptScratch
      );

      // Widen sweeping spray over the predicted last-seen position as time since losing sight grows
      const dist = Math.hypot(intercept.x - this.x, intercept.y - this.y);
      const baseSweep = Math.min(185, 22 + activeSearchTarget.lostAge * 36 + dist * 0.06);
      const sweepAmp = isLongRange ? baseSweep * 0.72 : baseSweep;
      const targetAimX = intercept.x + Math.sin(this.searchSweepPhase) * sweepAmp;
      const targetAimY = intercept.y + Math.cos(this.searchSweepPhase * 0.63) * sweepAmp;

      const cAlpha = Math.min(1.0, dt * 7.8);
      this.aimWorldX += (targetAimX - this.aimWorldX) * cAlpha;
      this.aimWorldY += (targetAimY - this.aimWorldY) * cAlpha;

      let desiredAngle = Math.atan2(this.aimWorldY - this.y, this.aimWorldX - this.x);
      if (useBroadsideSearchAim) {
        desiredAngle -= (this.orbitDir || 1) * (Math.PI * 0.5);
      } else if (broadsideProfile && !broadsideProfile.hasFrontCannon && !reviveTarget) {
        desiredAngle = smoothedMag > 0.22
          ? Math.atan2(this.inputMoveY, this.inputMoveX)
          : (desiredAngle - (this.orbitDir || 1) * (Math.PI * 0.5));
      } else if (isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25 && !reviveTarget) {
        desiredAngle = Math.atan2(this.inputMoveY, this.inputMoveX);
      }

      if (realTankCfg?.fixedTurretToHull && !(realTankCfg.gunTraverseLimitDeg > 0)) {
        this.angle = Number.isFinite(this.hullAngle) ? this.hullAngle : this.angle;
      } else if (realTankCfg?.gunTraverseLimitDeg > 0) {
        this.angle = stepLimitedCasemateAim(this.angle, this.hullAngle, desiredAngle, dt, chassisConfig);
      } else if (chassisConfig.alwaysAutoSpin) {
        this.angle += (chassisConfig.autoSpinSpeed || 0.55) * dt;
      } else {
        const diff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
        const maxTurnSpeed = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
          ? Math.min(6.2, chassisConfig.turnSpeed)
          : 6.2;
        const desiredAngVel = Math.max(-maxTurnSpeed, Math.min(maxTurnSpeed, diff * 7.5));
        this.angularVel += (desiredAngVel - this.angularVel) * Math.min(1.0, dt * 11.0);
        this.angle += this.angularVel * dt;
        if (this.angle > Math.PI) this.angle -= Math.PI * 2;
        else if (this.angle < -Math.PI) this.angle += Math.PI * 2;

        const absDiff = Math.abs(Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle)));
        if (this.isFiringLatched) {
          this.isFiringLatched = absDiff < 0.85;
        } else {
          this.isFiringLatched = absDiff < 0.52;
        }
        let canSprayWeapon = false;
        for (let ti = 0; ti < wsTurrets.length; ti++) {
          if (wsTurrets[ti].shootsBullet && !wsTurrets[ti].isAutoTurret) {
            canSprayWeapon = true;
            break;
          }
        }
        shouldFire = (canSprayWeapon && this.isFiringLatched)
          || (isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25);
      }

      const searchClearance = Math.max(4, Math.min(12, ((primaryTurret && primaryTurret.shellRadius) || 9) * 0.65));
      if (shouldFire && (
        findSolidLineBlocker(this.x, this.y, activeSearchTarget.x, activeSearchTarget.y, shapes, searchClearance) ||
        findSolidLineBlocker(this.x, this.y, this.aimWorldX, this.aimWorldY, shapes, searchClearance)
      )) {
        const frontBlockedSearch = !useBroadsideSearchAim && Boolean(findSolidLineBlocker(this.x, this.y, this.x + Math.cos(this.angle) * Math.min(160, dist), this.y + Math.sin(this.angle) * Math.min(160, dist), shapes, 5));
        shouldFire = Boolean(isRammer && this.activeChassis === 'booster' && smoothedMag > 0.25 && !frontBlockedSearch);
        this.isFiringLatched = false;
      }

      if (this.weaponSys.hasDashAbility || (wsTurrets.length === 0 && (this.weaponSys.type === WEAPON_TYPE.COOLDOWN || this.weaponSys.type === WEAPON_TYPE.ENERGY))) {
        const targetDist = Math.hypot(activeSearchTarget.x - this.x, activeSearchTarget.y - this.y);
        const surfaceDist = Math.max(0, targetDist - (this.radius || 25) - (activeSearchTarget.radius || 25));
        const minDashGap = activeSearchTarget.enemy?.isBoss ? 12 : 45;
        const maxDashGap = activeSearchTarget.enemy?.isBoss ? 400 : 320;
        const dashAlign = chassisConfig.alwaysAutoSpin
          ? 0
          : Math.abs(Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle)));
        if (!this.isRetreatingToHeal && canSafelyRam(activeSearchTarget.enemy) && activeSearchTarget.lostAge < 2.2 &&
            surfaceDist >= minDashGap && surfaceDist < maxDashGap && this.weaponSys.cooldownTimer <= 0 && dashAlign < 0.48) {
          shouldFire = true;
        }
      }

      if (isDrone) {
        if (hpRatio < 0.24) {
          droneMode = 'IDLE';
        } else {
          droneMode = 'ATTRACT';
          droneAttackTarget = null;
          droneTargetX = targetAimX;
          droneTargetY = targetAimY;
        }
      }

      if (this.weaponSys.hasRightClickDetonate) {
        for (let i = 0; i < this.weaponSys.projectiles.length; i++) {
          const p = this.weaponSys.projectiles[i];
          if (!p || p.dead || p.hasDetonated || !p.detonateConfig?.onRightClick) continue;
          if (Math.hypot(activeSearchTarget.x - p.x, activeSearchTarget.y - p.y) <= 75) {
            detonatePressed = true;
            break;
          }
        }
      }
    } else {
      this.isFiringLatched = false;
      shouldFire = this.postKillFollowThrough > 0;
      if (chassisConfig.alwaysAutoSpin) {
        this.angle += (chassisConfig.autoSpinSpeed || 0.55) * dt;
      } else if (smoothedMag > 0.18) {
        // Look gently along travel path with smooth cursor drift
        const travelAngle = Math.atan2(this.inputMoveY, this.inputMoveX);
        const lookX = this.x + Math.cos(travelAngle) * 180 + Math.sin(this.aimNoisePhase * 0.5) * 28;
        const lookY = this.y + Math.sin(travelAngle) * 180 + Math.cos(this.aimNoisePhase * 0.5) * 28;
        this.aimWorldX += (lookX - this.aimWorldX) * Math.min(1, dt * 4.5);
        this.aimWorldY += (lookY - this.aimWorldY) * Math.min(1, dt * 4.5);
        const desiredAngle = Math.atan2(this.aimWorldY - this.y, this.aimWorldX - this.x);
        const diff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
        const desiredAngVel = Math.max(-4.5, Math.min(4.5, diff * 5.0));
        this.angularVel += (desiredAngVel - this.angularVel) * Math.min(1.0, dt * 8.0);
        this.angle += this.angularVel * dt;
      } else {
        // Gently sweep barrel like an idle player looking around
        this.angularVel += (Math.sin(this.aimNoisePhase * 0.6) * 0.5 - this.angularVel) * Math.min(1, dt * 4.0);
        this.angle += this.angularVel * dt;
        const idleLookX = this.x + Math.cos(this.angle) * 180;
        const idleLookY = this.y + Math.sin(this.angle) * 180;
        this.aimWorldX += (idleLookX - this.aimWorldX) * Math.min(1, dt * 4.5);
        this.aimWorldY += (idleLookY - this.aimWorldY) * Math.min(1, dt * 4.5);
      }
      if (this.angle > Math.PI) this.angle -= Math.PI * 2;
      else if (this.angle < -Math.PI) this.angle += Math.PI * 2;

      if (isDrone) {
        droneMode = 'IDLE';
      }
    }

    const energyTurrets = this.weaponSys._energyTurrets || [];
    let hasPrimaryEnergy = false;
    let primaryNeedsRecharge = false;
    let primaryAllFull = true;
    let hasSecondaryEnergy = false;
    let secondaryNeedsRecharge = false;
    let secondaryAllFull = true;

    for (let i = 0; i < energyTurrets.length; i++) {
      const t = energyTurrets[i];
      if (!t.shootsBullet || t.isAutoTurret) continue;
      const st = this.weaponSys.turretStates[t.index];
      if (!st) continue;
      const cost = t.costPerShot ?? 10;
      const maxE = t.maxEnergy ?? 100;
      if (t.fireTrigger === 'secondary') {
        hasSecondaryEnergy = true;
        if (st.energy <= 0 || st.energy < cost) secondaryNeedsRecharge = true;
        if (st.energy < maxE - 0.01) secondaryAllFull = false;
      } else {
        hasPrimaryEnergy = true;
        if (st.energy <= 0 || st.energy < cost) primaryNeedsRecharge = true;
        if (st.energy < maxE - 0.01) primaryAllFull = false;
      }
    }

    if (hasPrimaryEnergy) {
      if (primaryNeedsRecharge) this.isRechargingEnergy = true;
      else if (primaryAllFull) this.isRechargingEnergy = false;
    } else {
      this.isRechargingEnergy = false;
    }

    if (hasSecondaryEnergy) {
      if (secondaryNeedsRecharge) this.isRechargingSecondaryEnergy = true;
      else if (secondaryAllFull) this.isRechargingSecondaryEnergy = false;
    } else {
      this.isRechargingSecondaryEnergy = false;
    }

    const primaryShouldFire = this.isRechargingEnergy ? false : shouldFire;
    const secondaryShouldFire = this.isRechargingSecondaryEnergy ? false : shouldFire;
    if (this.isRechargingEnergy) {
      this.isFiringLatched = false;
    }

    let weaponFireInput = primaryShouldFire;
    if (this.weaponSys.hasSecondaryFire) {
      this._weaponFireInputScratch.primary = primaryShouldFire;
      this._weaponFireInputScratch.secondary = secondaryShouldFire;
      weaponFireInput = this._weaponFireInputScratch;
    }

    const dashCharges = this.weaponSys.universalDashCharges ?? 0;
    const isUrgentBulletThreat = Boolean(
      bestEvade && (
        dashCharges >= 2
          ? (bestEvade.timeToImpact <= 0.48 && (bestEvade.willHitSoon || bestEvade.threatCount >= 2 || bestEvade.urgency >= 0.70))
          : ((bestEvade.timeToImpact <= 0.30 && bestEvade.willHitSoon) || bestEvade.urgency >= 0.86 || (hpRatio < 0.50 && bestEvade.timeToImpact <= 0.40 && bestEvade.willHitSoon))
      )
    );
    const isUrgentEnemyThreat = Boolean(
      (dashCharges >= 2 ? enemyDodgeUrgency >= 0.42 : enemyDodgeUrgency >= 0.65) ||
      (this.isRetreatingToHeal && bestEnemy && bestEnemyDist < 235)
    );
    const allyWantsUniversalDash = Boolean(
      !isSmasher &&
      dashCharges > 0 &&
      (this.dashTimer || 0) <= 0 &&
      (isUrgentBulletThreat || isUrgentEnemyThreat)
    );
    const smasherWantsEscapeDash = Boolean(
      isSmasher &&
      this.isRetreatingToHeal &&
      (this.weaponSys.cooldownTimer || 0) <= 0 &&
      (this.dashTimer || 0) <= 0 &&
      (
        (bestEvade && bestEvade.timeToImpact <= 0.42 && bestEvade.willHitSoon) ||
        (bestEnemy && bestEnemyDist < 240)
      )
    );

    let dashDirX = rawMoveX;
    let dashDirY = rawMoveY;
    if (allyWantsUniversalDash || smasherWantsEscapeDash) {
      let ddx = 0;
      let ddy = 0;
      if (isUrgentBulletThreat && bestEvade) {
        ddx += bestEvade.x * 1.45;
        ddy += bestEvade.y * 1.45;
      }
      if (enemyDodgeUrgency > 0.05 && (enemyDodgeX !== 0 || enemyDodgeY !== 0)) {
        const eLen = Math.hypot(enemyDodgeX, enemyDodgeY) || 1;
        const eW = isUrgentEnemyThreat ? 1.55 : 0.85;
        ddx += (enemyDodgeX / eLen) * eW;
        ddy += (enemyDodgeY / eLen) * eW;
      }
      if (Math.hypot(ddx, ddy) < 0.15) {
        ddx = rawMoveX || this.inputMoveX || 0;
        ddy = rawMoveY || this.inputMoveY || 0;
      } else {
        ddx += rawMoveX * 0.45;
        ddy += rawMoveY * 0.45;
      }
      const dLen = Math.hypot(ddx, ddy);
      if (dLen > 0.05) {
        dashDirX = ddx / dLen;
        dashDirY = ddy / dLen;
      }
    }

    const droneCtrl = this._droneCtrlScratch;
    droneCtrl.mode = droneMode;
    droneCtrl.targetX = droneTargetX;
    droneCtrl.targetY = droneTargetY;
    droneCtrl.attackTarget = droneAttackTarget;
    droneCtrl.spinReverse = false;
    droneCtrl.autoCycleCharge = true;
    droneCtrl.detonatePressed = detonatePressed;
    droneCtrl.dashPressed = allyWantsUniversalDash || smasherWantsEscapeDash;
    droneCtrl.moveDirX = this.inputMoveX || 0;
    droneCtrl.moveDirY = this.inputMoveY || 0;
    droneCtrl.dashDirX = dashDirX;
    droneCtrl.dashDirY = dashDirY;
    if (chassisConfig.satelliteConfig) {
      const satCfg = chassisConfig.satelliteConfig;
      const minSatR = satCfg.minOrbitRadius ?? 58;
      const maxSatR = satCfg.maxOrbitRadius ?? 390;
      const defSatR = satCfg.defaultOrbitRadius ?? 135;
      const sizeScale = Math.max(0.5, (this.radius || CONFIG.PLAYER.radius) / CONFIG.PLAYER.radius);
      if (this.isRetreatingToHeal) {
        droneCtrl.satelliteTargetRadius = minSatR;
      } else if (droneAttackTarget && !droneAttackTarget.dead && !droneAttackTarget.destroyed) {
        const distToTarget = Math.hypot(droneAttackTarget.x - this.x, droneAttackTarget.y - this.y) / sizeScale;
        droneCtrl.satelliteTargetRadius = Math.max(minSatR, Math.min(maxSatR, distToTarget));
      } else {
        droneCtrl.satelliteTargetRadius = defSatR;
      }
      droneCtrl.satelliteExpand = false;
      droneCtrl.satelliteContract = false;
    } else {
      droneCtrl.satelliteTargetRadius = undefined;
      droneCtrl.satelliteExpand = false;
      droneCtrl.satelliteContract = false;
    }

    if (smasherWantsEscapeDash) {
      if (typeof weaponFireInput === 'object' && weaponFireInput !== null) {
        weaponFireInput.primary = false;
        weaponFireInput.secondary = false;
      } else {
        weaponFireInput = false;
      }
    }

    if (droneCtrl && chassisConfig.isHealing) {
      const friendlies = this._healCandidatesScratch;
      droneCtrl.friendlyUnits = (friendlies && friendlies.length > 0) ? friendlies : allies;
    }
    const recoilImpulse = this.weaponSys.update(
      dt,
      this,
      weaponFireInput,
      droneCtrl,
      enemies,
      shapes
    );
    this.rotarySpin = this.weaponSys.rotarySpin || 0;
    this.rotaryPhase = this.weaponSys.rotaryPhase || 0;

    this.vx += recoilImpulse.x;
    this.vy += recoilImpulse.y;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (realTankCfg) {
      applyRealTankDrag(this, dt, {
        realTankConfig: realTankCfg,
        waterDragMult,
        throttle: allyRealTankDrive ? allyRealTankDrive.throttle : 0
      });
    } else {
      const effDrag = CONFIG.PLAYER.drag * (chassisConfig?.dragMultiplier || 1.0) * waterDragMult;
      this.vx -= this.vx * effDrag * dt;
      this.vy -= this.vy * effDrag * dt;
    }

    // Stealth handling for Stalker / Manager / Landmine allies
    if (chassisConfig.stealth) {
      const sCfg = chassisConfig.stealth;
      const minAlpha = sCfg.minAlpha !== undefined ? sCfg.minAlpha : 0.06;
      const fadeInTime = Math.max(0.2, sCfg.fadeInTime || 2.0);
      const fadeOutTime = Math.max(0.1, sCfg.fadeOutTime || 0.4);
      const hasMoveInput = Math.hypot(this.inputMoveX || 0, this.inputMoveY || 0) > 0.05;
      const isMoving = Boolean(sCfg.requireStationary) && (hasMoveInput || Math.hypot(this.vx, this.vy) > 35);

      if (isMoving) {
        this.sonarTimer = 0;
        this.cloakAlpha = Math.min(1.0, (this.cloakAlpha ?? 1.0) + ((1.0 - minAlpha) / fadeOutTime) * dt);
      } else if (this.weaponSys.firedThisFrame) {
        this.sonarTimer = 0;
        const bump = sCfg.shotRevealBump !== undefined ? sCfg.shotRevealBump : 0.55;
        this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 1.0, 0.35) + bump);
      } else if (this.weaponSys.summonedDroneThisFrame && sCfg.revealOnDroneSummon) {
        const revealAlpha = sCfg.summonRevealAlpha !== undefined ? sCfg.summonRevealAlpha : 0.85;
        this.cloakAlpha = Math.max(this.cloakAlpha ?? minAlpha, revealAlpha);
        this.sonarTimer = Math.max(0.15, sCfg.summonFadeTime || 0.45);
      } else if (this.sonarTimer > 0) {
        this.sonarTimer = Math.max(0, this.sonarTimer - dt);
        const summonFadeTime = Math.max(0.15, sCfg.summonFadeTime || 0.45);
        this.cloakAlpha = Math.max(minAlpha, (this.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / summonFadeTime) * dt);
      } else {
        this.cloakAlpha = Math.max(minAlpha, (this.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / fadeInTime) * dt);
      }
    } else {
      this.cloakAlpha = 1.0;
      this.sonarTimer = 0;
    }

    // Keep weapon modifiers aligned with current growth radius & crew
    syncUnitChassisAndStats({
      unit: this,
      weaponSys: this.weaponSys,
      chassisKey: this.activeChassis,
      level: this.level,
      stats: this.stats,
      crewLevels,
      godMode: Boolean(allyGodMode || this.godMode)
    });
  }

  draw(canvasMgr, showOverlays = true) {
    if (this.destroyed) return;
    let ctx = canvasMgr.ctx;

    this.weaponSys.draw(ctx, null, 'under');

    const chassis = CONFIG.CHASSIS[this.activeChassis] || CONFIG.CHASSIS.basic;
    const deathProgress = this.isDying
      ? Math.min(1.0, this.deathTimer / Math.max(0.01, this.deathDuration || 0.36))
      : 0;
    const expandProgress = this.isDying ? (1.0 - Math.pow(1.0 - deathProgress, 2.4)) : 0;
    const deathScale = this.isDying ? (1.0 + expandProgress * 0.9) : 1.0;
    const { x, y, angle } = this;
    const radius = this.radius * deathScale;
    const sizeScale = radius / (CONFIG.PLAYER.baseRadius || 25);

    const deathAlpha = this.isDying ? Math.max(0, Math.pow(1.0 - deathProgress, 2.1)) : 1.0;
    const downedDim = this.isDowned ? 0.62 : 1.0;
    const cloakAlpha = this.isDowned ? 1.0 : (this.cloakAlpha !== undefined ? this.cloakAlpha : 1.0);
    const unitAlpha = Math.max(0, Math.min(1.0, deathAlpha * cloakAlpha * downedDim));
    if (this.isDying && deathAlpha <= 0.002) {
      this.weaponSys.draw(ctx, null, 'over');
      return;
    }

    const flashRatio = (!this.isDying && !this.isDowned && this.flashTimer > 0)
      ? Math.min(1, this.flashTimer / 0.09)
      : 0;
    const bodyFlashTint = flashRatio * 0.22;
    const detailFlashTint = flashRatio * 0.14;

    if (unitAlpha > 0.002) {
      const turrets = chassis.turrets || [];
      const armorLayers = getOuterArmorLayers(chassis);
      const customModel = getCustomChassisModel(chassis);
      let maxReach = getCustomChassisMaxExtent(chassis, radius);
      for (let i = 0; i < armorLayers.length; i++) {
        maxReach = Math.max(maxReach, radius * (armorLayers[i].radiusMultiplier || 1.5));
      }
      if (chassis.orbitShield) {
        const s = chassis.orbitShield;
        maxReach = Math.max(maxReach, radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
      }
      if (Array.isArray(chassis.extraOrbitShields)) {
        for (let i = 0; i < chassis.extraOrbitShields.length; i++) {
          const s = chassis.extraOrbitShields[i];
          if (!s) continue;
          maxReach = Math.max(maxReach, radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
        }
      }
      if (Array.isArray(chassis.customParts)) {
        for (let i = 0; i < chassis.customParts.length; i++) {
          const p = chassis.customParts[i];
          if (!p) continue;
          const partReach = (Math.hypot(p.offsetX || 0, p.offsetY || 0) + (p.radius || 15)) * sizeScale;
          if (partReach > maxReach) maxReach = partReach;
        }
      }
      for (let i = 0; i < turrets.length; i++) {
        const t = turrets[i];
        const autoMountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
        const reach = ((Math.abs(t.xOffset || 0) + Math.max((t.barrelXOffset || 0) + (t.length || 48), autoMountR) + Math.abs(t.yOffset || 0) + Math.abs(t.barrelYOffset || 0) + Math.max(t.width || 20, t.frontWidth || t.width || 20, autoMountR * 2) * 0.5) * sizeScale);
        if (reach > maxReach) maxReach = reach;
      }

      const useOffscreen = unitAlpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
      if (useOffscreen) {
        canvasMgr.beginOffscreenLayer(x, y, Math.max(96, Math.ceil(maxReach + 18)), 2);
        ctx = canvasMgr.ctx;
      } else {
        ctx.save();
        ctx.globalAlpha = unitAlpha;
      }

      const isBlankOtherworld = customModel === 'otherworld_blank';
      const isHistoricalModel = Boolean((customModel && !isBlankOtherworld) || (!customModel && chassis.realTankPhysics));
      const effFillColor = chassis.customBodyColor || this.fillColor;
      const effStrokeColor = chassis.customBodyColor
        ? (chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor))
        : this.strokeColor;
      const allOrbitShields = chassis.orbitShield || chassis.extraOrbitShields?.length
        ? [
            ...(chassis.orbitShield ? [chassis.orbitShield] : []),
            ...(Array.isArray(chassis.extraOrbitShields) ? chassis.extraOrbitShields : [])
          ]
        : null;
      const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
      const customPartStates = this.customPartStates || null;

      const drawCustomPartWorld = (cp) => {
        const pState = customPartStates ? customPartStates[cp.id] : null;
        if (pState && pState.broken) return;
        const pose = getCustomPartWorldPose(this, cp, this.outerArmorTime || 0);
        const drawR = pose.radius;
        const shadedBody = cp.sameColorAsBody ? applyBodyShade(effFillColor, effStrokeColor, cp.bodyShade) : null;
        const rawFill = cp.sameColorAsBody ? shadedBody.fill : (cp.color || '#555555');
        const rawStroke = cp.sameColorAsBody ? shadedBody.stroke : (cp.stroke || computeStrokeColor(rawFill));
        const pFill = detailFlashTint > 0.005 && typeof rawFill === 'string' ? tintHexColor(rawFill, detailFlashTint) : rawFill;
        const pStroke = detailFlashTint > 0.005 && typeof rawStroke === 'string' ? tintHexColor(rawStroke, detailFlashTint * 0.85) : rawStroke;

        const hasVerts = Array.isArray(cp.vertices) && cp.vertices.length >= 3;
        const hasDetails = Array.isArray(cp.detailLines) && cp.detailLines.length > 0;
        const isBodyStrokePart = Boolean(!cp.sameColorAsBody && cp.useBodyStroke);
        const isSharedGrad = Boolean(
          (cp.sameColorAsBody && pFill && typeof pFill === 'object' && pFill.isGradient)
          || (isBodyStrokePart && ((effFillColor && typeof effFillColor === 'object' && effFillColor.isGradient) || (effStrokeColor && typeof effStrokeColor === 'object' && effStrokeColor.isGradient)))
        );
        const partScale = radius / ((CONFIG.PLAYER.radius || CONFIG.PLAYER.baseRadius || 25) * (chassis.radiusMultiplier || 1));
        const hasExplicitSW = cp.strokeWidth !== undefined && cp.strokeWidth !== null && Number.isFinite(Number(cp.strokeWidth)) && Number(cp.strokeWidth) >= 0;
        const partStrokeW = hasExplicitSW
          ? (Number(cp.strokeWidth) > 0 ? Math.max(0.5, Number(cp.strokeWidth) * partScale) : 0)
          : CONFIG.PLAYER.strokeWidth;

        if (hasVerts || hasDetails || shadedBody?.overlayTint || isSharedGrad || hasExplicitSW || isBodyStrokePart) {
          ctx.save();
          ctx.translate(pose.x, pose.y);
          ctx.rotate(pose.angle);
          let maxD = drawR;
          if (hasVerts) {
            maxD = 0.8;
            for (let vi = 0; vi < cp.vertices.length; vi++) {
              const d = Math.hypot((Number(cp.vertices[vi][0]) || 0) * partScale, (Number(cp.vertices[vi][1]) || 0) * partScale);
              if (d > maxD) maxD = d;
            }
          }
          const tracePartPath = () => {
            ctx.beginPath();
            if (hasVerts) {
              for (let vi = 0; vi < cp.vertices.length; vi++) {
                const vx = (Number(cp.vertices[vi][0]) || 0) * partScale;
                const vy = (Number(cp.vertices[vi][1]) || 0) * partScale;
                if (vi === 0) ctx.moveTo(vx, vy);
                else ctx.lineTo(vx, vy);
              }
              ctx.closePath();
            } else {
              const sides = cp.sides || 0;
              if (sides === 0) {
                ctx.arc(0, 0, drawR, 0, Math.PI * 2);
              } else {
                const cpStarRatio = (sides === 3) ? 0.28 : ((sides === 4) ? 0.36 : 0.45);
                const innerR = cp.isStar ? drawR * cpStarRatio : 0;
                const step = (Math.PI * 2) / sides;
                for (let si = 0; si < sides; si++) {
                  const a = si * step;
                  const px = Math.cos(a) * drawR;
                  const py = Math.sin(a) * drawR;
                  if (si === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                  if (innerR > 0) {
                    const am = a + step * 0.5;
                    ctx.lineTo(Math.cos(am) * innerR, Math.sin(am) * innerR);
                  }
                }
                ctx.closePath();
              }
            }
          };
          tracePartPath();
          let gcx = 0;
          let gcy = 0;
          let gSpan = maxD;
          if (isSharedGrad) {
            const dx = x - pose.x;
            const dy = y - pose.y;
            const cInv = Math.cos(-pose.angle);
            const sInv = Math.sin(-pose.angle);
            gcx = dx * cInv - dy * sInv;
            gcy = dx * sInv + dy * cInv;
            gSpan = radius * 1.2;
          }
          if (cp.partType === 'aura') {
            ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24)));
            ctx.fillStyle = applyCanvasFill(ctx, pFill, gcx, gcy, gSpan);
            ctx.fill();
            if (partStrokeW > 0) {
              ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, gcx, gcy, gSpan);
              ctx.lineWidth = partStrokeW * 0.75;
              ctx.lineJoin = 'round';
              ctx.stroke();
            }
            ctx.restore();
            return;
          }
          const bodyStrokeResolved = (isBodyStrokePart || hasDetails)
            ? applyCanvasStroke(ctx, effFillColor, effStrokeColor, gcx, gcy, isSharedGrad ? gSpan : radius * 1.2)
            : null;
          const resolvedFillStyle = isBodyStrokePart
            ? (detailFlashTint > 0.005 && typeof effStrokeColor === 'string' ? tintHexColor(effStrokeColor, detailFlashTint * 0.85) : bodyStrokeResolved)
            : applyCanvasFill(ctx, pFill, gcx, gcy, gSpan);
          ctx.fillStyle = resolvedFillStyle;
          ctx.fill();
          if (shadedBody?.overlayTint) {
            ctx.fillStyle = shadedBody.overlayTint;
            ctx.fill();
          }
          if (hasDetails) {
            ctx.save();
            ctx.clip();
            ctx.lineCap = 'round';
            for (let di = 0; di < cp.detailLines.length; di++) {
              const dl = cp.detailLines[di];
              if (!dl || dl.length < 5) continue;
              ctx.strokeStyle = dl[4] === '__BODY_STROKE__' ? bodyStrokeResolved : dl[4];
              ctx.lineWidth = Math.max(0.5, (Number(dl[5]) || 1) * partScale);
              ctx.beginPath();
              ctx.moveTo((Number(dl[0]) || 0) * partScale, (Number(dl[1]) || 0) * partScale);
              ctx.lineTo((Number(dl[2]) || 0) * partScale, (Number(dl[3]) || 0) * partScale);
              ctx.stroke();
            }
            ctx.restore();
            tracePartPath();
          }
          if (partStrokeW > 0) {
            ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, gcx, gcy, gSpan);
            ctx.lineWidth = partStrokeW;
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
          ctx.restore();
          return;
        }

        const cpStarRatio = (cp.sides === 3) ? 0.28 : ((cp.sides === 4) ? 0.36 : 0.45);
        if (cp.partType === 'aura') {
          ctx.save();
          ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24)));
          canvasMgr.drawPolygon(
            pose.x,
            pose.y,
            drawR,
            cp.sides || 0,
            pose.angle,
            pFill,
            pStroke,
            partStrokeW * 0.75,
            cp.isStar ? drawR * cpStarRatio : 0,
            cp.isStar ? 'concaveStar' : null
          );
          ctx.restore();
          return;
        }
        canvasMgr.drawPolygon(
          pose.x,
          pose.y,
          drawR,
          cp.sides || 0,
          pose.angle,
          pFill,
          pStroke,
          partStrokeW,
          cp.isStar ? drawR * cpStarRatio : 0,
          cp.isStar ? 'concaveStar' : null
        );
      };

      const drawSingleTurret = (turret, index, rotaryYOffset = null, rotaryDepth = undefined) => {
        const tState = this.weaponSys.turretStates[index];
        const recoil = tState ? tState.recoilOffset : 0;
        const baseAimAngle = (turret.mountOnHull && Number.isFinite(this.hullAngle)) ? this.hullAngle : angle;

        const rawFill = turret.sameColorAsBody ? effFillColor : (turret.fillColor || '#999999');
        const rawStroke = turret.sameColorAsBody ? effStrokeColor : (turret.strokeColor || '#727272');
        const shaded = (rotaryDepth !== undefined)
          ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
          : { fill: rawFill, stroke: rawStroke };
        const baseFill = shaded.fill;
        const baseStroke = shaded.stroke;
        const barrelFill = detailFlashTint > 0.005 && typeof baseFill === 'string' ? tintHexColor(baseFill, detailFlashTint) : baseFill;
        const barrelStroke = detailFlashTint > 0.005 && typeof baseStroke === 'string' ? tintHexColor(baseStroke, detailFlashTint * 0.85) : baseStroke;
        const barrelStrokeW = turret.strokeWidth ?? 3.5;

        if (turret.isAutoTurret) {
          const mountAngle = baseAimAngle + turret.angleOffset;
          const xOff = (turret.xOffset || 0) * sizeScale;
          const yOff = (turret.yOffset || 0) * sizeScale;
          const mx = x + Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
          const my = y + Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
          const aimAngle = (tState && tState.worldAngle !== null && tState.worldAngle !== undefined) ? tState.worldAngle : mountAngle;
          const mountR = (turret.mountRadius || 11) * sizeScale;
          if ((turret.length || 0) > 0 && (turret.width || 0) > 0) {
            const hasBarrelXOff = (turret.barrelXOffset || 0) > 0;
            const barrelLen = hasBarrelXOff
              ? Math.max(4, turret.length * sizeScale)
              : Math.max(4, (turret.length - recoil) * sizeScale);
            const barrelXOff = (hasBarrelXOff ? Math.max(0, (turret.barrelXOffset || 0) - recoil) : (turret.barrelXOffset || 0)) * sizeScale;
            const barrelWidth = turret.width * sizeScale;
            const frontWidth = (turret.frontWidth || turret.width) * sizeScale;
            const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;
            const barrelOptions = (turret.vertices || turret.lineJoin)
              ? { vertices: turret.vertices, lineJoin: turret.lineJoin, scale: sizeScale }
              : null;

            canvasMgr.drawTurretBarrel(mx, my, barrelWidth, barrelLen, aimAngle, barrelXOff, barrelYOff, frontWidth, barrelFill, barrelStroke, barrelStrokeW, barrelOptions);
          }
          if (!turret.hideMount) {
            const rawMountFill = turret.mountSameColorAsBody ? effFillColor : (turret.mountFillColor || baseFill);
            const rawMountStroke = turret.mountSameColorAsBody ? effStrokeColor : (turret.mountStrokeColor || baseStroke);
            const mountFill = detailFlashTint > 0.005 && typeof rawMountFill === 'string' ? tintHexColor(rawMountFill, detailFlashTint) : rawMountFill;
            const mountStroke = detailFlashTint > 0.005 && typeof rawMountStroke === 'string' ? tintHexColor(rawMountStroke, detailFlashTint * 0.85) : rawMountStroke;
            canvasMgr.drawPolygon(mx, my, mountR, 0, 0, mountFill, mountStroke, CONFIG.PLAYER.strokeWidth);
          }
          return;
        }

        const hasXOffset = (turret.xOffset || 0) > 0;
        const barrelLen = hasXOffset
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(4, (turret.length - recoil) * sizeScale);
        const barrelWidth = turret.width * sizeScale;
        const frontWidth = (turret.frontWidth || turret.width) * sizeScale;
        const xOff = (hasXOffset ? Math.max(0, (turret.xOffset || 0) - recoil) : (turret.xOffset || 0)) * sizeScale;
        const yOff = (rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0)) * sizeScale;

        let originX = x;
        let originY = y;
        if (turret.pivotX || turret.pivotY) {
          const px = (turret.pivotX || 0) * sizeScale;
          const py = (turret.pivotY || 0) * sizeScale;
          const cosA = Math.cos(baseAimAngle);
          const sinA = Math.sin(baseAimAngle);
          originX = x + px * cosA - py * sinA;
          originY = y + px * sinA + py * cosA;
        }

        const rotarySeams = (turret.rotaryDrum && chassis.rotaryBarrel)
          ? getRotaryDrumSeamFractions(chassis.rotaryBarrel, Number.isFinite(this.rotaryPhase) ? this.rotaryPhase : 0)
          : null;
        const barrelOptions = (turret.vertices || turret.lineJoin || rotarySeams)
          ? {
              ...(turret.vertices ? { vertices: turret.vertices, scale: sizeScale } : {}),
              ...(turret.lineJoin ? { lineJoin: turret.lineJoin } : {}),
              ...(rotarySeams ? { rotarySeams } : {})
            }
          : null;

        canvasMgr.drawTurretBarrel(originX, originY, barrelWidth, barrelLen, baseAimAngle + turret.angleOffset, xOff, yOff, frontWidth, barrelFill, barrelStroke, barrelStrokeW, barrelOptions);
      };

      const finishAllyHistoricalModel = () => {
        if (chassis.isCustomTank) {
          const overItems = [];
          for (let i = 0; i < turrets.length; i++) {
            const t = turrets[i];
            if (!t || t.hidden || t.isModelNativeBarrel) continue;
            overItems.push({ kind: 'turret', layer: t.layer ?? 1, turret: t, index: i });
          }
          for (let i = 0; i < customPartsList.length; i++) {
            if ((customPartsList[i].layer ?? 1) > 0) {
              overItems.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
            }
          }
          overItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
          for (let i = 0; i < overItems.length; i++) {
            if (overItems[i].kind === 'turret') drawSingleTurret(overItems[i].turret, overItems[i].index);
            else drawCustomPartWorld(overItems[i].cp);
          }
          if (allOrbitShields) {
            for (let i = 0; i < allOrbitShields.length; i++) {
              const os = allOrbitShields[i];
              if (!os) continue;
              const shieldNodes = getOrbitShieldNodes({ orbitShield: os }, x, y, radius, this.outerArmorTime);
              const drawNodes = detailFlashTint > 0.005
                ? shieldNodes.map(n => ({
                    ...n,
                    color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
                    stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
                  }))
                : shieldNodes;
              canvasMgr.drawOrbitShieldNodes(drawNodes, CONFIG.PLAYER.strokeWidth * 0.9);
            }
          }
        }
        if (useOffscreen) {
          canvasMgr.endOffscreenLayer(unitAlpha);
        } else {
          ctx.restore();
        }
        this.weaponSys.draw(canvasMgr.ctx, null, 'over');
        if (showOverlays) {
          this.drawOverlays(canvasMgr);
        }
      };

      if (isHistoricalModel && chassis.isCustomTank) {
        if (allOrbitShields) {
          for (let i = 0; i < allOrbitShields.length; i++) {
            const os = allOrbitShields[i];
            if (!os) continue;
            const shieldCfg = detailFlashTint > 0.005
              ? {
                  ...os,
                  ringColor: tintHexColor(os.ringColor || '#343444', detailFlashTint),
                  ringStroke: tintHexColor(os.ringStroke || '#20202c', detailFlashTint * 0.8)
                }
              : os;
            canvasMgr.drawOrbitShieldRing(x, y, radius, shieldCfg);
          }
        }
        const underParts = customPartsList
          .filter(cp => (cp.layer ?? 1) <= 0)
          .sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0));
        for (let i = 0; i < underParts.length; i++) {
          drawCustomPartWorld(underParts[i]);
        }
      }

      if (customModel === 'gustav') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const left0 = tStates && tStates[6] ? tStates[6] : null;
        const left1 = tStates && tStates[7] ? tStates[7] : null;
        const right0 = tStates && tStates[8] ? tStates[8] : null;
        const right1 = tStates && tStates[9] ? tStates[9] : null;
        const rearLeft0 = tStates && tStates[10] ? tStates[10] : null;
        const rearLeft1 = tStates && tStates[11] ? tStates[11] : null;
        const rearRight0 = tStates && tStates[12] ? tStates[12] : null;
        const rearRight1 = tStates && tStates[13] ? tStates[13] : null;
        const drawAngle = (chassis.realTankPhysics?.fixedTurretToHull && Number.isFinite(this.hullAngle))
          ? this.hullAngle
          : angle;
        drawGustavChassis(ctx, x, y, radius, drawAngle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          leftTurretAngle: left0 && Number.isFinite(left0.worldAngle) ? left0.worldAngle : (drawAngle - Math.PI * 0.5),
          leftRecoil0: left0 ? (left0.recoilOffset || 0) : 0,
          leftRecoil1: left1 ? (left1.recoilOffset || 0) : 0,
          rightTurretAngle: right0 && Number.isFinite(right0.worldAngle) ? right0.worldAngle : (drawAngle + Math.PI * 0.5),
          rightRecoil0: right0 ? (right0.recoilOffset || 0) : 0,
          rightRecoil1: right1 ? (right1.recoilOffset || 0) : 0,
          rearLeftTurretAngle: rearLeft0 && Number.isFinite(rearLeft0.worldAngle) ? rearLeft0.worldAngle : (drawAngle - Math.PI * 0.5),
          rearLeftRecoil0: rearLeft0 ? (rearLeft0.recoilOffset || 0) : 0,
          rearLeftRecoil1: rearLeft1 ? (rearLeft1.recoilOffset || 0) : 0,
          rearRightTurretAngle: rearRight0 && Number.isFinite(rearRight0.worldAngle) ? rearRight0.worldAngle : (drawAngle + Math.PI * 0.5),
          rearRightRecoil0: rearRight0 ? (rearRight0.recoilOffset || 0) : 0,
          rearRightRecoil1: rearRight1 ? (rearRight1.recoilOffset || 0) : 0,
          strokeWidth: Math.max(2.2, Math.min(3.8, radius * 0.056))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'vickers') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawVickersChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'panzer3') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawPanzer3Chassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'sherman') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawShermanChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 't34') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawT34Chassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'pz38t') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawPz38tChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'bt7') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const rearState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawBt7Chassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
          rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'm3stuart') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawM3StuartChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'crusader') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawCrusaderChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'cromwell') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawCromwellChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'churchill') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawChurchillChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'blackprince') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawBlackPrinceChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'hago') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[1] ? tStates[1] : null;
        const rearState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawHaGoChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI * 0.75),
          rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'chiha') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[1] ? tStates[1] : null;
        const rearState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawChiHaChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
          rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'chinu') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[1] ? tStates[1] : null;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawChiNuChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'chiri') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const bowState = tStates && tStates[1] ? tStates[1] : null;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawChiRiChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'herrscher') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const bowState = tStates && tStates[3] ? tStates[3] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawHerrscherChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          bowCannonAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowCannonRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'kv1') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const rearState = tStates && tStates[2] ? tStates[2] : null;
        const bowState = tStates && tStates[3] ? tStates[3] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawKv1Chassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
          rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'pershing') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const bowState = tStates && tStates[3] ? tStates[3] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawPershingChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 't28') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const drawAngle = (chassis.realTankPhysics?.fixedTurretToHull && Number.isFinite(this.hullAngle))
          ? this.hullAngle
          : angle;
        drawT28Chassis(ctx, x, y, radius, drawAngle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          gunAngle: angle,
          mainRecoil,
          secondaryRecoil,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : drawAngle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.8, radius * 0.068))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (customModel === 'is2') {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const rearState = tStates && tStates[2] ? tStates[2] : null;
        const cupolaState = tStates && tStates[3] ? tStates[3] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawIs2Chassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
          rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (chassis.realTankPhysics && !isBlankOtherworld) {
        const tStates = this.weaponSys?.turretStates || null;
        const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
        const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
        const cupolaState = tStates && tStates[2] ? tStates[2] : null;
        const bowState = tStates && tStates[3] ? tStates[3] : null;
        const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
        drawRealTankChassis(ctx, x, y, radius, hullAngle, angle, this.fillColor, this.strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: this.trackOffsetL || 0,
          trackOffsetR: this.trackOffsetR || 0,
          mainRecoil,
          secondaryRecoil,
          cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
          cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
          bowCannonAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
          bowCannonRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
          coaxHeat: this.weaponSys?.heat ?? 0,
          coaxOverheated: Boolean(this.weaponSys?.isOverheated),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
        });
        finishAllyHistoricalModel();
        return;
      }

      if (allOrbitShields) {
        for (let i = 0; i < allOrbitShields.length; i++) {
          const os = allOrbitShields[i];
          if (!os) continue;
          const shieldCfg = detailFlashTint > 0.005
            ? {
                ...os,
                ringColor: tintHexColor(os.ringColor || '#343444', detailFlashTint),
                ringStroke: tintHexColor(os.ringStroke || '#20202c', detailFlashTint * 0.8)
              }
            : os;
          canvasMgr.drawOrbitShieldRing(x, y, radius, shieldCfg);
        }
      }

      for (let i = 0; i < armorLayers.length; i++) {
        const layer = armorLayers[i];
        const outerRadius = radius * (layer.radiusMultiplier || 1.55);
        const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
        const layerAngle = (layer.initialAngle || 0) + this.outerArmorTime * (layer.spinSpeed || 0);
        const layerColor = layer.color || '#343444';
        const layerStroke = layer.stroke || '#20202c';
        canvasMgr.drawPolygon(
          x, y, outerRadius,
          layer.sides,
          layerAngle,
          detailFlashTint > 0.005 ? tintHexColor(layerColor, detailFlashTint) : layerColor,
          detailFlashTint > 0.005 ? tintHexColor(layerStroke, detailFlashTint * 0.85) : layerStroke,
          CONFIG.PLAYER.strokeWidth,
          innerRadius,
          layer.shape || null
        );
      }

      const underParts = customPartsList
        .filter(cp => (cp.layer ?? 1) <= 0)
        .sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0));
      for (let i = 0; i < underParts.length; i++) {
        drawCustomPartWorld(underParts[i]);
      }

      const bodyFill = bodyFlashTint > 0.005 && typeof effFillColor === 'string' ? tintHexColor(effFillColor, bodyFlashTint) : effFillColor;
      const bodyStroke = bodyFlashTint > 0.005 && typeof effStrokeColor === 'string' ? tintHexColor(effStrokeColor, bodyFlashTint * 0.85) : effStrokeColor;
      const allyRotaryPhase = Number.isFinite(this.rotaryPhase) ? this.rotaryPhase : 0;
      const renderParts = chassis.rotaryBarrel
        ? getDynamicTankRenderParts(chassis, turrets, allyRotaryPhase)
        : getTankRenderParts(chassis, turrets);
      const allyOverItems = [];
      for (let i = 0; i < renderParts.length; i++) {
        const part = renderParts[i];
        if (part.type === 'body') {
          if (isBlankOtherworld) {
            const hullAngle = Number.isFinite(this.hullAngle) ? this.hullAngle : angle;
            const rtp = chassis.realTankPhysics || {};
            drawOtherworldBlankChassis(ctx, x, y, radius, hullAngle, effFillColor, effStrokeColor, {
              bodyFlashTint,
              detailFlashTint,
              trackOffsetL: this.trackOffsetL || 0,
              trackOffsetR: this.trackOffsetR || 0,
              hullLengthScale: rtp.hullLengthScale ?? 1.0,
              hullWidthScale: rtp.hullWidthScale ?? 1.0,
              hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
              hideBlankTracks: Boolean(rtp.hideBlankTracks),
              strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
            });
          } else {
            const bodyStarRatio = (chassis.sides === 3) ? 0.28 : ((chassis.sides === 4) ? 0.36 : 0.45);
            const bodyInnerR = (chassis.bodyIsStar && (chassis.sides || 0) >= 3) ? radius * bodyStarRatio : 0;
            canvasMgr.drawPolygon(
              x, y, radius,
              chassis.sides,
              angle + (chassis.bodyAngleOffset || 0),
              bodyFill,
              bodyStroke,
              CONFIG.PLAYER.strokeWidth,
              bodyInnerR
            );
            if (chassis.bodyEmblem) {
              const emblemCfg = detailFlashTint > 0.005
                ? {
                    ...chassis.bodyEmblem,
                    color: tintHexColor(chassis.bodyEmblem.color || '#ffffff', detailFlashTint),
                    stroke: tintHexColor(chassis.bodyEmblem.stroke || '#727272', detailFlashTint * 0.85)
                  }
                : chassis.bodyEmblem;
              canvasMgr.drawBodyEmblem(x, y, radius, angle, emblemCfg, CONFIG.PLAYER.strokeWidth * 0.9, this.outerArmorTime);
            }
          }
        } else if ((part.turret?.layer ?? 0) > 0) {
          allyOverItems.push({ kind: 'turret', layer: part.turret.layer ?? 1, part });
        } else {
          drawSingleTurret(part.turret, part.index, part.rotaryYOffset ?? null, part.rotaryDepth);
        }
      }

      for (let i = 0; i < customPartsList.length; i++) {
        if ((customPartsList[i].layer ?? 1) > 0) {
          allyOverItems.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
        }
      }
      allyOverItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
      for (let i = 0; i < allyOverItems.length; i++) {
        const item = allyOverItems[i];
        if (item.kind === 'turret') {
          drawSingleTurret(item.part.turret, item.part.index, item.part.rotaryYOffset ?? null, item.part.rotaryDepth);
        } else {
          drawCustomPartWorld(item.cp);
        }
      }

      if (allOrbitShields) {
        for (let i = 0; i < allOrbitShields.length; i++) {
          const os = allOrbitShields[i];
          if (!os) continue;
          const shieldNodes = getOrbitShieldNodes({ orbitShield: os }, x, y, radius, this.outerArmorTime);
          const drawNodes = detailFlashTint > 0.005
            ? shieldNodes.map(n => ({
                ...n,
                color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
                stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
              }))
            : shieldNodes;
          canvasMgr.drawOrbitShieldNodes(drawNodes, CONFIG.PLAYER.strokeWidth * 0.9);
        }
      }

      if (useOffscreen) {
        canvasMgr.endOffscreenLayer(unitAlpha);
      } else {
        ctx.restore();
      }
    }

    this.weaponSys.draw(canvasMgr.ctx, null, 'over');

    if (this.isDowned && this.isBurningDowned) {
      const burnTotal = Math.max(10, (CONFIG.ALLIES.bleedoutDuration || 15.0) + 2.5, (this.burnElapsed || 0) + 3.0);
      drawEnemyBurningEffect(
        canvasMgr.ctx,
        this.x,
        this.y,
        this.radius,
        this.burnElapsed || 0,
        burnTotal,
        this.burnSeed || 0,
        1.0
      );
    }

    if (showOverlays) {
      this.drawOverlays(canvasMgr);
    }
  }

  drawOverlays(canvasMgr) {
    if (this.isDying) return;

    const ctx = canvasMgr.ctx;
    const chassis = CONFIG.CHASSIS[this.activeChassis] || CONFIG.CHASSIS.basic;
    const { x, y, radius } = this;
    const cloakAlpha = this.isDowned ? 1.0 : (this.cloakAlpha !== undefined ? this.cloakAlpha : 1.0);

    if (this.dashTimer > 0) {
      const dashDur = this.dashDuration || CONFIG.WEAPONS.smasherDashDuration || 0.45;
      const dashProgress = Math.max(0, Math.min(1, this.dashTimer / dashDur));
      const ringRadius = radius * (1.15 + (1.0 - dashProgress) * 0.7);
      ctx.save();
      ctx.globalAlpha = dashProgress * 0.85;
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = 1.0;
    const label = `${this.name} · ${chassis.name}`;
    canvasMgr.drawPlayerNameAbove(x, y, label, radius);
    if (!this.isDowned) {
      canvasMgr.drawPlayerHealthBar(x, y, this.hp, this.maxHp, radius);
    }
    ctx.restore();

    if (this.chatText && this.chatTimer > 0) {
      this.drawSpeechBubble(ctx, Math.max(0.8, cloakAlpha));
    }
  }

  drawSpeechBubble(ctx, alphaScale = 1.0) {
    if (!this.chatText || this.chatTimer <= 0) return;

    const totalDuration = this.chatDuration || 2.1;
    const remaining = this.chatTimer;
    const elapsed = totalDuration - remaining;
    const fadeInDuration = 0.20;
    const fadeOutDuration = 0.40;

    let alpha = 1.0;
    let scale = 1.0;
    let yOffset = 0;

    if (elapsed < fadeInDuration) {
      const p = Math.max(0, Math.min(1.0, elapsed / fadeInDuration));
      alpha = p;
      scale = 0.55 + 0.45 * (1 - Math.pow(1 - p, 3));
      yOffset = (1 - p) * 10;
    } else if (remaining < fadeOutDuration) {
      const p = Math.max(0, remaining / fadeOutDuration);
      alpha = p;
      scale = 0.94 + 0.06 * p;
      yOffset = (1 - p) * -10;
    }

    if (alpha <= 0.005 || scale <= 0.005) return;

    ctx.save();
    const bubbleY = this.y - this.radius - 42 + yOffset;
    ctx.translate(this.x, bubbleY);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.max(0, Math.min(1.0, alpha * alphaScale));

    ctx.font = "bold 16px 'Exo 2', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(this.chatText).width;
    const bubbleWidth = Math.max(104, textWidth + 40);
    const bubbleHeight = 32;
    const r = 10;
    const halfW = bubbleWidth / 2;
    const halfH = bubbleHeight / 2;

    ctx.beginPath();
    ctx.moveTo(-halfW + r, -halfH);
    ctx.lineTo(halfW - r, -halfH);
    ctx.arcTo(halfW, -halfH, halfW, -halfH + r, r);
    ctx.lineTo(halfW, halfH - r);
    ctx.arcTo(halfW, halfH, halfW - r, halfH, r);
    ctx.lineTo(7, halfH);
    ctx.lineTo(0, halfH + 9);
    ctx.lineTo(-7, halfH);
    ctx.lineTo(-halfW + r, halfH);
    ctx.arcTo(-halfW, halfH, -halfW, halfH - r, r);
    ctx.lineTo(-halfW, -halfH + r);
    ctx.arcTo(-halfW, -halfH, -halfW + r, -halfH, r);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;

    let bubbleBg = 'rgba(16, 26, 38, 0.94)';
    const baseHex = resolveSolidColor(this.fillColor, '#38bdf8');
    let bubbleStroke = baseHex;
    let bubblePip = baseHex;

    if (this.isDowned) {
      bubbleBg = 'rgba(42, 16, 20, 0.96)';
      bubbleStroke = '#ef4444';
      bubblePip = '#ef4444';
    } else if (this.moraleState === 'HIGH') {
      bubbleStroke = '#22c55e';
      bubblePip = '#22c55e';
    } else if (this.moraleState === 'LOW' || this.moraleState === 'TERRIFIED') {
      bubbleStroke = '#f59e0b';
      bubblePip = '#f59e0b';
    }

    ctx.fillStyle = bubbleBg;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = bubbleStroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-halfW + 15, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = bubblePip;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.chatText, 7, 0.5);
    ctx.restore();
  }
}
