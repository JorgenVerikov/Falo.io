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
    if (chassis.upgradesFrom && !chassis.upgradesFrom.includes(activeChassis)) return;
    if (unlockedSet && !unlockedSet.has(key)) return;
    matchingKeys.push(key);
  });
  return matchingKeys;
}
