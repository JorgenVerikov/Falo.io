import { CONFIG } from './config.js';

export function getSkillPointsEarnedUpToLevel(level) {
  const cfg = CONFIG.PLAYER.skillPointSchedule;
  if (level <= 1) return 0;
  if (level <= cfg.linearCapLevel) return level - 1;
  let points = cfg.linearCapLevel - 1;
  cfg.milestoneLevels.forEach(mLevel => {
    if (level >= mLevel) points++;
  });
  return Math.min(cfg.maxPoints, points);
}

export function getCurrentMilestone(level) {
  const milestones = CONFIG.EVOLUTION?.milestones || [15, 30, 45, 60, 75];
  let cur = 0;
  for (const m of milestones) {
    if (level >= m) cur = m;
  }
  return cur;
}

export function getAvailableEvolutions(playerLevel, activeChassis, unlockedChassis = null) {
  const unlockedSet = Array.isArray(unlockedChassis) ? new Set(unlockedChassis) : null;
  const matchingKeys = [];
  Object.keys(CONFIG.CHASSIS).forEach(key => {
    if (key === 'basic' || key === activeChassis) return;
    const chassis = CONFIG.CHASSIS[key];
    if (!chassis || playerLevel < chassis.reqLevel) return;
    const parents = Array.isArray(chassis.upgradesFrom) && chassis.upgradesFrom.length > 0
      ? chassis.upgradesFrom
      : (chassis.isCustomTank ? ['basic'] : chassis.upgradesFrom);
    if (parents && !parents.includes(activeChassis)) return;
    if (unlockedSet && !unlockedSet.has(key)) return;
    matchingKeys.push(key);
  });
  return matchingKeys;
}

export function getChassisDisplayTier(chassisKey) {
  const chassis = CONFIG.CHASSIS?.[chassisKey];
  if (!chassis) return 1;
  if (typeof chassis.tier === 'number') {
    return Math.min(6, Math.max(1, chassis.tier + 1));
  }
  const req = chassis.reqLevel || 1;
  if (req >= 75) return 6;
  if (req >= 60) return 5;
  if (req >= 45) return 4;
  if (req >= 30) return 3;
  if (req >= 15) return 2;
  return 1;
}

function buildForwardChildrenMap(unlockedSet = null) {
  const childrenMap = new Map();
  const keys = Object.keys(CONFIG.CHASSIS || {});
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (key === 'basic') continue;
    if (unlockedSet && !unlockedSet.has(key)) continue;
    const cfg = CONFIG.CHASSIS[key];
    if (!cfg) continue;
    const parents = Array.isArray(cfg.upgradesFrom) && cfg.upgradesFrom.length > 0
      ? cfg.upgradesFrom
      : ['basic'];
    for (let j = 0; j < parents.length; j++) {
      const pKey = parents[j];
      if (!CONFIG.CHASSIS[pKey]) continue;
      let list = childrenMap.get(pKey);
      if (!list) {
        list = [];
        childrenMap.set(pKey, list);
      }
      list.push(key);
    }
  }
  return childrenMap;
}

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

  const childrenMap = buildForwardChildrenMap(unlockedSet);
  const visited = new Set([fromKey]);
  const parentOf = new Map();
  let frontier = [fromKey];

  while (frontier.length > 0) {
    const nextFrontier = [];
    const candidateBestParent = new Map();

    for (let i = 0; i < frontier.length; i++) {
      const cur = frontier[i];
      const children = childrenMap.get(cur);
      if (!children) continue;
      for (let j = 0; j < children.length; j++) {
        const child = children[j];
        if (visited.has(child)) continue;
        const parents = CONFIG.CHASSIS[child]?.upgradesFrom || ['basic'];
        const rank = parents.indexOf(cur);
        const effRank = rank === -1 ? 999 : rank;
        const existing = candidateBestParent.get(child);
        if (!existing || effRank < existing.rank) {
          candidateBestParent.set(child, { parent: cur, rank: effRank });
        }
      }
    }

    for (const [child, info] of candidateBestParent.entries()) {
      visited.add(child);
      parentOf.set(child, info.parent);
      if (child === targetKey) {
        const path = [targetKey];
        let step = targetKey;
        while (parentOf.has(step)) {
          step = parentOf.get(step);
          path.push(step);
        }
        path.reverse();
        return path;
      }
      nextFrontier.push(child);
    }

    frontier = nextFrontier;
  }

  return null;
}

export function getReachableEvolutions(fromKey, unlockedSet = null) {
  const reachable = new Set();
  if (!fromKey || !CONFIG.CHASSIS?.[fromKey]) return reachable;
  reachable.add(fromKey);
  const childrenMap = buildForwardChildrenMap(unlockedSet);
  const queue = [fromKey];
  while (queue.length > 0) {
    const cur = queue.shift();
    const children = childrenMap.get(cur);
    if (!children) continue;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (!reachable.has(child)) {
        reachable.add(child);
        queue.push(child);
      }
    }
  }
  return reachable;
}
