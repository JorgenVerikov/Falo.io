import { CONFIG } from './config.js';

/**
 * Total upgrade skill points earned by reaching `level`.
 * Awards 1 point per level up to `linearCapLevel`, then 1 point at each milestone level.
 */
export function getSkillPointsEarnedUpToLevel(level) {
  const schedule = CONFIG.PLAYER.skillPointSchedule;
  if (level <= 1) return 0;
  if (level <= schedule.linearCapLevel) return level - 1;

  let points = schedule.linearCapLevel - 1;
  for (let i = 0; i < schedule.milestoneLevels.length; i++) {
    if (level >= schedule.milestoneLevels[i]) {
      points++;
    }
  }
  return Math.min(schedule.maxPoints, points);
}

/**
 * Highest tank evolution milestone reached at `level` (e.g., 0, 15, 30, 45, 60, 75).
 */
export function getCurrentMilestone(level) {
  const milestones = CONFIG.EVOLUTION?.milestones || [15, 30, 45, 60, 75];
  let currentMilestone = 0;
  for (let i = 0; i < milestones.length; i++) {
    if (level >= milestones[i]) {
      currentMilestone = milestones[i];
    }
  }
  return currentMilestone;
}

/**
 * Returns chassis keys the player can directly evolve into right now from `activeChassis`.
 */
export function getAvailableEvolutions(playerLevel, activeChassis, unlockedChassis = null) {
  const unlockedSet = Array.isArray(unlockedChassis) ? new Set(unlockedChassis) : null;
  const availableKeys = [];

  for (const chassisKey of Object.keys(CONFIG.CHASSIS)) {
    if (chassisKey === 'basic' || chassisKey === activeChassis) continue;
    const chassis = CONFIG.CHASSIS[chassisKey];
    if (!chassis || playerLevel < chassis.reqLevel) continue;

    const parentChassisKeys = Array.isArray(chassis.upgradesFrom) && chassis.upgradesFrom.length > 0
      ? chassis.upgradesFrom
      : (chassis.isCustomTank ? ['basic'] : chassis.upgradesFrom);

    if (parentChassisKeys && !parentChassisKeys.includes(activeChassis)) continue;
    if (unlockedSet && !unlockedSet.has(chassisKey)) continue;
    availableKeys.push(chassisKey);
  }

  return availableKeys;
}

/**
 * Converts a chassis definition into its 1-based display tier (1 through 6).
 */
export function getChassisDisplayTier(chassisKey) {
  const chassis = CONFIG.CHASSIS?.[chassisKey];
  if (!chassis) return 1;
  if (typeof chassis.tier === 'number') {
    return Math.min(6, Math.max(1, chassis.tier + 1));
  }

  const requiredLevel = chassis.reqLevel || 1;
  if (requiredLevel >= 75) return 6;
  if (requiredLevel >= 60) return 5;
  if (requiredLevel >= 45) return 4;
  if (requiredLevel >= 30) return 3;
  if (requiredLevel >= 15) return 2;
  return 1;
}

/**
 * Builds a lookup mapping each parent chassis key -> list of direct child evolutions.
 */
function buildForwardChildrenMap(unlockedSet = null) {
  const childrenByParent = new Map();
  const chassisKeys = Object.keys(CONFIG.CHASSIS || {});

  for (let i = 0; i < chassisKeys.length; i++) {
    const childKey = chassisKeys[i];
    if (childKey === 'basic') continue;
    if (unlockedSet && !unlockedSet.has(childKey)) continue;

    const chassis = CONFIG.CHASSIS[childKey];
    if (!chassis) continue;

    const parentKeys = Array.isArray(chassis.upgradesFrom) && chassis.upgradesFrom.length > 0
      ? chassis.upgradesFrom
      : ['basic'];

    for (let j = 0; j < parentKeys.length; j++) {
      const parentKey = parentKeys[j];
      if (!CONFIG.CHASSIS[parentKey]) continue;

      let childList = childrenByParent.get(parentKey);
      if (!childList) {
        childList = [];
        childrenByParent.set(parentKey, childList);
      }
      childList.push(childKey);
    }
  }

  return childrenByParent;
}

/**
 * Finds the shortest evolution path from `fromKey` to `targetKey` using breadth-first search.
 * When multiple parents reach the same tier, prefers the parent listed first in `upgradesFrom`.
 */
export function findEvolutionPath(fromKey, targetKey, unlockedSet = null) {
  if (!fromKey || !targetKey || !CONFIG.CHASSIS?.[fromKey] || !CONFIG.CHASSIS?.[targetKey]) {
    return null;
  }
  if (fromKey === targetKey) {
    return [fromKey];
  }
  if (targetKey === 'basic') {
    return null;
  }
  if (unlockedSet && !unlockedSet.has(targetKey)) {
    return null;
  }

  const childrenByParent = buildForwardChildrenMap(unlockedSet);
  const visited = new Set([fromKey]);
  const parentByChassis = new Map();
  let currentLevelKeys = [fromKey];

  while (currentLevelKeys.length > 0) {
    const nextLevelKeys = [];
    const bestParentForChild = new Map();

    for (let i = 0; i < currentLevelKeys.length; i++) {
      const currentKey = currentLevelKeys[i];
      const children = childrenByParent.get(currentKey);
      if (!children) continue;

      for (let j = 0; j < children.length; j++) {
        const childKey = children[j];
        if (visited.has(childKey)) continue;

        const parentList = CONFIG.CHASSIS[childKey]?.upgradesFrom || ['basic'];
        const rawPriority = parentList.indexOf(currentKey);
        const priorityRank = rawPriority === -1 ? 999 : rawPriority;
        const existingCandidate = bestParentForChild.get(childKey);

        if (!existingCandidate || priorityRank < existingCandidate.rank) {
          bestParentForChild.set(childKey, { parent: currentKey, rank: priorityRank });
        }
      }
    }

    for (const [childKey, chosen] of bestParentForChild.entries()) {
      visited.add(childKey);
      parentByChassis.set(childKey, chosen.parent);

      if (childKey === targetKey) {
        const path = [targetKey];
        let cursor = targetKey;
        while (parentByChassis.has(cursor)) {
          cursor = parentByChassis.get(cursor);
          path.push(cursor);
        }
        path.reverse();
        return path;
      }

      nextLevelKeys.push(childKey);
    }

    currentLevelKeys = nextLevelKeys;
  }

  return null;
}

/**
 * Returns the Set of all chassis keys reachable from `fromKey` through zero or more evolutions.
 */
export function getReachableEvolutions(fromKey, unlockedSet = null) {
  const reachable = new Set();
  if (!fromKey || !CONFIG.CHASSIS?.[fromKey]) return reachable;

  reachable.add(fromKey);
  const childrenByParent = buildForwardChildrenMap(unlockedSet);
  const pendingQueue = [fromKey];

  while (pendingQueue.length > 0) {
    const currentKey = pendingQueue.shift();
    const children = childrenByParent.get(currentKey);
    if (!children) continue;

    for (let i = 0; i < children.length; i++) {
      const childKey = children[i];
      if (!reachable.has(childKey)) {
        reachable.add(childKey);
        pendingQueue.push(childKey);
      }
    }
  }

  return reachable;
}
