/**
 * FALO SURVIVAL - ENVIRONMENT & ARENA CONFIGURATION
 * Arena styling, camera mechanics, wave pacing, and VFX particle systems.
 */

export const ARENA_CONFIG = {
  darkBg: '#233024',
  darkGrid: 'rgba(220, 235, 210, 0.065)',
  lightBg: '#8aa968',
  lightGrid: 'rgba(24, 34, 18, 0.085)',
  gridSize: 30
};

export const CAMERA_CONFIG = {
  defaultZoom: 0.85,
  smoothness: 0.06,
  zoomLerpSpeed: 0.05,
  globalLeanFactor: 0.04,
  sniperLeanFactor: 0.10,

  // Idle camera sway ("breathing" parallax effect across Main Menu, Shop, Evolution Tree, Glossary & Settings)
  menuSway: {
    amplitudeX: 0.28,      // Horizontal camera sway strength (normalized, previously 0.10)
    amplitudeY: 0.22,      // Vertical camera sway strength (normalized, previously 0.08)
    speedX: 0.72,          // Horizontal sway speed (rad/sec, previously 0.65)
    speedY: 0.56,          // Vertical sway speed (rad/sec, previously 0.50)
    bobAmplitude: 6.0,     // Vertical floating/breathing bob on preview tank in pixels (previously 3.0)
    bobSpeed: 1.15,        // Vertical floating/breathing bob speed (rad/sec, previously 1.05)
    idleAimAmplitude: 0.18,// Idle turret aim oscillation in radians (previously 0.14)
    idleAimSpeed: 0.75     // Idle turret aim oscillation speed (rad/sec, previously 0.70)
  }
};

export const WAVE_CONFIG = {
  breakDuration: 10,
  baseEnemyCount: 4,
  enemiesPerWaveLinear: 2.2,
  enemiesWaveCurveCoef: 0.45,
  enemiesWaveCurveExponent: 1.15,
  growthFactor: 1.08,
  maxEnemyCount: 250,   // Maximum enemies that can spawn in a wave
  baseMaxActiveEnemies: 14,
  maxActivePerWave: 0.85,
  maxActiveCap: 45,     // Maximum simultaneous active non-minion enemies on the field
  retreatStartCount: 10, // Retreat chances start increasing when 10 or fewer enemies remain
  retreatFullChanceCount: 2, // Reach the configured maximum retreat chance at 2 or fewer enemies
  spawnInterval: 1.45,
  minSpawnInterval: 0.55,
  spawnIntervalDecay: 0.96,
  graceDuration: 20,    // 20 seconds grace period
  graceInterval: 5,     // Grace period occurs every 5 waves (Wave 5, 10, 15, etc.)
  retreatDespawnThreshold: 1200 // Distance from player where retreating enemies despawn so wave doesn't get stuck
};

export const VFX_CONFIG = {
  particleMinSpeed: 40,
  particleMaxSpeed: 180,
  particleMinRadius: 2,
  particleMaxRadius: 4,
  particleMinLifetime: 0.3,
  particleMaxLifetime: 0.6,
  impactParticleCount: 3,
  shapeShatterCount: 12,
  enemyShatterCount: 16,
  playerDamageParticleCount: 8
};
