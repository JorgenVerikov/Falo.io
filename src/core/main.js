import { CanvasManager } from './canvas.js';
import { WeaponSystem } from '../entities/weapons.js';
import { syncUnitChassisAndStats } from '../entities/unitModifiers.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';
import { formatRareShapeDestroyToast } from '../entities/shapes.js';
import { WaveManager } from '../systems/waveManager.js';
import {
  StorageManager,
  normalizeRefreshRate,
  normalizeMusicVolume,
  normalizeSfxVolume,
  normalizeMobileAimAssist
} from './storage.js';
import { getShapeAccountXp, getEnemyAccountXp } from './accountLevel.js';
import {
  BossMusicManager,
  CombatMusicManager,
  MenuMusicManager,
  PostAresMusicManager,
  AresSpeechManager,
  OverwatchSpeechManager,
  TankBurningAudioManager,
  ExplosionAudioManager,
  RainWeatherAudioManager,
  getBossMusicTrackForConfig,
  getBossMusicTrackForEntity,
  isAresBossConfig,
  isAresBossEntity,
  isMirageBossConfig,
  isMirageBossEntity,
  installAudioFocusMuteHandlers
} from './audio.js';
import { UIManager } from '../ui/ui.js';
import { CONFIG, getXPRequiredForLevel, getTotalXPForLevel, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput, serializeFillKey, getOuterArmorLayers, isSniperLeanChassis } from './config.js';
import { HUDUpdater } from './hudUpdater.js';
import { MobileControls, detectLowEndMobileDevice } from './mobileControls.js';
import {
  getSkillPointsEarnedUpToLevel,
  getCurrentMilestone,
  getAvailableEvolutions
} from './progression.js';
import { CoopClient } from '../net/coopClient.js';
import { CoopLobbyUI } from '../ui/uiCoop.js';
import {
  renderArenaScene,
  drawTankChassis,
  drawTankOverlays,
  drawUnitDownedRing,
  drawMobileAimReticle,
  getWaveAtmosphereProgress,
  buildWaveAtmosphereCssFilter,
  resetRainPuddles
} from './worldRenderer.js';
import { stepRealTankDrive, applyRealTankDrag, stepLimitedCasemateAim } from './tankPhysics.js';
import {
  renderCoopEntities,
  renderCoopParticles,
  renderCoopCanopies,
  renderCoopElevatedEntities,
  hasVisibleCoopGustav,
  renderCoopOverlays,
  drawOffscreenTeammatePointers,
  drawOffscreenBossPointers,
  drawOffscreenLastEnemyPointers,
  getSpectatableTargets,
  getActiveBossViews,
  getLastEnemyViews
} from '../net/coopRenderer.js';
import {
  populateAdminChassisSelect,
  populateAdminAllyChassisSelect,
  populateAdminShapeSelect,
  populateAdminEnemySelect,
  setupAdminPanelListeners
} from './adminController.js';
import {
  randomizeTerrainSeed,
  setTerrainSeed,
  getTerrainSeed,
  getRiverSpeedMultiplier
} from './terrainRenderer.js';
import { TankTrackSystem } from './trackMarks.js';
import { ExhaustSmokeSystem } from './exhaustSmoke.js';
import { MuzzleFlashSystem } from './muzzleFlashes.js';
import { getTankTrackProfile, getTankExhaustProfile } from './realTankRenderer.js';
import { installDevToolsGuard } from './devGuard.js';

export { getXPRequiredForLevel, getTotalXPForLevel, computeStrokeColor, getSkillPointsEarnedUpToLevel };

// Application State
const state = {
  activeChassis: 'basic',
  outerArmorAngle: 0,
  outerArmorTime: 0,
  fps: 60,
  lastFrameTime: performance.now(),
  lastCapTime: performance.now(),
  isGameOver: false,
  inMenu: true,
  isExitingToMenu: false,
  isPlaying: false,
  playTimeSec: 0,
  debugMode: false,
  godMode: false,
  allyGodMode: false,
  autoFire: false,
  autoSpin: false,
  overrideAuto: false,
  dashRequested: false,
  squadStance: 'AUTO',
  squadHudMinimized: false,
  preWaveBriefingStage: 'overwatch',
  gameMode: 'story',
  aresBossDefeatedInRun: false,
  isCoopMode: false,
  coopSelfId: null,
  waveAtmosphere: 0,

  level: 1,
  xp: 0,
  xpToNext: getXPRequiredForLevel(1),
  statPoints: 0,
  lastEvolvedMilestone: 0,
  ignoredMilestone: 0,
  lastAnnouncedGraceWave: 0,
  lastAnnouncedUpgradeWave: 0,
  stats: {
    maxHp: 0,
    regenRate: 0,
    bodyDamage: 0,
    shellSpeed: 0,
    shellPenetration: 0,
    shellDamage: 0,
    reloadSpeed: 0,
    moveSpeed: 0
  }
};

// Camera
const camera = {
  x: 0,
  y: 0,
  zoom: CONFIG.CAMERA.defaultZoom,
  targetZoom: CONFIG.CAMERA.defaultZoom,
  spawnZoomTimer: 0,
  spawnZoomDuration: 0.72,
  spawnZoomStart: CONFIG.CAMERA.defaultZoom * 0.42,
  exitZoomTimer: 0,
  exitZoomDuration: 0.56,
  exitZoomStart: CONFIG.CAMERA.defaultZoom,
  exitZoomEnd: CONFIG.CAMERA.defaultZoom * 0.42,
  isScoping: false,
  scopeX: 0,
  scopeY: 0
};

let exitTransitionTimeout = null;
let activeCanvasBlurPx = 0;
let lastAppliedCanvasFilter = '';

function syncArenaCanvasFilter() {
  const canvas = canvasMgr?.canvas;
  if (!canvas) return;
  const nextFilter = buildWaveAtmosphereCssFilter(state.waveAtmosphere, activeCanvasBlurPx);
  if (nextFilter !== lastAppliedCanvasFilter) {
    lastAppliedCanvasFilter = nextFilter;
    canvas.style.filter = nextFilter;
  }
}

function getViewportZoomFactor() {
  const w = (canvasMgr && canvasMgr.width) || window.innerWidth || 1280;
  const h = (canvasMgr && canvasMgr.height) || window.innerHeight || 720;
  const isMobile = Boolean(mobileControls && mobileControls.isMobile);
  if (!isMobile && w >= 1100 && h >= 640) return 1.0;
  return Math.max(0.42, Math.min(1.0, Math.min(w / 1100, h / 640)));
}

// Inputs
const input = {
  keys: {},
  mouse: {
    screenX: window.innerWidth / 2,
    screenY: window.innerHeight / 2,
    worldX: 0,
    worldY: 0,
    isDown: false,
    isRightDown: false,
    wasRightDown: false
  }
};

// Player Entity
const player = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  hp: CONFIG.PLAYER.baseMaxHp,
  maxHp: CONFIG.PLAYER.baseMaxHp,
  iFrameTimer: 0,
  flashTimer: 0,
  flashCooldown: 0,
  dashTimer: 0,
  dashDuration: 0.45,
  timeSinceLastDamage: 999,
  radius: CONFIG.PLAYER.radius,
  accel: CONFIG.PLAYER.acceleration,
  angle: 0,
  hullAngle: 0,
  trackOffsetL: 0,
  trackOffsetR: 0,
  useHullTrackAngle: false,
  outerArmorTime: 0,
  fillColor: '#00b2e1',
  strokeColor: '#0083a8',
  isDying: false,
  deathTimer: 0,
  deathDuration: 0.36,
  deathScale: 1.0,
  deathAlpha: 1.0,
  isSpawning: false,
  spawnTimer: 0,
  spawnDuration: 0.48,
  spawnScale: 1.0,
  spawnAlpha: 1.0,
  cloakAlpha: 1.0,
  sonarTimer: 0,
  lastAttacker: null,
  lastAttackerTimer: 0,
  isDowned: false,
  downedTimer: 0,
  reviveProgress: 0,
  isBeingRevived: false,
  activeReviveTargetName: '',
  activeReviveProgress: 0,

  takeDamage(amount, chassisKey, attacker = null) {
    if (this.isDying || this.isDowned || this.dashTimer > 0 || this.iFrameTimer > 0 || state.isGameOver || state.inMenu || state.godMode) return;

    const chassisConfig = CONFIG.CHASSIS[chassisKey];
    const resistance = chassisConfig && chassisConfig.damageResistance !== undefined
      ? chassisConfig.damageResistance
      : 1.0;

    const finalDamage = amount * resistance;
    this.hp = Math.max(0, this.hp - finalDamage);
    this.iFrameTimer = CONFIG.PLAYER.iFrameDuration;
    this.timeSinceLastDamage = 0;
    if (finalDamage > 0 && this.flashCooldown <= 0) {
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    if (attacker && !attacker.dead && !attacker.destroyed) {
      this.lastAttacker = attacker;
      this.lastAttackerTimer = 8.0;
    }
    if (chassisConfig && chassisConfig.stealth) {
      const sCfg = chassisConfig.stealth;
      const hitsToReveal = Math.max(1, Number(sCfg.hitsToReveal) || 1);
      this.stealthHitCount = (this.stealthHitCount || 0) + 1;
      const bump = sCfg.hitsToReveal
        ? (this.stealthHitCount >= hitsToReveal ? 1.0 : Math.min(0.65, 1.0 / hitsToReveal))
        : (sCfg.damageRevealBump !== undefined ? sCfg.damageRevealBump : 0.55);
      if (this.stealthHitCount >= hitsToReveal) {
        this.stealthHitCount = 0;
      }
      this.sonarTimer = 0;
      this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 1.0, 0.2) + bump);
    }

    if (this.hp <= 0) {
      this.hp = 0;
      const standingAllies = (waveMgr && waveMgr.allies)
        ? waveMgr.allies.filter(a => a && !a.dead && !a.destroyed && !a.isDying && !a.isDowned)
        : [];
      if (standingAllies.length > 0) {
        this.isDowned = true;
        this.downedTimer = CONFIG.ALLIES.bleedoutDuration || 15.0;
        this.reviveProgress = 0;
        this.isBeingRevived = false;
        this.cloakAlpha = 1.0;
        weaponSys.projectiles = [];
        weaponSys.drones = [];
        weaponSys.activeDroneCount = 0;
        waveMgr.spawnShatterParticles(this.x, this.y, this.fillColor, 12);
        AllyCommunicationSystem.onUnitDowned(this, waveMgr.allies, true);
        if (uiMgr) {
          uiMgr.showToast('DOWNED! WAIT FOR AN ALLY TO REVIVE YOU (15s)');
        }
      } else {
        triggerSquadWipe();
      }
    }
  }
};

// Engines Setup
const storageMgr = new StorageManager();
const canvasMgr = new CanvasManager('gameCanvas');
const weaponSys = new WeaponSystem(state.activeChassis);
const waveMgr = new WaveManager();
const hudUpdater = new HUDUpdater();
const bossMusicMgr = new BossMusicManager();
const combatMusicMgr = new CombatMusicManager();
const menuMusicMgr = new MenuMusicManager();
const postAresMusicMgr = new PostAresMusicManager();
const aresSpeechMgr = new AresSpeechManager();
const overwatchSpeechMgr = new OverwatchSpeechManager();
const tankBurningAudioMgr = new TankBurningAudioManager();
const explosionAudioMgr = new ExplosionAudioManager();
const rainWeatherAudioMgr = new RainWeatherAudioManager();
const coopClient = new CoopClient();
const tankTracks = new TankTrackSystem();
const exhaustSmoke = new ExhaustSmokeSystem();
const muzzleFlashes = new MuzzleFlashSystem();
let uiMgr;
let mobileControls;
let coopLobbyUI = null;

const coopSpectator = {
  mode: 'follow',
  targetId: null,
  freeX: 0,
  freeY: 0,
  initialized: false
};
let coopLastInputSentAt = 0;
let coopLastInputSig = '';
let coopLastViewHintAt = 0;
const _coopVfxScratch = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: 25,
  hullAngle: 0,
  angle: 0,
  useHullTrackAngle: false,
  isDying: false,
  dead: false,
  isSpectating: false,
  isSpawning: false,
  cloakAlpha: 1.0,
  dashTimer: 0
};
let coopLastUiSyncSig = '';
let coopLastAdminSyncSig = '';
let coopLastSpectatorSig = '';
let coopDashQueued = false;
let audioUnlockBound = false;
let audioFocusMuteBound = false;
let coopBossIntroHandoffUntil = 0;
let coopBossIntroHandoffMode = 'none';

function hasLivingAresInSession() {
  if (!state.isPlaying || state.isGameOver || state.inMenu) return false;
  if (state.isCoopMode) {
    const enemies = coopClient.latestWorld?.enemies;
    if (!Array.isArray(enemies)) return false;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || !e.ib || e.dy || e.hp <= 0) continue;
      if (isAresBossConfig(e.k) || isAresBossConfig(CONFIG.ENEMIES?.[e.k])) return true;
    }
    return false;
  }
  const enemies = waveMgr?.enemies;
  if (!Array.isArray(enemies)) return false;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && e.isBoss && !e.dead && !e.destroyed && !e.isDying && e.hp > 0 && isAresBossEntity(e)) {
      return true;
    }
  }
  return false;
}

function hasLivingMirageInSession() {
  if (!state.isPlaying || state.isGameOver || state.inMenu) return false;
  if (state.isCoopMode) {
    const enemies = coopClient.latestWorld?.enemies;
    if (!Array.isArray(enemies)) return false;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || !e.ib || e.dy || e.hp <= 0) continue;
      if (isMirageBossConfig(e.k) || isMirageBossConfig(CONFIG.ENEMIES?.[e.k])) return true;
    }
    return false;
  }
  const enemies = waveMgr?.enemies;
  if (!Array.isArray(enemies)) return false;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && e.isBoss && !e.dead && !e.destroyed && !e.isDying && e.hp > 0 && isMirageBossEntity(e)) {
      return true;
    }
  }
  return false;
}

const BOSS_MUSIC_PRIORITY = {
  ares: 11,
  dreadnought: 10,
  mirage: 9,
  hivemind: 8,
  fallen_overlord: 7,
  fallen_booster: 6,
  alpha: 5,
  beta: 4,
  defender: 3,
  summoner: 2,
  guardian: 1
};

function getBossMusicTrackPriority(trackKey) {
  return BOSS_MUSIC_PRIORITY[trackKey] || 0;
}

function getDesiredBossMusicTrack() {
  if (!state.isPlaying || state.isGameOver || state.inMenu) return null;
  if (aresSpeechMgr.isPlaying && !aresSpeechMgr._entranceCompleteFired) {
    if (aresSpeechMgr.activeProfile === 'mirage' && !hasLivingMirageInSession()) return null;
    if (aresSpeechMgr.activeProfile !== 'mirage' && !hasLivingAresInSession()) return null;
  }
  let bestTrack = null;
  let bestPriority = 0;
  if (state.isCoopMode) {
    const enemies = coopClient.latestWorld?.enemies;
    if (!Array.isArray(enemies)) return null;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || !e.ib || e.dy || e.hp <= 0) continue;
      const track = getBossMusicTrackForConfig(e.k) || getBossMusicTrackForConfig(CONFIG.ENEMIES?.[e.k]);
      const priority = getBossMusicTrackPriority(track);
      if (priority > bestPriority) {
        bestPriority = priority;
        bestTrack = track;
      }
    }
    return bestTrack;
  }
  const enemies = waveMgr?.enemies;
  if (!Array.isArray(enemies)) return null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && e.isBoss && !e.dead && !e.destroyed && !e.isDying && e.hp > 0) {
      const track = getBossMusicTrackForEntity(e);
      const priority = getBossMusicTrackPriority(track);
      if (priority > bestPriority) {
        bestPriority = priority;
        bestTrack = track;
      }
    }
  }
  return bestTrack;
}

function hasActiveBossInSession() {
  if (!state.isPlaying || state.isGameOver || state.inMenu) return false;
  if (state.isCoopMode) {
    const enemies = coopClient.latestWorld?.enemies;
    if (!Array.isArray(enemies)) return false;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e && e.ib && !e.dy && e.hp > 0) return true;
    }
    return false;
  }
  const enemies = waveMgr?.enemies;
  if (!Array.isArray(enemies)) return false;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && e.isBoss && !e.dead && !e.destroyed && !e.isDying && e.hp > 0) return true;
  }
  return false;
}

function getRemainingWaveEnemyCount() {
  if (!state.isPlaying || state.isGameOver || state.inMenu) return 0;
  if (state.isCoopMode) {
    const remaining = Number(coopClient.latestWorld?.remainingEnemies);
    if (Number.isFinite(remaining)) return Math.max(0, Math.floor(remaining));
    const enemies = coopClient.latestWorld?.enemies;
    if (!Array.isArray(enemies)) return 0;
    let count = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.dy || e.hp <= 0) continue;
      count++;
    }
    return count;
  }
  if (typeof waveMgr?.getRemainingEnemyCount === 'function') {
    return Math.max(0, Math.floor(Number(waveMgr.getRemainingEnemyCount()) || 0));
  }
  const enemies = waveMgr?.enemies;
  if (!Array.isArray(enemies)) return 0;
  let count = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && !e.dead && !e.destroyed && !e.isDying && e.hp > 0) {
      count++;
    }
  }
  return count;
}

function syncBossMusicState() {
  const hasBoss = hasActiveBossInSession();
  if (hasBoss) {
    coopBossIntroHandoffUntil = 0;
    coopBossIntroHandoffMode = 'none';
  }
  const hasHandoff = Boolean(
    state.isCoopMode &&
    state.isPlaying &&
    !state.isGameOver &&
    !state.inMenu &&
    coopBossIntroHandoffMode !== 'none' &&
    performance.now() < coopBossIntroHandoffUntil
  );
  const darknessMode = hasLivingMirageInSession()
    ? 'mirage'
    : (hasBoss ? 'boss' : (hasHandoff ? coopBossIntroHandoffMode : 'none'));
  uiMgr?.setBossFightDarkness?.(darknessMode);
  const desiredTrack = getDesiredBossMusicTrack();
  if (desiredTrack) {
    if (!bossMusicMgr.isTrackActive(desiredTrack)) {
      bossMusicMgr.startBossMusic(desiredTrack);
    }
  } else if (bossMusicMgr.shouldPlay) {
    bossMusicMgr.stopBossMusic();
  }

  const wantMenuMusic = Boolean(state.inMenu || state.isExitingToMenu);
  if (wantMenuMusic) {
    if (!menuMusicMgr.shouldPlay) {
      menuMusicMgr.startMenuMusic();
    }
  } else if (menuMusicMgr.shouldPlay) {
    menuMusicMgr.stopMenuMusic();
  }

  const inActiveRun = Boolean(state.isPlaying && !state.isGameOver && !state.inMenu && !state.isExitingToMenu);
  const worldBriefingActive = Boolean(
    state.isCoopMode ? coopClient.latestWorld?.isPreWaveBriefing : waveMgr.isPreWaveBriefing
  );
  if (inActiveRun && overwatchSpeechMgr.isPlaying && !worldBriefingActive) {
    stopOverwatchIntroBriefing();
  }
  const inOverwatchBriefing = Boolean(overwatchSpeechMgr.isPlaying || worldBriefingActive);
  const currentWaveNumber = inActiveRun
    ? (state.isCoopMode ? (coopClient.latestWorld?.wave || 1) : (waveMgr?.waveNumber || 1))
    : 1;
  const bossFadeDuck = (!hasBoss && !bossMusicMgr.shouldPlay && bossMusicMgr.fadeFactor > 0.005)
    ? Math.max(0, 1 - bossMusicMgr.fadeFactor * 1.15)
    : 1.0;
  const wantPostAresMusic = Boolean(
    inActiveRun &&
    state.gameMode === 'story' &&
    currentWaveNumber >= 80 &&
    currentWaveNumber <= 90 &&
    (state.aresBossDefeatedInRun || currentWaveNumber > 80) &&
    !hasBoss &&
    !bossMusicMgr.shouldPlay &&
    !aresSpeechMgr.isPlaying &&
    !inOverwatchBriefing
  );
  postAresMusicMgr.setBossDuckFactor(bossFadeDuck);
  if (wantPostAresMusic) {
    if (!postAresMusicMgr.shouldPlay) {
      postAresMusicMgr.start();
    }
  } else if (postAresMusicMgr.shouldPlay) {
    postAresMusicMgr.stop();
  }
  const postAresSuppress = Boolean(wantPostAresMusic || postAresMusicMgr.fadeFactor > 0.005);
  const suppressed = Boolean(hasBoss || bossMusicMgr.shouldPlay || aresSpeechMgr.isPlaying || inOverwatchBriefing || postAresSuppress);
  combatMusicMgr.setCombatState({
    active: inActiveRun,
    enemyCount: inActiveRun ? getRemainingWaveEnemyCount() : 0,
    waveNumber: currentWaveNumber,
    suppressed,
    bossDuckFactor: bossFadeDuck
  });
}

function startOverwatchIntroBriefing({ startAtElapsedSec = 0, includeSquadBanter = true } = {}) {
  state.preWaveBriefingStage = 'overwatch';
  const canSkip = !state.isCoopMode || Boolean(coopClient.selfState?.isHost);
  uiMgr?.setSubtitleSkipAction(() => {
    if (!state.isPlaying || state.isGameOver || state.inMenu) return;
    if (state.isCoopMode) {
      coopClient.skipOverwatch();
      stopOverwatchIntroBriefing();
    } else {
      overwatchSpeechMgr.skip();
    }
  }, canSkip);

  overwatchSpeechMgr.startBriefing({
    startAtElapsedSec,
    includeSquadBanter,
    onStageChange: (stageKey) => {
      state.preWaveBriefingStage = stageKey || 'overwatch';
    },
    onSpeakerChange: (speaker) => uiMgr?.setAresSubtitleSpeaker?.(speaker, 'overwatch'),
    onSubtitleChange: (text) => uiMgr?.setAresSubtitle?.(text, null, 'overwatch'),
    onComplete: () => {
      state.preWaveBriefingStage = 'overwatch';
      uiMgr?.setSubtitleSkipAction?.(null, false);
      if (state.isPlaying && !state.isGameOver && !state.inMenu) {
        if (state.isCoopMode) {
          if (coopClient.selfState?.isHost) {
            coopClient.completeBriefing();
          }
        } else {
          waveMgr.completePreWaveBriefing(true);
        }
      }
      syncBossMusicState();
    }
  });
  syncBossMusicState();
}

function stopOverwatchIntroBriefing() {
  overwatchSpeechMgr.stop({ silent: true });
  state.preWaveBriefingStage = 'overwatch';
  uiMgr?.setSubtitleSkipAction?.(null, false);
  uiMgr?.setAresSubtitle?.('');
}

function startAresEntranceSpeech({ profile = 'ares', startAtElapsedSec = 0, onEntranceComplete = null } = {}) {
  stopOverwatchIntroBriefing();
  coopBossIntroHandoffUntil = 0;
  coopBossIntroHandoffMode = 'none';
  uiMgr?.setSubtitleSkipAction?.(null, false);
  aresSpeechMgr.startEntranceSpeech({
    profile,
    startAtElapsedSec,
    onVignetteChange: (mode) => uiMgr?.setAresSpeechVignette?.(mode),
    onSpeakerChange: (speaker) => uiMgr?.setAresSubtitleSpeaker?.(speaker, 'boss'),
    onSubtitleChange: (text) => uiMgr?.setAresSubtitle?.(text, null, 'boss'),
    onDuckChange: (duck) => bossMusicMgr.setSpeechDucking(duck),
    onEntranceComplete
  });
}

function stopAresEntranceSpeech() {
  coopBossIntroHandoffUntil = 0;
  coopBossIntroHandoffMode = 'none';
  aresSpeechMgr.stop();
}

async function initGame() {
  installDevToolsGuard();
  window.__faloBootStarting = true;
  window.__faloLoadingScreen?.setProgress(68, 'Loading profile...');
  try {
    menuMusicMgr.setMusicVolume(normalizeMusicVolume(storageMgr.data?.settings?.musicVolume));
  } catch (earlyAudioErr) {
    console.warn('[BOOT] Early menu music init deferred:', earlyAudioErr);
  }
  try {
    const initialLoadPromise = storageMgr.loadSaveData().catch((err) => {
      console.warn('[BOOT] Initial save load failed, continuing with local data:', err);
      return storageMgr.data;
    });
    let bootLoadTimer = null;
    await Promise.race([
      initialLoadPromise,
      new Promise((resolve) => {
        bootLoadTimer = setTimeout(resolve, 1500);
      })
    ]).finally(() => {
      if (bootLoadTimer !== null) clearTimeout(bootLoadTimer);
    });
    window.__faloLoadingScreen?.setProgress(86, 'Preparing interface...');

    storageMgr.syncCustomTanksRegistry();
    unloadGame();

  uiMgr = new UIManager(
    storageMgr,
    canvasMgr,
    startRun,
    restartRun,
    setActiveChassis,
    returnToMenu
  );
  waveMgr.storage = storageMgr;
  waveMgr.onEnemyGlossaryMilestone = ({ stage, enemyName, reward }) => {
    const upperName = String(enemyName || 'Enemy').toUpperCase();
    if (stage === 'sighted') {
      uiMgr?.showToast(`${upperName} SIGHTED — SILHOUETTE LOGGED`);
    } else if (stage === 'identified') {
      uiMgr?.showToast(`${upperName} IDENTIFIED — INTEL UNLOCKED`);
    } else if (stage === 'mastered') {
      uiMgr?.showToast(`${upperName} MASTERED — ${reward.perkSummary.toUpperCase()} ACTIVE`);
    }
  };
  waveMgr.onEnemyGlossaryProgress = () => {
    if (uiMgr?.enemyGlossaryModal?.classList.contains('active')) uiMgr.enemyGlossary.render();
  };
  waveMgr.onAchievementsUnlocked = handleAchievementsUnlocked;
  storageMgr.onAchievementsUnlocked = handleAchievementsUnlocked;
  waveMgr.onRareShapeDestroyed = (shape, killerEntry, isAlly = false, mutation = null, isCrasher = false) => {
    const mutKey = mutation ?? shape?.mutation ?? null;
    const crasherFlag = Boolean(isCrasher || shape?.isCrasher);
    const msg = formatRareShapeDestroyToast(shape?.type, Boolean(isAlly), mutKey, crasherFlag);
    if (msg) uiMgr?.showToast(msg, mutKey ? 2400 : 1250);
  };
  waveMgr.onPlayerAccountXp = (payload) => {
    if (!payload || state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;
    if (!player || player.dead || player.destroyed || player.isDying || player.isDowned || player.hp <= 0) return;
    let xpGain = 0;
    if (payload.kind === 'shape') {
      xpGain = getShapeAccountXp(payload.shape || payload.shapeType, payload.mutation, payload.shapeXp);
    } else if (payload.kind === 'boss') {
      xpGain = getEnemyAccountXp(payload.enemy || payload.enemyXp, true);
    } else if (payload.kind === 'enemy') {
      xpGain = getEnemyAccountXp(payload.enemy || payload.enemyXp, false);
    }
    if (xpGain <= 0) return;
    const result = storageMgr.addAccountXp(xpGain);
    uiMgr?.syncAccountLevelUI?.();
    if (result?.newlyUnlockedAchievements?.length) {
      handleAchievementsUnlocked(result.newlyUnlockedAchievements);
    }
    if (result?.leveledUp) {
      uiMgr?.showAccountLevelUpPopup?.(result.oldLevel, result.newLevel);
    }
  };
  waveMgr.onEnemyBurningDeath = (enemy, clipIndex, duration) => {
    if (!enemy || state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;
    tankBurningAudioMgr.playTankBurning({
      clipIndex,
      duration,
      x: enemy.x,
      y: enemy.y,
      getPosition: () => ({ x: enemy.x, y: enemy.y }),
      listenerX: Number.isFinite(player?.x) ? player.x : camera?.x,
      listenerY: Number.isFinite(player?.y) ? player.y : camera?.y
    });
  };
  waveMgr.onAmmoRackExplosion = (unit) => {
    if (!unit || state.isCoopMode || state.inMenu) return;
    explosionAudioMgr.playExplosion({
      x: unit.x,
      y: unit.y,
      listenerX: Number.isFinite(player?.x) ? player.x : camera?.x,
      listenerY: Number.isFinite(player?.y) ? player.y : camera?.y
    });
    if (state.isPlaying && !state.isGameOver && !unit.isAlly) {
      handleAchievementsUnlocked(storageMgr.recordAchievementAmmoRack?.());
    }
  };
  const initialMusicVolume = normalizeMusicVolume(storageMgr.data?.settings?.musicVolume);
  const initialSfxVolume = normalizeSfxVolume(storageMgr.data?.settings?.sfxVolume);
  bossMusicMgr.setMusicVolume(initialMusicVolume);
  combatMusicMgr.setMusicVolume(initialMusicVolume);
  menuMusicMgr.setMusicVolume(initialMusicVolume);
  postAresMusicMgr.setMusicVolume(initialMusicVolume);
  aresSpeechMgr.setSfxVolume(initialSfxVolume);
  overwatchSpeechMgr.setSfxVolume(initialSfxVolume);
  tankBurningAudioMgr.setSfxVolume(initialSfxVolume);
  explosionAudioMgr.setSfxVolume(initialSfxVolume);
  rainWeatherAudioMgr.setSfxVolume(initialSfxVolume);
  if (!audioFocusMuteBound && typeof window !== 'undefined') {
    audioFocusMuteBound = true;
    installAudioFocusMuteHandlers([
      bossMusicMgr,
      combatMusicMgr,
      menuMusicMgr,
      postAresMusicMgr,
      aresSpeechMgr,
      overwatchSpeechMgr,
      tankBurningAudioMgr,
      explosionAudioMgr,
      rainWeatherAudioMgr
    ]);
  }
  if (!audioUnlockBound && typeof window !== 'undefined') {
    audioUnlockBound = true;
    const handlePreUnlock = () => {
      // Zero-network AudioContext resumes (never block streaming HTTP slots)
      combatMusicMgr.unlock();
      tankBurningAudioMgr.unlock();
      explosionAudioMgr.unlock();
      rainWeatherAudioMgr.unlock();

      // Only prime/unlock streaming HTMLAudio managers that are active or relevant now
      if (state.inMenu || menuMusicMgr.shouldPlay) {
        menuMusicMgr.unlock();
      }
      if (bossMusicMgr.shouldPlay) {
        bossMusicMgr.unlock();
      }
      if (postAresMusicMgr.shouldPlay) {
        postAresMusicMgr.unlock();
      }
      if (!state.inMenu || state.isPlaying || overwatchSpeechMgr.isPlaying) {
        overwatchSpeechMgr.unlock(true);
      }
      if (!state.inMenu || state.isPlaying || aresSpeechMgr.isPlaying) {
        aresSpeechMgr.unlock();
      }

      if (
        aresSpeechMgr._audioUnlocked &&
        overwatchSpeechMgr._audioUnlocked &&
        tankBurningAudioMgr._audioUnlocked &&
        explosionAudioMgr._audioUnlocked &&
        rainWeatherAudioMgr._audioUnlocked &&
        bossMusicMgr._audioUnlocked &&
        combatMusicMgr._audioUnlocked &&
        menuMusicMgr._audioUnlocked
      ) {
        window.removeEventListener('pointerdown', handlePreUnlock, true);
        window.removeEventListener('keydown', handlePreUnlock, true);
        window.removeEventListener('touchstart', handlePreUnlock, true);
      }
    };
    window.addEventListener('pointerdown', handlePreUnlock, { passive: true, capture: true });
    window.addEventListener('keydown', handlePreUnlock, { passive: true, capture: true });
    window.addEventListener('touchstart', handlePreUnlock, { passive: true, capture: true });
  }

  waveMgr.onAresEntranceStart = (_archetype, profile = 'ares') => {
    if (!state.isCoopMode && state.gameMode === 'endless') {
      waveMgr.completeAresEntrance();
      return;
    }
    if (bossMusicMgr.shouldPlay) {
      bossMusicMgr.stopBossMusic();
    }
    startAresEntranceSpeech({
      profile,
      onEntranceComplete: () => {
        if (!state.isCoopMode && state.isPlaying && !state.isGameOver && !state.inMenu) {
          waveMgr.completeAresEntrance();
        }
      }
    });
  };
  waveMgr.onStoryVictory = (clearedWave) => {
    if (state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;
    triggerStoryVictory(clearedWave);
  };
  waveMgr.onAresEntranceCancelled = () => {
    stopAresEntranceSpeech();
  };
  waveMgr.onAresEntranceTimeout = () => {
    aresSpeechMgr.completeEntranceNow();
  };

  waveMgr.onBossSpawned = (boss) => {
    const isMirage = isMirageBossEntity(boss);
    uiMgr?.setBossFightDarkness?.(isMirage ? 'mirage' : 'boss');
    const fullName = boss?.config?.fullName || boss?.config?.name || 'Guardian of the Pentagons';
    uiMgr?.showBossNotification(`${fullName} has spawned!`);
    const track = getBossMusicTrackForEntity(boss);
    const activePriority = bossMusicMgr.shouldPlay ? getBossMusicTrackPriority(bossMusicMgr.activeTrackKey) : 0;
    if (track && getBossMusicTrackPriority(track) >= activePriority) {
      bossMusicMgr.startBossMusic(track, { restart: !bossMusicMgr.isTrackActive(track) });
    }
  };
  waveMgr.onBossDefeated = (boss, killerInfo) => {
    const fullName = boss?.config?.fullName || boss?.config?.name || 'Guardian of the Pentagons';
    const shortName = boss?.config?.name || 'Guardian';
    const killerName = killerInfo?.name || storageMgr.data.playerName || 'Player';
    const personalMsg = killerInfo?.isPlayer ? `You've killed ${shortName}` : '';
    uiMgr?.showBossNotification(`The ${fullName} has been defeated by ${killerName}!`, personalMsg);
    if (isAresBossEntity(boss)) {
      handleAchievementsUnlocked(storageMgr.recordAchievementAresDefeat?.());
      if (!state.isCoopMode && state.gameMode === 'story') {
        state.aresBossDefeatedInRun = true;
      }
    }
    if (getBossMusicTrackForEntity(boss) || isAresBossEntity(boss)) {
      syncBossMusicState();
    }
    if (
      (isAresBossEntity(boss) && aresSpeechMgr.activeProfile === 'ares' && getDesiredBossMusicTrack() !== 'ares') ||
      (isMirageBossEntity(boss) && aresSpeechMgr.activeProfile === 'mirage' && getDesiredBossMusicTrack() !== 'mirage')
    ) {
      stopAresEntranceSpeech();
    }
  };
  waveMgr.onWaveStarted = (waveNumber) => {
    if (state.isCoopMode || state.inMenu || state.isGameOver) return;
    handleAchievementsUnlocked(storageMgr.recordAchievementWave?.(waveNumber));
  };
  waveMgr.onAllyRespawned = (respawnedAllies) => {
    if (!respawnedAllies || respawnedAllies.length === 0) return;
    const names = respawnedAllies.map(a => String(a.name || 'Ally').toUpperCase()).join(', ');
    uiMgr?.showToast(`${names} REJOINED THE SQUAD!`);
  };
  waveMgr.autoSkipWave = Boolean(storageMgr.data?.settings?.autoSkipWave);
  waveMgr.onWaveSkipped = (skippedWave) => {
    uiMgr?.showToast(`WAVE ${skippedWave} SKIPPED`);
    handleAchievementsUnlocked(storageMgr.recordAchievementWaveSkipped?.());
  };
  uiMgr.setWaveSkipAction(() => {
    if (state.isCoopMode || state.inMenu || state.isGameOver) return;
    waveMgr.skipWave(player);
  });

  mobileControls = new MobileControls({
    onToggleAutoFire: toggleAutoFire,
    onToggleAutoSpin: toggleAutoSpin,
    onToggleOverride: toggleOverride,
    onCycleAimAssist: cycleMobileAimAssist,
    onConfirmSelfDestruct: selfDestructPlayer,
    onDash: triggerPlayerDash
  });
  mobileControls.setSettings(storageMgr.data.settings);
  const applyMobileQualityTier = (tier) => {
    const clamped = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    canvasMgr?.setMobileQualityTier?.(clamped);
    tankTracks?.setMobileQualityTier?.(clamped);
    exhaustSmoke?.setMobileQualityTier?.(clamped);
    muzzleFlashes?.setMobileQualityTier?.(clamped);
    waveMgr?.setMobileQualityTier?.(clamped);
  };
  const syncSubsystemsMobileMode = (isMobile) => {
    const flag = Boolean(isMobile);
    const initialTier = (flag && detectLowEndMobileDevice()) ? 1 : 0;
    canvasMgr?.setMobileMode?.(flag);
    tankTracks?.setMobileMode?.(flag);
    exhaustSmoke?.setMobileMode?.(flag);
    muzzleFlashes?.setMobileMode?.(flag);
    waveMgr?.setMobileMode?.(flag);
    coopClient?.setMobileMode?.(flag);
    applyMobileQualityTier(initialTier);
  };
  syncSubsystemsMobileMode(mobileControls.isMobile);
  window.addEventListener('falo:devicemodechange', (e) => {
    if (e?.detail && typeof e.detail.isMobile === 'boolean') {
      syncSubsystemsMobileMode(e.detail.isMobile);
    }
  });
  uiMgr.onSettingsApplied = (settings) => {
    mobileControls?.setSettings(settings);
    if (waveMgr) {
      waveMgr.autoSkipWave = Boolean(settings?.autoSkipWave);
    }
    const vol = normalizeMusicVolume(settings?.musicVolume);
    const sfxVol = normalizeSfxVolume(settings?.sfxVolume);
    bossMusicMgr.setMusicVolume(vol);
    combatMusicMgr.setMusicVolume(vol);
    menuMusicMgr.setMusicVolume(vol);
    postAresMusicMgr.setMusicVolume(vol);
    aresSpeechMgr.setSfxVolume(sfxVol);
    overwatchSpeechMgr.setSfxVolume(sfxVol);
    tankBurningAudioMgr.setSfxVolume(sfxVol);
    explosionAudioMgr.setSfxVolume(sfxVol);
    rainWeatherAudioMgr.setSfxVolume(sfxVol);
  };

  setupInputs();
  populateAdminChassisSelect(uiMgr);
  populateAdminAllyChassisSelect(uiMgr);
  populateAdminShapeSelect(uiMgr);
  populateAdminEnemySelect(uiMgr);
  setupAdminPanelListeners({
    state,
    player,
    waveMgr,
    storageMgr,
    uiMgr,
    coopClient,
    setActiveChassis,
    addXP,
    getSkillPointsEarnedUpToLevel,
    applyCrewAndStatModifiers,
    checkEvolutionProgression,
    handleStatUpgrade
  });

  coopLobbyUI = new CoopLobbyUI(uiMgr, coopClient);
  uiMgr.coopLobbyUI = coopLobbyUI;
  coopLobbyUI.refreshPilotHeader();
  uiMgr.onOpenCoopLobby = () => {
    if (coopLobbyUI) coopLobbyUI.open();
  };
  uiMgr.onCoopProfileSync = () => {
    coopLobbyUI?.refreshPilotHeader();
    if (coopClient?.connected && (coopClient.room || coopLobbyUI?.currentRoom) && coopLobbyUI) {
      coopClient.updateProfile(coopLobbyUI.getLocalProfile());
    }
  };
  uiMgr.onAdminPanelOpened = () => {
    coopLastAdminSyncSig = '';
    storageMgr.syncCustomTanksRegistry();
    populateAdminChassisSelect(uiMgr);
    populateAdminAllyChassisSelect(uiMgr);
  };
  uiMgr.onCustomTanksChanged = () => {
    populateAdminChassisSelect(uiMgr);
    populateAdminAllyChassisSelect(uiMgr);
    if (state.isPlaying && !state.inMenu && !state.isGameOver) {
      checkEvolutionProgression();
    }
  };

  coopClient.onOpen = () => {
    coopLobbyUI?.setConnectionState('online');
  };
  coopClient.onClose = () => {
    coopLobbyUI?.setConnectionState('offline');
    if (state.isCoopMode && (state.isPlaying || state.isGameOver) && !state.inMenu) {
      uiMgr?.showToast('DISCONNECTED FROM CO-OP SERVER');
      state.isCoopMode = false;
      coopClient.resetWorldState();
      returnToMenu('menu');
    }
  };
  coopClient.onWelcome = (msg) => {
    coopLobbyUI?.setSelfId(msg.clientId);
    coopLobbyUI?.setRooms(msg.rooms || []);
  };
  coopClient.onRoomList = (rooms) => {
    coopLobbyUI?.setRooms(rooms);
  };
  coopClient.onRoomJoined = (msg) => {
    coopLobbyUI?.setSelfId(msg.selfId);
    coopLobbyUI?.setCurrentRoom(msg.room);
  };
  coopClient.onRoomState = (msg) => {
    coopLobbyUI?.setCurrentRoom(msg.room);
  };
  coopClient.onLeftRoom = () => {
    coopLobbyUI?.setCurrentRoom(null);
  };
  coopClient.onError = (message) => {
    coopLobbyUI?.setStatus(message, true);
    if (state.isCoopMode && !state.inMenu) {
      uiMgr?.showToast(message);
    }
  };
  coopClient.onMatchStarted = (msg) => {
    enterCoopMatch(msg);
  };
  coopClient.onSnapshot = (msg) => {
    handleCoopSnapshot(msg);
  };
  coopClient.onRoomReturnedStaging = (msg) => {
    handleCoopReturnedToStaging(msg);
  };
  coopClient.onGameOver = (msg) => {
    handleCoopGameOver(msg);
  };

  uiMgr.getIsGameActive = () => (state.isPlaying && !state.inMenu);
  uiMgr.getCurrentWave = () => (state.isCoopMode ? (coopClient.latestWorld?.wave || 1) : (waveMgr ? waveMgr.waveNumber : 1));
  uiMgr.getAllyEvolutionContext = () => {
    if (state.isCoopMode) {
      const world = coopClient.latestWorld;
      const rawAllies = Array.isArray(world?.allies) ? world.allies : [];
      return {
        isCoop: true,
        waveNumber: world?.wave || 1,
        unlockedChassis: coopClient.hostUnlockedChassis || ['basic'],
        allies: rawAllies.map((a, idx) => ({
          id: String(a.id ?? idx),
          name: a.name || `Ally ${idx + 1}`,
          level: a.lvl || 1,
          activeChassis: a.ch || 'basic',
          orderedEvolution: a.oe || null,
          fillColor: a.fc || '#00b2e1',
          strokeColor: a.sc || null,
          isDead: Boolean(a.dead || a.dy),
          isDowned: Boolean(a.dn),
          respawnAtWave: a.respW || null
        }))
      };
    }
    const rawAllies = Array.isArray(waveMgr?.allies) ? waveMgr.allies : [];
    return {
      isCoop: false,
      waveNumber: waveMgr?.waveNumber || 1,
      unlockedChassis: storageMgr?.data?.unlockedChassis || ['basic'],
      allies: rawAllies.map((a, idx) => ({
        id: String(a.unitId ?? a.id ?? idx),
        name: a.name || `Ally ${idx + 1}`,
        level: a.level || 1,
        activeChassis: a.activeChassis || 'basic',
        orderedEvolution: a.orderedEvolution || null,
        fillColor: a.fillColor || '#00b2e1',
        strokeColor: a.strokeColor || null,
        isDead: Boolean(a.dead || a.destroyed || a.isDying),
        isDowned: Boolean(a.isDowned),
        respawnAtWave: a.respawnAtWave || null
      }))
    };
  };
  uiMgr.onOrderAllyEvolution = (allyId, chassisKey) => {
    orderAllyEvolution(allyId, chassisKey);
  };
  uiMgr.onColorChangeCallback = () => {
    applyCrewAndStatModifiers();
    coopLobbyUI?.refreshPilotHeader();
    if (coopClient?.connected && (coopClient.room || coopLobbyUI?.currentRoom) && coopLobbyUI) {
      coopClient.updateProfile(coopLobbyUI.getLocalProfile());
    }
  };
  uiMgr.onBeforeDeploy = () => {
    if (mobileControls && mobileControls.isMobile) {
      mobileControls.requestFullscreenSafe();
    }
  };
  uiMgr.onDeployCustomTank = (chassisKey) => {
    storageMgr.syncCustomTanksRegistry();
    if (!chassisKey || !CONFIG.CHASSIS[chassisKey]) return;
    populateAdminChassisSelect(uiMgr);
    populateAdminAllyChassisSelect(uiMgr);
    if (state.isPlaying && !state.inMenu && !state.isGameOver && !state.isCoopMode) {
      setActiveChassis(chassisKey);
      const cname = CONFIG.CHASSIS[chassisKey]?.name || chassisKey;
      uiMgr.showToast(`DEPLOYED CUSTOM TANK: ${cname.toUpperCase()}`);
      return;
    }
    if (state.isCoopMode || coopClient.room) {
      coopClient.leaveRoom();
      coopLobbyUI?.setCurrentRoom(null);
    }
    state.isCoopMode = false;
    loadAndStartGame(chassisKey);
  };

    let lastRealtimeToastAt = 0;
    storageMgr.onDataChanged = (newData, _isCloud, meta) => {
      storageMgr.syncCustomTanksRegistry();
      populateAdminChassisSelect(uiMgr);
      populateAdminAllyChassisSelect(uiMgr);
      applyCrewAndStatModifiers();
      if (waveMgr) {
        waveMgr.autoSkipWave = Boolean(newData?.settings?.autoSkipWave);
      }
      mobileControls?.setSettings?.(newData?.settings);
      const vol = normalizeMusicVolume(newData?.settings?.musicVolume);
      const sfxVol = normalizeSfxVolume(newData?.settings?.sfxVolume);
      bossMusicMgr.setMusicVolume(vol);
      combatMusicMgr.setMusicVolume(vol);
      menuMusicMgr.setMusicVolume(vol);
      postAresMusicMgr.setMusicVolume(vol);
      aresSpeechMgr.setSfxVolume(sfxVol);
      overwatchSpeechMgr.setSfxVolume(sfxVol);
      tankBurningAudioMgr.setSfxVolume(sfxVol);
      explosionAudioMgr.setSfxVolume(sfxVol);
      rainWeatherAudioMgr.setSfxVolume(sfxVol);
      if (state.inMenu && newData && newData.activeChassis) {
        setActiveChassis(newData.activeChassis);
      }
      if (uiMgr) {
        uiMgr.updateAuthStatusDisplay?.(storageMgr.currentUser?.email || null);
        uiMgr.syncAdminAccessUI?.();
        uiMgr.refreshAllUIFromStorage();
        if (meta?.source === 'realtime') {
          const now = Date.now();
          if (now - lastRealtimeToastAt > 3000) {
            lastRealtimeToastAt = now;
            uiMgr.showToast('CLOUD SAVE SYNCED');
          }
        }
        if (state.inMenu && !state.isPlaying && !state.isExitingToMenu) {
          setTimeout(() => uiMgr?.checkAndShowDailyRewardsPopup?.(), 260);
        }
      }
      coopLobbyUI?.refreshPilotHeader();
      if (coopClient?.connected && (coopClient.room || coopLobbyUI?.currentRoom) && coopLobbyUI) {
        coopClient.updateProfile(coopLobbyUI.getLocalProfile());
      }
    };

    storageMgr.onAdminAccessChanged = () => {
      uiMgr?.syncAdminAccessUI?.();
    };

    uiMgr.showMainMenu();
    window.__faloBooted = true;
    try {
      sessionStorage.removeItem('FALO_BOOT_AUTO_RELOAD_AT');
      sessionStorage.removeItem('FALO_BOOT_RECOVERY_V2');
    } catch (_) {}
    try {
      if (!menuMusicMgr.shouldPlay) {
        menuMusicMgr.startMenuMusic({ restart: false, fadeDuration: 0.35 });
      }
    } catch (audioErr) {
      console.warn('[BOOT] Menu music init deferred:', audioErr);
    }
    window.__faloLoadingScreen?.finish();
    setTimeout(() => {
      if (state.inMenu && !state.isPlaying && !state.isExitingToMenu) {
        uiMgr?.checkAndShowDailyRewardsPopup?.();
      }
    }, 320);
    const now = performance.now();
    state.lastFrameTime = now;
    state.lastCapTime = now;
    requestAnimationFrame(gameLoop);
  } catch (err) {
    console.error('[BOOT] Failed during initGame:', err);
    window.__faloLoadingScreen?.finish();
  }
}

function unloadGame() {
  clearTimeout(exitTransitionTimeout);
  exitTransitionTimeout = null;
  state.inMenu = true;
  state.isExitingToMenu = false;
  state.isPlaying = false;
  state.playTimeSec = 0;
  state.isGameOver = false;
  state.waveAtmosphere = 0;
  resetRainPuddles();
  activeCanvasBlurPx = 0;
  storageMgr?.flushPlayTime?.();
  state.isCoopMode = false;
  state.coopSelfId = null;
  coopLastUiSyncSig = '';
  coopLastAdminSyncSig = '';
  coopLastSpectatorSig = '';
  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) restartBtn.textContent = 'REDEPLOY';

  if (mobileControls) {
    mobileControls.setInGameVisible(false);
  }

  stopOverwatchIntroBriefing();
  stopAresEntranceSpeech();
  uiMgr?.setBossFightDarkness?.(false);
  state.aresBossDefeatedInRun = false;
  bossMusicMgr.stopBossMusic();
  combatMusicMgr.stop();
  postAresMusicMgr.stop({ immediate: true, resetTime: true });
  tankBurningAudioMgr.stopAll();
  explosionAudioMgr.stopAll();
  rainWeatherAudioMgr.stop({ immediate: true });
  waveMgr.clearAll();
  tankTracks.clear();
  exhaustSmoke.clear();
  muzzleFlashes.clear();
  canvasMgr.releaseShadowBuffers();
  weaponSys.projectiles = [];
  weaponSys.drones = [];
  weaponSys.activeDroneCount = 0;
  weaponSys.heat = 0;
  weaponSys.energy = weaponSys.maxEnergy || 100;

  player.x = 0;
  player.y = 0;
  player.vx = 0;
  player.vy = 0;
  player.hp = CONFIG.PLAYER.baseMaxHp;
  player.maxHp = CONFIG.PLAYER.baseMaxHp;
  player.isDying = false;
  player.deathTimer = 0;
  player.iFrameTimer = 0;
  player.flashTimer = 0;
  player.flashCooldown = 0;
  player.dashTimer = 0;
  player.outerArmorTime = 0;
  state.outerArmorTime = 0;
  player.isSpawning = false;
  player.spawnTimer = 0;
  player.spawnScale = 1.0;
  player.spawnAlpha = 1.0;
  player.cloakAlpha = 1.0;
  player.sonarTimer = 0;
  player.lastAttacker = null;
  player.lastAttackerTimer = 0;
  player.isDowned = false;
  player.downedTimer = 0;
  player.reviveProgress = 0;
  player.isBeingRevived = false;
  player.activeReviveTargetName = '';
  player.activeReviveProgress = 0;

  camera.x = 0;
  camera.y = 0;
  camera.zoom = CONFIG.CAMERA.defaultZoom;
  camera.targetZoom = CONFIG.CAMERA.defaultZoom;
  camera.spawnZoomTimer = 0;
  camera.exitZoomTimer = 0;
  camera.isScoping = false;
  camera.scopeX = 0;
  camera.scopeY = 0;

  if (canvasMgr) {
    if (canvasMgr.canvas) {
      lastAppliedCanvasFilter = '';
      canvasMgr.canvas.style.filter = '';
      canvasMgr.canvas.classList.add('hidden');
    }
    canvasMgr.clear();
  }

  closeCoopChatBox(true);
  clearCoopChatHistory(true);
  if (uiMgr) {
    uiMgr.hideInGameHUD();
    if (uiMgr.adminModal && !uiMgr.adminModal.classList.contains('hidden')) {
      uiMgr.hideAdminPanel();
    }
  }
  if (hudUpdater) {
    hudUpdater.resetMotion();
  }
}

function returnToMenu(destination = 'menu') {
  if (state.isCoopMode || coopClient.room) {
    coopClient.leaveRoom();
    coopLobbyUI?.setCurrentRoom(null);
  }
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  const hasVisibleArena = Boolean(
    canvasMgr?.canvas && !canvasMgr.canvas.classList.contains('hidden')
  );
  const comingFromRun = !state.inMenu && (state.isPlaying || state.isGameOver || hasVisibleArena);

  if (!comingFromRun || reducedMotion) {
    unloadGame();
    if (uiMgr) {
      uiMgr.showMainMenu({ animateEntrance: false });
      if (destination === 'armory') {
        uiMgr.showArmory();
      }
    }
    menuMusicMgr.startMenuMusic();
    return;
  }

  state.isExitingToMenu = true;
  stopOverwatchIntroBriefing();
  stopAresEntranceSpeech();
  uiMgr?.setBossFightDarkness?.(false);
  state.aresBossDefeatedInRun = false;
  bossMusicMgr.stopBossMusic();
  combatMusicMgr.stop();
  postAresMusicMgr.stop({ resetTime: true });
  tankBurningAudioMgr.stopAll();
  explosionAudioMgr.stopAll();
  rainWeatherAudioMgr.stop();
  menuMusicMgr.startMenuMusic();

  clearTimeout(exitTransitionTimeout);
  camera.spawnZoomTimer = 0;
  camera.exitZoomDuration = 0.56;
  camera.exitZoomTimer = camera.exitZoomDuration;
  camera.exitZoomStart = camera.zoom;
  camera.exitZoomEnd = Math.max(0.18, camera.zoom * 0.42);

  if (uiMgr) {
    uiMgr.hideInGameHUD();
    if (destination === 'armory') {
      uiMgr.showArmory();
    } else {
      uiMgr.showMainMenu({ animateEntrance: true });
    }
  }

  exitTransitionTimeout = setTimeout(() => {
    exitTransitionTimeout = null;
    unloadGame();
    if (uiMgr && destination === 'armory') {
      uiMgr.showMainMenu({ animateEntrance: false });
    }
  }, 560);
}

function startRun(mode = 'story') {
  if (state.isCoopMode || coopClient.room) {
    coopClient.leaveRoom();
    coopLobbyUI?.setCurrentRoom(null);
  }
  state.isCoopMode = false;
  state.gameMode = mode === 'endless' ? 'endless' : 'story';
  loadAndStartGame();
}

function restartRun() {
  if (state.isCoopMode) {
    coopClient.returnToStaging();
    return;
  }
  loadAndStartGame();
}

function loadAndStartGame(initialChassis = 'basic') {
  clearTimeout(exitTransitionTimeout);
  exitTransitionTimeout = null;
  camera.exitZoomTimer = 0;
  if (canvasMgr && canvasMgr.canvas) {
    canvasMgr.canvas.classList.remove('hidden');
  }
  state.inMenu = false;
  state.isExitingToMenu = false;
  state.isPlaying = true;
  state.playTimeSec = 0;
  state.waveAtmosphere = 0;
  resetRainPuddles();
  activeCanvasBlurPx = 0;
  state.aresBossDefeatedInRun = false;
  postAresMusicMgr.stop({ immediate: true, resetTime: true });
  menuMusicMgr.stopMenuMusic();
  combatMusicMgr.unlock();
  if (state.gameMode === 'story') {
    overwatchSpeechMgr.unlock(true);
  }
  state.isGameOver = false;
  state.autoFire = false;
  state.autoSpin = false;
  state.overrideAuto = false;
  state.dashRequested = false;

  const resolvedStartChassis = (initialChassis && CONFIG.CHASSIS[initialChassis]) ? initialChassis : 'basic';
  const startCfg = CONFIG.CHASSIS[resolvedStartChassis] || CONFIG.CHASSIS.basic;
  const startLevel = (resolvedStartChassis !== 'basic' && startCfg?.isCustomTank)
    ? Math.max(1, Math.min(60, Number(startCfg.reqLevel) || 1))
    : 1;

  state.level = startLevel;
  state.xp = 0;
  state.xpToNext = getXPRequiredForLevel(startLevel);
  state.statPoints = startLevel > 1 ? getSkillPointsEarnedUpToLevel(startLevel) : 0;
  state.lastEvolvedMilestone = startLevel > 1 ? getCurrentMilestone(startLevel) : 0;
  state.ignoredMilestone = 0;

  Object.keys(state.stats).forEach(k => state.stats[k] = 0);

  player.x = 0;
  player.y = 0;
  player.vx = 0;
  player.vy = 0;
  player.hp = CONFIG.PLAYER.baseMaxHp;
  player.maxHp = CONFIG.PLAYER.baseMaxHp;
  player.iFrameTimer = 0;
  player.flashTimer = 0;
  player.flashCooldown = 0;
  player.dashTimer = 0;
  player.dashDuration = 0.45;
  player.outerArmorTime = 0;
  state.outerArmorTime = 0;
  player.isDying = false;
  player.deathTimer = 0;
  player.deathScale = 1.0;
  player.deathAlpha = 1.0;
  player.isSpawning = false;
  player.spawnTimer = 0;
  player.spawnScale = 1.0;
  player.spawnAlpha = 1.0;
  player.cloakAlpha = 1.0;
  player.sonarTimer = 0;
  player.stealthHitCount = 0;
  player.customPartStates = {};
  player.lastAttacker = null;
  player.lastAttackerTimer = 0;
  player.isDowned = false;
  player.downedTimer = 0;
  player.reviveProgress = 0;
  player.isBeingRevived = false;
  player.activeReviveTargetName = '';
  player.activeReviveProgress = 0;

  camera.x = 0;
  camera.y = 0;
  camera.isScoping = false;
  camera.scopeX = 0;
  camera.scopeY = 0;

  setActiveChassis(resolvedStartChassis);
  applyCrewAndStatModifiers();

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  if (reducedMotion) {
    camera.spawnZoomTimer = 0;
    camera.zoom = camera.targetZoom;
  } else {
    camera.spawnZoomDuration = 0.72;
    camera.spawnZoomTimer = camera.spawnZoomDuration;
    camera.spawnZoomStart = camera.targetZoom * 0.42;
    camera.zoom = camera.spawnZoomStart;
    player.isSpawning = true;
    player.spawnTimer = 0;
    player.spawnDuration = 0.48;
    player.spawnScale = 0.35;
    player.spawnAlpha = 0.25;
  }

  player.name = storageMgr.data.playerName || 'Player';
  waveMgr.score = 0;
  state.lastAnnouncedGraceWave = 0;
  state.lastAnnouncedUpgradeWave = 0;
  state.squadStance = 'AUTO';
  state.squadHudMinimized = false;
  waveMgr.clearAll();
  waveMgr.setGameMode(state.gameMode);
  randomizeTerrainSeed();
  tankTracks.clear();
  exhaustSmoke.clear();
  muzzleFlashes.clear();
  setTimeout(() => {
    if (state.isPlaying && !state.inMenu) {
      tankBurningAudioMgr.preload();
      explosionAudioMgr.preload();
    }
  }, 3500);
  waveMgr.spawnAlliesForRun(player, storageMgr.data, state.level, state.activeChassis, state.allyGodMode);
  if (state.gameMode === 'story') {
    overwatchSpeechMgr.ensureAudio('overwatch');
    const includeSquadBanter = waveMgr.allies.length > 0;
    if (includeSquadBanter) {
      overwatchSpeechMgr.ensureAudio('squad');
    }
    waveMgr.beginPreWaveBriefing(includeSquadBanter ? 150.0 : 66.0);
    startOverwatchIntroBriefing({ includeSquadBanter });
  } else {
    stopOverwatchIntroBriefing();
    stopAresEntranceSpeech();
    waveMgr.startWave(1);
  }
  if (mobileControls) {
    mobileControls.setInGameVisible(true);
    mobileControls.syncToggleStates(state.autoFire, state.autoSpin, state.overrideAuto);
  }
  if (hudUpdater) {
    hudUpdater.resetMotion();
  }
  if (uiMgr) {
    uiMgr.showInGameHUD();
    uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
    uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
    checkEvolutionProgression();
  }
}

function syncCoopStateFromSelf(self, world = null, forceUi = false) {
  if (!self) return;
  state.activeChassis = self.activeChassis || 'basic';
  state.level = self.level || 1;
  state.xp = self.xp || 0;
  state.xpToNext = self.xpToNext || getXPRequiredForLevel(state.level);
  state.statPoints = self.statPoints || 0;
  state.godMode = Boolean(self.godMode);
  state.lastEvolvedMilestone = self.lastEvolvedMilestone || 0;
  state.ignoredMilestone = self.ignoredMilestone || 0;
  if (self.stats) {
    Object.keys(state.stats).forEach(k => {
      state.stats[k] = self.stats[k] || 0;
    });
  }
  if (world) {
    if (world.gameMode) {
      state.gameMode = world.gameMode === 'endless' ? 'endless' : 'story';
    }
    if (world.squadStance) {
      state.squadStance = world.squadStance;
    }
    if ('allyGodMode' in world) {
      state.allyGodMode = Boolean(world.allyGodMode);
    }
    if ('isPaused' in world) {
      waveMgr.isPaused = Boolean(world.isPaused);
    }
  }

  const wasSpectating = Boolean(player.isSpectating);
  player.name = self.name || storageMgr.data.playerName || 'Player';
  player.fillColor = self.fillColor || player.fillColor;
  player.strokeColor = self.strokeColor || player.strokeColor;
  player.isSpawning = Boolean(self.isSpawning);
  player.isDying = Boolean(self.isDying);
  player.isDowned = Boolean(self.isDowned);
  player.downedTimer = self.downedTimer || 0;
  player.isBeingRevived = Boolean(self.isBeingRevived);
  player.reviveProgress = self.reviveProgress || 0;
  player.activeReviveTargetName = self.activeReviveTargetName || '';
  player.activeReviveProgress = self.activeReviveProgress || 0;
  player.isSpectating = Boolean(self.isSpectating);
  player.spectateReason = self.spectateReason || null;
  player.respawnAtWave = self.respawnAtWave || 0;

  if (wasSpectating && !player.isSpectating && state.isPlaying && !state.isGameOver) {
    const selfEnt = world?.players?.find(p => p.id === state.coopSelfId);
    if (selfEnt) {
      camera.x = selfEnt.x;
      camera.y = selfEnt.y;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    if (!reducedMotion) {
      camera.spawnZoomDuration = 0.72;
      camera.spawnZoomTimer = camera.spawnZoomDuration;
      camera.spawnZoomStart = camera.targetZoom * 0.42;
      camera.zoom = camera.spawnZoomStart;
    }
  }

  if (world && typeof world.score === 'number' && !self.isSpectating) {
    handleAchievementsUnlocked(storageMgr.recordAchievementScore?.(world.score));
  }
  if (world && typeof world.wave === 'number' && world.wave > (storageMgr.data?.achievementStats?.maxWave || 1)) {
    handleAchievementsUnlocked(storageMgr.recordAchievementWave?.(world.wave));
  }
  if (!self.isSpectating && state.activeChassis === 'basic' && state.level > (storageMgr.data?.achievementStats?.basicMaxLevel || 0)) {
    handleAchievementsUnlocked(storageMgr.recordAchievementBasicLevel?.(state.level, state.activeChassis));
  }
  if (!self.isSpectating && state.isPlaying && !state.isGameOver && !state.inMenu) {
    checkStatAchievements();
  }

  const statSig = CONFIG.PLAYER.statDefinitions.map(d => state.stats[d.key] || 0).join(',');
  const uiSig = `${state.level}|${state.xp}|${state.xpToNext}|${state.statPoints}|${state.activeChassis}|${state.lastEvolvedMilestone}|${state.ignoredMilestone}|${player.isSpectating ? 1 : 0}|${statSig}`;
  if (forceUi || uiSig !== coopLastUiSyncSig) {
    coopLastUiSyncSig = uiSig;
    if (uiMgr) {
      uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
      if (player.isSpectating) {
        uiMgr.renderFaloUpgradeUI([], handleEvolutionSelect, handleEvolutionIgnore);
        uiMgr.renderStatUpgrades(state.stats, 0, handleStatUpgrade, state.activeChassis);
      } else {
        uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
        checkEvolutionProgression();
      }
    }
    if (mobileControls && state.isPlaying && !state.isGameOver) {
      mobileControls.setInGameVisible(!player.isSpectating);
    }
  }

  if (uiMgr?.adminModal?.classList.contains('active')) {
    const allies = Array.isArray(world?.allies) ? world.allies : [];
    const playersList = Array.isArray(world?.players) ? world.players : [];
    const allySig = allies.map(a => {
      const s = a.stats || {};
      const sVals = CONFIG.PLAYER.statDefinitions.map(d => s[d.key] || 0).join(',');
      return `${a.id}:${a.name || ''}:${a.ch}:${a.lvl}:${a.dn ? 1 : 0}:${a.dy ? 1 : 0}:${a.dead ? 1 : 0}:${a.gm ? 1 : 0}:${serializeFillKey(a.fc)}:${sVals}`;
    }).join(';');
    const playersSig = playersList.map(pl => {
      const s = pl.stats || {};
      const sVals = CONFIG.PLAYER.statDefinitions.map(d => s[d.key] || 0).join(',');
      return `${pl.id}:${pl.name || ''}:${pl.isGuest ? 1 : 0}:${pl.ch}:${pl.lvl}:${pl.statPoints || 0}:${pl.dn ? 1 : 0}:${pl.dy ? 1 : 0}:${pl.dead ? 1 : 0}:${pl.spec ? 1 : 0}:${pl.gm ? 1 : 0}:${serializeFillKey(pl.fc)}:${sVals}`;
    }).join(';');
    const adminSig = `${state.activeChassis}|${state.level}|${state.statPoints}|${state.godMode ? 1 : 0}|${state.allyGodMode ? 1 : 0}|${waveMgr.isPaused ? 1 : 0}|${world?.wave || 1}|${statSig}|${playersSig}|${allySig}`;
    if (forceUi || adminSig !== coopLastAdminSyncSig) {
      coopLastAdminSyncSig = adminSig;
      uiMgr.refreshAdminPlayerControls?.();
      uiMgr.refreshAdminAllyControls?.();
      const waveInput = document.getElementById('adm-wave-input');
      if (waveInput && document.activeElement !== waveInput) {
        waveInput.value = world?.wave || 1;
      }
    }
  }
  uiMgr?.refreshAllyEvolutionIfOpen?.();
}

function enterCoopMatch(msg) {
  clearTimeout(exitTransitionTimeout);
  exitTransitionTimeout = null;
  camera.exitZoomTimer = 0;
  if (canvasMgr?.canvas) {
    canvasMgr.canvas.classList.remove('hidden');
  }

  state.isCoopMode = true;
  state.gameMode = (msg.world?.gameMode || msg.room?.gameMode || coopClient.room?.gameMode) === 'endless'
    ? 'endless'
    : 'story';
  state.aresBossDefeatedInRun = false;
  state.coopSelfId = msg.selfId || coopClient.selfId;
  state.inMenu = false;
  state.isExitingToMenu = false;
  state.isPlaying = true;
  state.playTimeSec = 0;
  state.waveAtmosphere = 0;
  resetRainPuddles();
  activeCanvasBlurPx = 0;
  closeCoopChatBox(true);
  clearCoopChatHistory(false);
  postAresMusicMgr.stop({ immediate: true, resetTime: true });
  menuMusicMgr.stopMenuMusic();
  combatMusicMgr.unlock();
  state.isGameOver = false;
  state.autoFire = false;
  state.autoSpin = false;
  state.overrideAuto = false;
  state.lastAnnouncedGraceWave = 0;
  state.lastAnnouncedUpgradeWave = 0;
  state.squadStance = msg.world?.squadStance || 'AUTO';
  state.squadHudMinimized = false;
  coopLastInputSentAt = 0;
  coopLastInputSig = '';
  coopLastUiSyncSig = '';
  coopLastAdminSyncSig = '';
  coopLastSpectatorSig = '';
  coopDashQueued = false;

  coopSpectator.mode = 'follow';
  coopSpectator.targetId = null;
  coopSpectator.freeX = 0;
  coopSpectator.freeY = 0;
  coopSpectator.initialized = false;

  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) restartBtn.textContent = 'RETURN TO STAGING';

  waveMgr.clearAll();
  waveMgr.setGameMode(state.gameMode);
  setTimeout(() => {
    if (state.isPlaying && !state.inMenu) {
      tankBurningAudioMgr.preload();
      explosionAudioMgr.preload();
    }
  }, 3500);
  weaponSys.projectiles = [];
  weaponSys.drones = [];
  weaponSys.activeDroneCount = 0;

  coopLobbyUI?.close(false);
  uiMgr?.hideGameOver();
  uiMgr?.hideMainMenuAnimated();

  const self = msg.self || coopClient.selfState;
  const world = msg.world || coopClient.latestWorld;
  if (world && Number.isFinite(Number(world.terrainSeed))) {
    setTerrainSeed(world.terrainSeed);
  } else {
    randomizeTerrainSeed();
  }
  tankTracks.clear();
  exhaustSmoke.clear();
  muzzleFlashes.clear();
  const selfEntity = world?.players?.find(p => p.id === state.coopSelfId);
  camera.x = selfEntity ? selfEntity.x : 0;
  camera.y = selfEntity ? selfEntity.y : 0;
  camera.isScoping = false;
  camera.scopeX = 0;
  camera.scopeY = 0;

  const chassisCfg = CONFIG.CHASSIS[self?.activeChassis || 'basic'] || CONFIG.CHASSIS.basic;
  camera.targetZoom = (chassisCfg.cameraZoom || CONFIG.CAMERA.defaultZoom) * getViewportZoomFactor();
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  if (reducedMotion || self?.isSpectating) {
    camera.spawnZoomTimer = 0;
    camera.zoom = camera.targetZoom;
  } else {
    camera.spawnZoomDuration = 0.72;
    camera.spawnZoomTimer = camera.spawnZoomDuration;
    camera.spawnZoomStart = camera.targetZoom * 0.42;
    camera.zoom = camera.spawnZoomStart;
  }

  if (mobileControls) {
    mobileControls.setInGameVisible(!self?.isSpectating);
    mobileControls.syncToggleStates(false, false, false);
  }
  hudUpdater?.resetMotion();
  uiMgr?.showInGameHUD();
  syncCoopStateFromSelf(self, world, true);
  if (world?.isPreWaveBriefing) {
    const includeSquadBanter = world.briefingIncludeSquad !== undefined
      ? Boolean(world.briefingIncludeSquad)
      : ((world.allies?.length || 0) > 0 || (world.players?.length || 0) > 1);
    overwatchSpeechMgr.ensureAudio('overwatch');
    if (includeSquadBanter) {
      overwatchSpeechMgr.ensureAudio('squad');
    }
    startOverwatchIntroBriefing({
      startAtElapsedSec: world.briefingElapsed || 0,
      includeSquadBanter
    });
  } else if (world?.bossIntro && !aresSpeechMgr.isPlaying) {
    const introProfile = world.bossIntro.profile || 'ares';
    startAresEntranceSpeech({
      profile: introProfile,
      startAtElapsedSec: world.bossIntro.elapsed || 0,
      onEntranceComplete: () => {
        if (state.isCoopMode && state.isPlaying && !state.isGameOver && !state.inMenu) {
          const handoffMode = introProfile === 'mirage' ? 'mirage' : 'boss';
          coopBossIntroHandoffMode = handoffMode;
          coopBossIntroHandoffUntil = performance.now() + 2500;
          uiMgr?.setBossFightDarkness?.(handoffMode);
          if (coopClient.selfState?.isHost) {
            coopClient.completeBossIntro(introProfile);
          }
        }
      }
    });
  }
}

function handleCoopSnapshot(msg) {
  if (!state.isCoopMode || !state.isPlaying || state.isGameOver) return;
  if (msg.world && Number.isFinite(Number(msg.world.terrainSeed)) && (Number(msg.world.terrainSeed) >>> 0) !== getTerrainSeed()) {
    setTerrainSeed(msg.world.terrainSeed);
  }
  const snapshotPlayers = Array.isArray(msg.world?.players)
    ? msg.world.players
    : (Array.isArray(msg.players) ? msg.players : []);
  const selfCoopPlayer = snapshotPlayers.find((p) => p && p.id === state.coopSelfId) || null;
  const isCoopSelfAlive = Boolean(
    selfCoopPlayer &&
    !selfCoopPlayer.dead &&
    !selfCoopPlayer.destroyed &&
    !selfCoopPlayer.dy &&
    !selfCoopPlayer.dn &&
    !selfCoopPlayer.spec &&
    !selfCoopPlayer.isDying &&
    !selfCoopPlayer.isDowned &&
    !selfCoopPlayer.isSpectating &&
    Number(selfCoopPlayer.hp) > 0
  );
  const awardCoopAccountXp = (xpGain) => {
    if (!isCoopSelfAlive || xpGain <= 0) return;
    const result = storageMgr.addAccountXp(xpGain);
    uiMgr?.syncAccountLevelUI?.();
    if (result?.newlyUnlockedAchievements?.length) {
      handleAchievementsUnlocked(result.newlyUnlockedAchievements);
    }
    if (result?.leveledUp) {
      uiMgr?.showAccountLevelUpPopup?.(result.oldLevel, result.newLevel);
    }
  };

  const events = Array.isArray(msg.events) ? msg.events : [];
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (!ev) continue;
    if (ev.kind === 'glossary_kill') {
      if (!ev.killerId || ev.killerId === state.coopSelfId) {
        const update = storageMgr.recordEnemyKill(ev.archetypeKey);
        if (update?.milestoneStage) {
          const upperName = String(update.config?.name || ev.archetypeKey || 'Enemy').toUpperCase();
          if (update.milestoneStage === 'sighted') {
            uiMgr?.showToast(`${upperName} SIGHTED — SILHOUETTE LOGGED`);
          } else if (update.milestoneStage === 'identified') {
            uiMgr?.showToast(`${upperName} IDENTIFIED — INTEL UNLOCKED`);
          } else if (update.milestoneStage === 'mastered') {
            uiMgr?.showToast(`${upperName} MASTERED — ${update.reward.perkSummary.toUpperCase()} ACTIVE`);
          }
        }
        if (uiMgr?.enemyGlossaryModal?.classList.contains('active')) {
          uiMgr.enemyGlossary.render();
        }
      }
      if (ev.killerId && ev.killerId === state.coopSelfId) {
        handleAchievementsUnlocked(storageMgr.recordAchievementEnemyKill?.(ev.archetypeKey, Boolean(ev.isBoss), Boolean(ev.isRam)));
        if (ev.killerAlive !== false) {
          awardCoopAccountXp(getEnemyAccountXp(ev.enemyXp || 0, Boolean(ev.isBoss)));
        }
      } else if (ev.isBoss) {
        awardCoopAccountXp(getEnemyAccountXp(ev.enemyXp || 0, true));
      }
    } else if (ev.kind === 'shape_kill') {
      const isSelfKill = Boolean(ev.killerId && ev.killerId === state.coopSelfId);
      if (isSelfKill) {
        handleAchievementsUnlocked(storageMgr.recordShapeKill?.(ev.shapeType, Boolean(ev.isRam), {
          mutation: ev.shapeMutation || null,
          isCrasher: Boolean(ev.shapeCrasher)
        }));
        if (ev.killerAlive !== false) {
          awardCoopAccountXp(getShapeAccountXp(ev.shapeType, ev.shapeMutation || null, ev.shapeXp));
        }
      }
      const mutKey = ev.shapeMutation || null;
      const msg = formatRareShapeDestroyToast(ev.shapeType, !isSelfKill, mutKey, Boolean(ev.shapeCrasher));
      if (msg) uiMgr?.showToast(msg, mutKey ? 2400 : 1250);
    } else if (ev.kind === 'enemy_burn') {
      const useCam = Boolean(player?.isSpectating);
      tankBurningAudioMgr.playTankBurning({
        clipIndex: ev.clipIndex,
        duration: ev.duration,
        x: ev.x,
        y: ev.y,
        listenerX: useCam ? camera?.x : (Number.isFinite(player?.x) ? player.x : camera?.x),
        listenerY: useCam ? camera?.y : (Number.isFinite(player?.y) ? player.y : camera?.y)
      });
    } else if (ev.kind === 'overwatch_intro') {
      if (!overwatchSpeechMgr.isPlaying && !state.isGameOver && !state.inMenu) {
        const includeSquadBanter = ev.includeSquadBanter !== undefined ? Boolean(ev.includeSquadBanter) : true;
        startOverwatchIntroBriefing({ includeSquadBanter });
      }
    } else if (ev.kind === 'overwatch_intro_end') {
      stopOverwatchIntroBriefing();
      syncBossMusicState();
    } else if (ev.kind === 'ares_intro') {
      if (bossMusicMgr.shouldPlay) {
        bossMusicMgr.stopBossMusic();
      }
      const introProfile = ev.profile || 'ares';
      startAresEntranceSpeech({
        profile: introProfile,
        onEntranceComplete: () => {
          if (state.isCoopMode && state.isPlaying && !state.isGameOver && !state.inMenu) {
            const handoffMode = introProfile === 'mirage' ? 'mirage' : 'boss';
            coopBossIntroHandoffMode = handoffMode;
            coopBossIntroHandoffUntil = performance.now() + 2500;
            uiMgr?.setBossFightDarkness?.(handoffMode);
            if (coopClient.selfState?.isHost) {
              coopClient.completeBossIntro(introProfile);
            }
          }
        }
      });
    } else if (ev.kind === 'ares_intro_cancel') {
      stopAresEntranceSpeech();
    } else if (ev.kind === 'boss_spawn') {
      const spawnedIsMirage = isMirageBossConfig(ev.archetypeKey) || isMirageBossConfig(ev.fullName);
      coopBossIntroHandoffUntil = 0;
      coopBossIntroHandoffMode = 'none';
      uiMgr?.setBossFightDarkness?.(spawnedIsMirage ? 'mirage' : 'boss');
      if (
        aresSpeechMgr.isPlaying &&
        !aresSpeechMgr._entranceCompleteFired &&
        (
          ((isAresBossConfig(ev.archetypeKey) || isAresBossConfig(ev.fullName)) && aresSpeechMgr.activeProfile === 'ares') ||
          (spawnedIsMirage && aresSpeechMgr.activeProfile === 'mirage')
        )
      ) {
        aresSpeechMgr.completeEntranceNow();
      }
      uiMgr?.showBossNotification(`${ev.fullName} has spawned!`);
      const track = getBossMusicTrackForConfig(ev.archetypeKey) || getBossMusicTrackForConfig(ev.fullName);
      const activePriority = bossMusicMgr.shouldPlay ? getBossMusicTrackPriority(bossMusicMgr.activeTrackKey) : 0;
      if (track && getBossMusicTrackPriority(track) >= activePriority) {
        bossMusicMgr.startBossMusic(track, { restart: !bossMusicMgr.isTrackActive(track) });
      }
    } else if (ev.kind === 'boss_defeat') {
      const personalMsg = ev.killerId === state.coopSelfId ? `You've killed ${ev.shortName}` : '';
      uiMgr?.showBossNotification(`The ${ev.fullName} has been defeated by ${ev.killerName}!`, personalMsg);
      if (isAresBossConfig(ev.archetypeKey) || isAresBossConfig(ev.fullName)) {
        if (state.gameMode === 'story') {
          state.aresBossDefeatedInRun = true;
        }
        handleAchievementsUnlocked(storageMgr.recordAchievementAresDefeat?.());
      }
      if (getBossMusicTrackForConfig(ev.archetypeKey) || getBossMusicTrackForConfig(ev.fullName)) {
        syncBossMusicState();
      }
      if (
        ((isAresBossConfig(ev.archetypeKey) || isAresBossConfig(ev.fullName)) && aresSpeechMgr.activeProfile === 'ares' && getDesiredBossMusicTrack() !== 'ares') ||
        ((isMirageBossConfig(ev.archetypeKey) || isMirageBossConfig(ev.fullName)) && aresSpeechMgr.activeProfile === 'mirage' && getDesiredBossMusicTrack() !== 'mirage')
      ) {
        stopAresEntranceSpeech();
      }
    } else if (ev.kind === 'chat' && ev.text) {
      appendCoopChatHistoryMessage(ev);
    } else if (ev.kind === 'toast' && ev.text) {
      uiMgr?.showToast(ev.text);
    }
  }
  // Catch-up audio sync if a client missed the initial boss intro event
  if (msg.world?.bossIntro && !aresSpeechMgr.isPlaying && !state.isGameOver && !state.inMenu) {
    const introProfile = msg.world.bossIntro.profile || 'ares';
    startAresEntranceSpeech({
      profile: introProfile,
      startAtElapsedSec: msg.world.bossIntro.elapsed || 0,
      onEntranceComplete: () => {
        if (state.isCoopMode && state.isPlaying && !state.isGameOver && !state.inMenu) {
          const handoffMode = introProfile === 'mirage' ? 'mirage' : 'boss';
          coopBossIntroHandoffMode = handoffMode;
          coopBossIntroHandoffUntil = performance.now() + 2500;
          uiMgr?.setBossFightDarkness?.(handoffMode);
          if (coopClient.selfState?.isHost) {
            coopClient.completeBossIntro(introProfile);
          }
        }
      }
    });
  }
  syncCoopStateFromSelf(msg.self, msg.world);
}

function handleCoopGameOver(msg) {
  if (!state.isCoopMode || state.isGameOver) return;
  stopOverwatchIntroBriefing();
  stopAresEntranceSpeech();
  uiMgr?.setBossFightDarkness?.(false);
  bossMusicMgr.stopBossMusic();
  combatMusicMgr.stop();
  postAresMusicMgr.stop({ immediate: true, resetTime: true });
  tankBurningAudioMgr.stopAll();
  rainWeatherAudioMgr.stop();
  state.isGameOver = true;
  state.isPlaying = false;
  closeCoopChatBox(true);
  clearCoopChatHistory(true);
  state.autoFire = false;
  state.autoSpin = false;
  state.overrideAuto = false;
  camera.isScoping = false;
  player.isSpectating = false;

  const banner = document.getElementById('spectator-hud-banner');
  if (banner) banner.classList.add('hidden');

  if (mobileControls) {
    mobileControls.setInGameVisible(false);
    mobileControls.syncToggleStates(false, false, false);
  }

  const finalScore = Math.max(0, Math.floor(msg?.summary?.finalScore || 0));
  const finalWave = msg?.summary?.finalWave || 1;
  const finalWaveCap = msg?.summary?.finalWaveCap || 90;
  const isVictory = Boolean(msg?.summary?.isVictory);
  const roomGameMode = msg?.summary?.gameMode === 'endless'
    ? 'endless'
    : (msg?.summary?.gameMode === 'story' ? 'story' : state.gameMode);
  const coinsEarned = Math.max(0, Math.floor(msg?.summary?.coinsEarned || 0));

  storageMgr?.flushPlayTime?.();
  storageMgr.addCoins(coinsEarned);
  if (isVictory) {
    handleAchievementsUnlocked(storageMgr.recordAchievementStoryVictory?.());
  }
  handleAchievementsUnlocked(storageMgr.recordRun(finalScore, finalWave, { isVictory }));
  uiMgr?.syncAccountLevelUI?.();
  coopLobbyUI?.refreshPilotHeader?.();
  if (coopClient?.connected && (coopClient.room || coopLobbyUI?.currentRoom) && coopLobbyUI) {
    coopClient.updateProfile(coopLobbyUI.getLocalProfile());
  }

  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) restartBtn.textContent = 'RETURN TO STAGING';

  hudUpdater?.resetMotion();
  if (uiMgr) {
    uiMgr.hideInGameHUD();
    uiMgr.showGameOver(finalScore, finalWave, coinsEarned, {
      isVictory,
      isCoop: true,
      gameMode: roomGameMode,
      finalWave: finalWaveCap
    });
  }
}

function handleCoopReturnedToStaging(msg) {
  const wasInCoop = state.isCoopMode;
  unloadGame();
  if (uiMgr) {
    uiMgr.showMainMenu({ animateEntrance: false });
  }
  if (coopLobbyUI) {
    coopLobbyUI.setCurrentRoom(msg.room);
    if (wasInCoop || msg.room) {
      coopLobbyUI.open();
    }
  }
}

function cycleCoopSpectateTarget(delta) {
  if (!state.isCoopMode || !coopClient.selfState?.isSpectating) return;
  const targets = getSpectatableTargets(coopClient.latestWorld, state.coopSelfId);
  coopSpectator.mode = 'follow';
  if (targets.length === 0) {
    coopSpectator.targetId = null;
    return;
  }
  const curIdx = targets.findIndex(t => t.id === coopSpectator.targetId);
  const baseIdx = curIdx >= 0 ? curIdx : 0;
  const nextIdx = (baseIdx + delta + targets.length) % targets.length;
  coopSpectator.targetId = targets[nextIdx].id;
  coopLastSpectatorSig = '';
}

function toggleCoopSpectateCameraMode() {
  if (!state.isCoopMode || !coopClient.selfState?.isSpectating) return;
  if (coopSpectator.mode === 'follow') {
    coopSpectator.mode = 'free';
    coopSpectator.freeX = camera.x;
    coopSpectator.freeY = camera.y;
  } else {
    coopSpectator.mode = 'follow';
  }
  coopLastSpectatorSig = '';
}

function updateCoopSpectatorBanner(self, target) {
  const banner = document.getElementById('spectator-hud-banner');
  if (!banner) return;
  const isSpec = Boolean(state.isCoopMode && state.isPlaying && !state.isGameOver && self?.isSpectating);
  banner.classList.toggle('hidden', !isSpec);
  if (!isSpec) {
    coopLastSpectatorSig = '';
    return;
  }

  const statusText = self.spectateReason === 'midwave'
    ? 'WAITING FOR INTERMISSION TO DEPLOY'
    : `ELIMINATED · RESPAWNS WAVE ${self.respawnAtWave || '?'}`;
  const modeBtnText = coopSpectator.mode === 'free' ? 'FREE CAM [F]' : 'FOLLOW CAM [F]';
  const targetLabel = coopSpectator.mode === 'free'
    ? 'FREE CAMERA'
    : (target ? `FOLLOWING: ${target.name}${target.isDowned ? ' (DOWNED)' : ''}` : 'NO ACTIVE TEAMMATES');
  const isFree = coopSpectator.mode === 'free';

  const sig = `${statusText}|${modeBtnText}|${targetLabel}|${isFree ? 1 : 0}`;
  if (sig === coopLastSpectatorSig) return;
  coopLastSpectatorSig = sig;

  const statusEl = document.getElementById('spectator-status-text');
  const modeBtn = document.getElementById('spectator-mode-btn');
  const targetEl = document.getElementById('spectator-target-label');
  const controlsRow = document.getElementById('spectator-controls-row');
  const freeHint = document.getElementById('spectator-free-hint');

  if (statusEl) statusEl.textContent = statusText;
  if (modeBtn) modeBtn.textContent = modeBtnText;
  if (targetEl) targetEl.textContent = targetLabel;
  if (controlsRow) controlsRow.classList.toggle('hidden', isFree);
  if (freeHint) freeHint.classList.toggle('hidden', !isFree);
}

function updateCoopFrame(dt) {
  if (!state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;

  coopClient.updateParticles(dt);
  const self = coopClient.selfState;
  if (!self) return;

  if (typeof coopClient.pingMs === 'number' && Number.isFinite(coopClient.pingMs)) {
    const curMaxPing = storageMgr.data?.achievementStats?.maxLatencyMs || 0;
    const effectivePing = coopClient.pingMs > 1000 ? Math.round(coopClient.pingMs) : Math.min(999, Math.floor(coopClient.pingMs));
    if (effectivePing > curMaxPing) {
      handleAchievementsUnlocked(storageMgr.recordAchievementLatency?.(coopClient.pingMs));
    }
  }

  const now = performance.now();
  const isMobileMode = Boolean(mobileControls && mobileControls.isMobile);
  const camSmoothAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.smoothness, dt * 60);
  const zoomAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.zoomLerpSpeed, dt * 60);

  let dirX = 0;
  let dirY = 0;
  if (input.keys['w'] || input.keys['arrowup']) dirY -= 1;
  if (input.keys['s'] || input.keys['arrowdown']) dirY += 1;
  if (input.keys['a'] || input.keys['arrowleft']) dirX -= 1;
  if (input.keys['d'] || input.keys['arrowright']) dirX += 1;
  if (dirX !== 0 && dirY !== 0) {
    dirX *= 0.7071;
    dirY *= 0.7071;
  }
  if (mobileControls && (mobileControls.moveVec.x !== 0 || mobileControls.moveVec.y !== 0)) {
    dirX += mobileControls.moveVec.x;
    dirY += mobileControls.moveVec.y;
    const len = Math.hypot(dirX, dirY);
    if (len > 1) {
      dirX /= len;
      dirY /= len;
    }
  }

  if (self.isSpectating) {
    const snap = coopClient.getInterpolatedWorld(now);
    if (!snap) return;

    const targets = getSpectatableTargets(snap, state.coopSelfId);
    let followTarget = targets.find(t => t.id === coopSpectator.targetId) || null;
    if (!followTarget && targets.length > 0) {
      followTarget = targets[0];
      coopSpectator.targetId = followTarget.id;
    } else if (!followTarget) {
      coopSpectator.targetId = null;
    }

    if (!coopSpectator.initialized) {
      coopSpectator.initialized = true;
      coopSpectator.freeX = followTarget ? followTarget.x : camera.x;
      coopSpectator.freeY = followTarget ? followTarget.y : camera.y;
    }

    let camTargetX = camera.x;
    let camTargetY = camera.y;
    if (coopSpectator.mode === 'free') {
      const panSpeed = 920 / Math.max(0.35, camera.zoom);
      coopSpectator.freeX = Math.max(-3200, Math.min(3200, coopSpectator.freeX + dirX * panSpeed * dt));
      coopSpectator.freeY = Math.max(-3200, Math.min(3200, coopSpectator.freeY + dirY * panSpeed * dt));
      camTargetX = coopSpectator.freeX;
      camTargetY = coopSpectator.freeY;
    } else if (followTarget) {
      camTargetX = followTarget.x;
      camTargetY = followTarget.y;
    }

    camera.targetZoom = (CONFIG.CAMERA.defaultZoom * 0.92) * getViewportZoomFactor();
    camera.x += (camTargetX - camera.x) * camSmoothAlpha;
    camera.y += (camTargetY - camera.y) * camSmoothAlpha;
    camera.zoom += (camera.targetZoom - camera.zoom) * zoomAlpha;
    camera.spawnZoomTimer = 0;
    activeCanvasBlurPx = 0;

    player.vx = 0;
    player.vy = 0;
    if (now - coopLastViewHintAt >= 220) {
      coopLastViewHintAt = now;
      const effZoom = Math.max(0.25, camera.zoom || 0.85);
      coopClient.sendViewHint({
        isMobile: isMobileMode,
        camX: Math.round(camera.x / 50) * 50,
        camY: Math.round(camera.y / 50) * 50,
        viewHalfW: Math.round(((canvasMgr.width * 0.5) / effZoom) / 50) * 50,
        viewHalfH: Math.round(((canvasMgr.height * 0.5) / effZoom) / 50) * 50
      });
    }
    updateCoopSpectatorBanner(self, followTarget);
    return;
  }

  updateCoopSpectatorBanner(self, null);
  coopSpectator.initialized = false;

  const chassisConfig = CONFIG.CHASSIS[self.activeChassis || 'basic'] || CONFIG.CHASSIS.basic;
  mobileControls?.stepFrame();
  mobileControls?.syncChassisCapabilities(chassisConfig);

  const moveX = Math.round(dirX * 100) / 100;
  const moveY = Math.round(dirY * 100) / 100;
  const isDown = isMobileMode
    ? Boolean(mobileControls?.aimState?.isFiring)
    : Boolean(input.mouse.isDown);
  const mobileAltFiring = Boolean(isMobileMode && mobileControls?.aimState?.isAltFiring);
  const mobileScopeActive = Boolean(isMobileMode && mobileControls?.aimState?.isScoping);
  const isRightDown = isMobileMode ? mobileAltFiring : Boolean(input.mouse.isRightDown);
  const spaceDown = Boolean(input.keys && input.keys[' ']);
  const shiftDown = Boolean(input.keys && input.keys['shift']);
  const dashDown = Boolean(!isMobileMode && input.keys && input.keys['q']);
  const dashPressed = Boolean(coopDashQueued);

  // Discrete action signature (triggers immediate send on button/fire/toggle edges, NOT tiny joystick jitter)
  const discreteSig = `${isDown ? 1 : 0}${isRightDown ? 1 : 0}${spaceDown ? 1 : 0}${shiftDown ? 1 : 0}${dashDown ? 1 : 0}${dashPressed ? 1 : 0}${state.autoFire ? 1 : 0}${state.autoSpin ? 1 : 0}${state.overrideAuto ? 1 : 0}|${moveX === 0 && moveY === 0 ? 0 : 1}`;
  const hasActiveControls = Math.abs(moveX) > 0 || Math.abs(moveY) > 0 || isDown || isRightDown || spaceDown || dashDown || dashPressed || (isMobileMode && Boolean(mobileControls?.aimState?.active));
  const sendIntervalMs = isMobileMode
    ? (hasActiveControls ? 40 : 110)
    : (hasActiveControls ? 33 : 90);
  const shouldSendInput = dashPressed || (discreteSig !== coopLastInputSig) || (now - coopLastInputSentAt >= sendIntervalMs);
  const activeSeq = shouldSendInput ? coopClient.nextInputSeq() : coopClient.currentInputSeq();

  // Step local prediction FIRST so interpolated snapshot, camera, aim, and rendering all share the same frame
  coopClient.stepLocalPrediction(dt, { seq: activeSeq, moveX, moveY, isMobile: isMobileMode }, self, chassisConfig);

  const snap = coopClient.getInterpolatedWorld(now);
  if (!snap) return;

  const selfEntity = snap.players?.find(p => p.id === state.coopSelfId);
  if (selfEntity) {
    player.x = selfEntity.x;
    player.y = selfEntity.y;
    player.vx = selfEntity.vx || 0;
    player.vy = selfEntity.vy || 0;
    player.angle = selfEntity.a || 0;
    player.hullAngle = selfEntity.ha !== undefined ? selfEntity.ha : (selfEntity.a || 0);
    player.trackOffsetL = selfEntity.tl || 0;
    player.trackOffsetR = selfEntity.tr || 0;
    player.useHullTrackAngle = Boolean(chassisConfig?.realTankPhysics);
    player.radius = selfEntity.r || player.radius;
    player.hp = selfEntity.hp;
    player.maxHp = selfEntity.mhp || player.maxHp;
    player.cloakAlpha = selfEntity.ca ?? 1.0;
    player.outerArmorTime = selfEntity.oat || 0;
    state.outerArmorTime = player.outerArmorTime;
    player.isSpawning = Boolean(selfEntity.spw);
    player.isDying = Boolean(selfEntity.dy);
    player.isDowned = Boolean(selfEntity.dn);
    player.downedTimer = selfEntity.dnt || 0;
    player.isBeingRevived = Boolean(selfEntity.rvb);
    player.reviveProgress = selfEntity.rvp || 0;
    player.dashTimer = selfEntity.dt || 0;
    if (selfEntity.dd) player.dashDuration = selfEntity.dd;
  }

  if (isMobileMode && !player.isDowned && !player.isDying) {
    mobileControls.updateAimAssist({
      shooterX: player.x,
      shooterY: player.y,
      bulletSpeed: getEstimatedBulletSpeed(chassisConfig, self.stats, storageMgr.data.crewLevels),
      enemies: snap.enemies || [],
      shapes: snap.shapes || []
    });
  }

  const growthCfg = CONFIG.PLAYER.growthScaling;
  const growthLevel = Math.min(growthCfg.maxGrowthLevel, self.level || 1);
  const levelZoomMult = 1.0 + (growthLevel - 1) * growthCfg.cameraZoomIncreasePerLevel;
  camera.targetZoom = ((chassisConfig.cameraZoom || CONFIG.CAMERA.defaultZoom) / levelZoomMult) * getViewportZoomFactor();

  let camTargetX = player.x;
  let camTargetY = player.y;
  const hasCameraScope = Boolean(chassisConfig && chassisConfig.cameraScope);
  const isScopeHeld = hasCameraScope && (isMobileMode ? mobileScopeActive : shiftDown);

  if (hasCameraScope && isScopeHeld && !player.isDowned) {
    if (isMobileMode) {
      camera.isScoping = true;
      const maxShift = chassisConfig.cameraScope.maxDistance || 1100;
      const shiftDist = Math.min(maxShift, Math.max(440, maxShift * 0.72));
      const dirAngle = mobileControls?.aimState?.hasAimed ? mobileControls.aimState.angle : player.angle;
      camera.scopeX = player.x + Math.cos(dirAngle) * shiftDist;
      camera.scopeY = player.y + Math.sin(dirAngle) * shiftDist;
    } else if (!camera.isScoping) {
      camera.isScoping = true;
      const dx = input.mouse.worldX - player.x;
      const dy = input.mouse.worldY - player.y;
      const dist = Math.hypot(dx, dy);
      const maxShift = chassisConfig.cameraScope.maxDistance || 1100;
      const mult = chassisConfig.cameraScope.distanceMultiplier || 1.45;
      const shiftDist = Math.min(maxShift, dist * mult);
      const dirAngle = dist > 1 ? Math.atan2(dy, dx) : player.angle;
      camera.scopeX = player.x + Math.cos(dirAngle) * shiftDist;
      camera.scopeY = player.y + Math.sin(dirAngle) * shiftDist;
    }
    camTargetX = camera.scopeX;
    camTargetY = camera.scopeY;
  } else {
    camera.isScoping = false;
    if (!state.autoSpin && !isMobileMode) {
      const leanFactor = isSniperLeanChassis(state.activeChassis, chassisConfig)
        ? CONFIG.CAMERA.sniperLeanFactor
        : (CONFIG.CAMERA.globalLeanFactor ?? 0.04);
      camTargetX += (input.mouse.worldX - player.x) * leanFactor;
      camTargetY += (input.mouse.worldY - player.y) * leanFactor;
    }
  }

  camera.x += (camTargetX - camera.x) * camSmoothAlpha;
  camera.y += (camTargetY - camera.y) * camSmoothAlpha;

  if (camera.spawnZoomTimer > 0) {
    camera.spawnZoomTimer = Math.max(0, camera.spawnZoomTimer - dt);
    const zProgress = 1 - (camera.spawnZoomTimer / (camera.spawnZoomDuration || 0.72));
    const zEase = 1 - Math.pow(1 - zProgress, 3);
    const startZ = camera.spawnZoomStart || (camera.targetZoom * 0.42);
    camera.zoom = startZ + (camera.targetZoom - startZ) * zEase;
    if (canvasMgr?.canvas && !canvasMgr.isMobile) {
      const blurPx = Math.pow(1 - zProgress, 1.35) * 10;
      activeCanvasBlurPx = blurPx > 0.08 ? blurPx : 0;
    }
  } else {
    camera.zoom += (camera.targetZoom - camera.zoom) * zoomAlpha;
  }

  input.mouse.worldX = (input.mouse.screenX - canvasMgr.width / 2) / camera.zoom + camera.x;
  input.mouse.worldY = (input.mouse.screenY - canvasMgr.height / 2) / camera.zoom + camera.y;

  const updatedAngle = coopClient.updateLocalAimAngle(dt, {
    aimWorldX: input.mouse.worldX,
    aimWorldY: input.mouse.worldY,
    isRightDown,
    autoSpin: Boolean(state.autoSpin),
    isMobile: isMobileMode,
    mobileAimHasAimed: Boolean(mobileControls?.aimState?.hasAimed),
    mobileAimAngle: mobileControls?.aimState?.angle || 0
  }, chassisConfig);
  if (updatedAngle !== null) {
    player.angle = updatedAngle;
  }

  if (shouldSendInput) {
    coopLastInputSig = discreteSig;
    coopLastInputSentAt = now;
    const effZoom = Math.max(0.25, camera.zoom || 0.85);
    coopClient.sendInput({
      seq: activeSeq,
      moveX,
      moveY,
      aimWorldX: Math.round(input.mouse.worldX),
      aimWorldY: Math.round(input.mouse.worldY),
      camX: Math.round(camera.x / 50) * 50,
      camY: Math.round(camera.y / 50) * 50,
      viewHalfW: Math.round(((canvasMgr.width * 0.5) / effZoom) / 50) * 50,
      viewHalfH: Math.round(((canvasMgr.height * 0.5) / effZoom) / 50) * 50,
      isDown,
      isRightDown,
      spaceDown,
      shiftDown,
      dashDown,
      dashPressed,
      autoFire: Boolean(state.autoFire),
      autoSpin: Boolean(state.autoSpin),
      overrideAuto: Boolean(state.overrideAuto),
      isMobile: isMobileMode,
      mobileAimHasAimed: Boolean(mobileControls?.aimState?.hasAimed),
      mobileAimAngle: Math.round((mobileControls?.aimState?.angle || 0) * 1000) / 1000,
      mobileAimMag: Math.round((mobileControls?.aimState?.magnitude || 0) * 100) / 100
    });
    coopDashQueued = false;
  }
}

function triggerSquadWipe() {
  if (player.isDying || state.isGameOver) return;
  player.hp = 0;
  player.isDowned = false;
  player.isDying = true;
  player.deathTimer = 0;
  player.deathScale = 1.0;
  player.deathAlpha = 1.0;
  waveMgr.spawnShatterParticles(player.x, player.y, player.fillColor, 16);

  if (waveMgr && waveMgr.allies) {
    for (let i = 0; i < waveMgr.allies.length; i++) {
      const a = waveMgr.allies[i];
      if (a && !a.dead && !a.destroyed && !a.isDying) {
        a.killPermanently(waveMgr);
      }
    }
  }
}

function finishSinglePlayerRun({ isVictory = false, finalWaveOverride = null } = {}) {
  if (state.isGameOver) return;
  stopOverwatchIntroBriefing();
  stopAresEntranceSpeech();
  uiMgr?.setBossFightDarkness?.(false);
  state.aresBossDefeatedInRun = false;
  bossMusicMgr.stopBossMusic();
  combatMusicMgr.stop();
  postAresMusicMgr.stop({ resetTime: true });
  tankBurningAudioMgr.stopAll();
  explosionAudioMgr.stopAll();
  rainWeatherAudioMgr.stop();
  state.isGameOver = true;
  state.isPlaying = false;
  state.autoFire = false;
  state.autoSpin = false;
  state.overrideAuto = false;
  player.isDying = false;
  player.vx = 0;
  player.vy = 0;
  camera.isScoping = false;

  if (mobileControls) {
    mobileControls.setInGameVisible(false);
    mobileControls.syncToggleStates(false, false, false);
  }

  const finalScore = Math.max(0, Math.floor(waveMgr.score || 0));
  const finalWave = finalWaveOverride ?? (waveMgr.waveNumber || 1);

  const commanderLvl = (storageMgr.data.crewLevels && storageMgr.data.crewLevels.commander) || 0;
  const commanderBonus = (CONFIG.CREW && CONFIG.CREW.commanderBonus !== undefined) ? CONFIG.CREW.commanderBonus : 0.10;
  const coinMultiplier = 1.0 + (commanderLvl * commanderBonus);
  const ratio = (CONFIG.META && CONFIG.META.scoreToCoinRatio !== undefined) ? CONFIG.META.scoreToCoinRatio : 0.10;
  const coinsEarned = Math.max(0, Math.floor((finalScore * ratio) * coinMultiplier));

  storageMgr.addCoins(coinsEarned);
  handleAchievementsUnlocked(storageMgr.recordRun(finalScore, finalWave, { isVictory }));

  weaponSys.projectiles = [];
  weaponSys.drones = [];
  weaponSys.activeDroneCount = 0;

  if (hudUpdater) {
    hudUpdater.resetMotion();
  }
  if (uiMgr) {
    uiMgr.hideInGameHUD();
    uiMgr.showGameOver(finalScore, finalWave, coinsEarned, {
      isVictory,
      gameMode: state.gameMode,
      finalWave: waveMgr.storyFinalWave || 90
    });
  }
}

function triggerGameOver() {
  finishSinglePlayerRun({ isVictory: false });
}

function triggerStoryVictory(clearedWave) {
  handleAchievementsUnlocked(storageMgr.recordAchievementStoryVictory?.());
  finishSinglePlayerRun({
    isVictory: true,
    finalWaveOverride: clearedWave || waveMgr.storyFinalWave || 90
  });
}

function addXP(amount, isDirect = false) {
  const commanderLvl = storageMgr.data.crewLevels.commander || 0;
  const xpBonus = isDirect ? 1.0 : (1.0 + (commanderLvl * CONFIG.CREW.commanderBonus));

  state.xp += Math.round(amount * xpBonus);

  let leveledUp = false;

  while (state.xp >= state.xpToNext && state.level < CONFIG.PLAYER.maxLevel) {
    state.xp -= state.xpToNext;
    const oldPoints = getSkillPointsEarnedUpToLevel(state.level);
    state.level++;
    const newPoints = getSkillPointsEarnedUpToLevel(state.level);
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    const spent = Object.values(state.stats).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const earned = Math.max(0, newPoints - oldPoints);
    state.statPoints = Math.max(0, Math.min(maxTotalPoints - spent, state.statPoints + earned));

    state.xpToNext = getXPRequiredForLevel(state.level);
    leveledUp = true;
  }

  uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
  uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);

  if (leveledUp) {
    applyCrewAndStatModifiers();
    checkEvolutionProgression();
    if (waveMgr && waveMgr.allies && waveMgr.allies.length > 0) {
      const unlocked = storageMgr.data.unlockedChassis || ['basic'];
      const crew = storageMgr.data.crewLevels || {};
      waveMgr.allies.forEach(a => a.syncLevelAndProgression(Math.max(state.level, a.adminMinLevel || 1), unlocked, crew, Boolean(state.allyGodMode || a.godMode), state.activeChassis, waveMgr.allies, waveMgr.waveNumber));
    }
  }
}

function handleStatUpgrade(statKey) {
  if (state.isCoopMode) {
    coopClient.upgradeStat(statKey);
    return;
  }
  const smasherCfg = CONFIG.PLAYER.smasherRules;
  const chassisCfg = CONFIG.CHASSIS[state.activeChassis] || {};
  const statRules = chassisCfg.statRules || null;
  const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (state.activeChassis === 'smasher');

  if (blockBullets && smasherCfg.blockedStats.includes(statKey)) {
    return;
  }

  const perStatCap = statRules?.maxStatCaps && statRules.maxStatCaps[statKey] !== undefined
    ? Number(statRules.maxStatCaps[statKey])
    : null;
  if (perStatCap !== null && perStatCap <= 0) {
    return;
  }

  const maxStatCap = perStatCap !== null
    ? perStatCap
    : (statRules?.maxStatLevel
        ? statRules.maxStatLevel
        : ((state.activeChassis === 'smasher' && smasherCfg.allowedStats.includes(statKey))
            ? smasherCfg.maxStatLevel
            : CONFIG.PLAYER.maxStatLevel));

  if (state.statPoints > 0 && state.stats[statKey] < maxStatCap) {
    state.statPoints--;
    state.stats[statKey]++;

    applyCrewAndStatModifiers();
    uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
    uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
    if (uiMgr?.adminModal?.classList.contains('active')) {
      uiMgr.refreshAdminPlayerControls?.();
    }
  }
}

function applyCrewAndStatModifiers() {
  const crew = storageMgr.data.crewLevels;
  const activeColorKey = storageMgr.data.activeColor || 'default';

  const { fillColor, strokeColor } = resolveThemeFillAndStroke(
    activeColorKey,
    getCustomColorInput(storageMgr.data),
    '#00b2e1',
    '#0083a8'
  );
  player.fillColor = fillColor;
  player.strokeColor = strokeColor;

  const chassisConfig = syncUnitChassisAndStats({
    unit: player,
    weaponSys,
    chassisKey: state.activeChassis,
    level: state.level,
    stats: state.stats,
    crewLevels: crew,
    godMode: state.godMode
  });

  if (!state.isCoopMode && waveMgr && waveMgr.allies && waveMgr.allies.length > 0) {
    for (let i = 0; i < waveMgr.allies.length; i++) {
      waveMgr.allies[i].setColorTheme(player.fillColor, player.strokeColor);
    }
  }

  const growthCfg = CONFIG.PLAYER.growthScaling;
  const growthLevel = Math.min(growthCfg.maxGrowthLevel, state.level);
  const levelZoomMult = 1.0 + (growthLevel - 1) * growthCfg.cameraZoomIncreasePerLevel;
  camera.targetZoom = ((chassisConfig.cameraZoom || CONFIG.CAMERA.defaultZoom) / levelZoomMult) * getViewportZoomFactor();

  if (!state.isCoopMode && state.isPlaying && !state.inMenu && !state.isGameOver) {
    checkStatAchievements();
  }
}

function handleAchievementsUnlocked(unlocked) {
  if (!Array.isArray(unlocked) || unlocked.length === 0) return;
  uiMgr?.showAchievementUnlocks?.(unlocked);
  uiMgr?.updateAchievementsButtonCount?.();
  if (uiMgr?.achievementsModal?.classList.contains('active')) {
    uiMgr.achievements?.render();
  }
}

function checkStatAchievements() {
  handleAchievementsUnlocked(storageMgr.recordAchievementMaxStats?.(state.stats, state.activeChassis));
}

function toggleAutoFire() {
  if (state.isGameOver || state.inMenu) return;
  if (state.isCoopMode && coopClient.selfState?.isSpectating) return;
  state.autoFire = !state.autoFire;
  if (mobileControls) mobileControls.syncToggleStates(state.autoFire, state.autoSpin, state.overrideAuto);
  if (uiMgr) {
    uiMgr.showToast(`AUTO-FIRE: ${state.autoFire ? 'ON' : 'OFF'}`);
  }
}

function toggleAutoSpin() {
  if (state.isGameOver || state.inMenu) return;
  if (state.isCoopMode && coopClient.selfState?.isSpectating) return;
  state.autoSpin = !state.autoSpin;
  if (mobileControls) mobileControls.syncToggleStates(state.autoFire, state.autoSpin, state.overrideAuto);
  if (uiMgr) {
    uiMgr.showToast(`AUTO-SPIN: ${state.autoSpin ? 'ON' : 'OFF'}`);
  }
}

function toggleOverride() {
  if (state.isGameOver || state.inMenu) return;
  if (state.isCoopMode && coopClient.selfState?.isSpectating) return;
  state.overrideAuto = !state.overrideAuto;
  if (mobileControls) mobileControls.syncToggleStates(state.autoFire, state.autoSpin, state.overrideAuto);
  if (uiMgr) {
    uiMgr.showToast(`OVERRIDE: ${state.overrideAuto ? 'ON' : 'OFF'}`);
  }
}

function triggerPlayerDash() {
  if (state.isGameOver || state.inMenu || !state.isPlaying) return;
  if (state.isCoopMode) {
    const self = coopClient.selfState;
    if (!self || self.isSpectating || player.isDowned) return;
    coopDashQueued = true;
    return;
  }
  if (player.isDying || player.isDowned) return;
  state.dashRequested = true;
}

function cycleMobileAimAssist() {
  if (!storageMgr) return;
  const order = ['off', 'soft', 'lock'];
  const current = normalizeMobileAimAssist(storageMgr.data.settings?.mobileAimAssist);
  const nextMode = order[(order.indexOf(current) + 1) % order.length];
  storageMgr.saveMobileSettings(undefined, nextMode);
  uiMgr?.applySettings();
  const labelMap = {
    off: 'OFF (MANUAL)',
    soft: 'SOFT SNAP',
    lock: 'AUTO LOCK'
  };
  uiMgr?.showToast(`MOBILE AIM ASSIST: ${labelMap[nextMode] || 'OFF'}`);
}

function getEstimatedBulletSpeed(chassisConfig, stats = {}, crewLevels = {}) {
  if (!state.isCoopMode && weaponSys?.turrets?.length) {
    for (let i = 0; i < weaponSys.turrets.length; i++) {
      const t = weaponSys.turrets[i];
      if (t && t.shootsBullet && t.shellSpeed > 0) {
        return t.shellSpeed;
      }
    }
  }
  const baseCfg = CONFIG.WEAPONS?.basicBarrelBase || { bulletSpeed: 160 };
  const inc = CONFIG.PLAYER?.statIncrements || { shellSpeedMult: 0.14 };
  const speedStat = Number(stats?.shellSpeed) || 0;
  const gunnerLvl = Number(crewLevels?.gunner) || 0;
  const gunnerMult = 1.0 + gunnerLvl * (CONFIG.CREW?.gunnerBonus || 0);
  const firstTurret = chassisConfig?.turrets?.[0];
  const mSpeed = firstTurret && firstTurret.bulletSpeed !== undefined ? firstTurret.bulletSpeed : 1.0;
  const mLaunch = firstTurret && firstTurret.launchSpeed !== undefined ? firstTurret.launchSpeed : 1.0;
  return (baseCfg.bulletSpeed || 160) * (1.0 + speedStat * (inc.shellSpeedMult || 0.14)) * mSpeed * mLaunch * gunnerMult;
}

function cycleSquadStance() {
  if (state.isGameOver || state.inMenu) return;
  if (state.isCoopMode) {
    if (!coopClient.latestWorld?.allies?.length) return;
    coopClient.cycleStance();
    return;
  }
  if (!waveMgr.allies || waveMgr.allies.length === 0) return;
  const order = ['AUTO', 'FOLLOW', 'AGGRESSIVE', 'FARM'];
  const idx = order.indexOf(state.squadStance);
  state.squadStance = order[(idx + 1) % order.length];
  if (uiMgr) {
    uiMgr.showToast(`SQUAD ORDER: ${state.squadStance}`);
  }
  AllyCommunicationSystem.onStanceChanged(state.squadStance, waveMgr.allies, player);
}

function orderAllyEvolution(allyId, chassisKey) {
  if (state.isGameOver || state.inMenu || !state.isPlaying) return;
  const normalizedKey = (chassisKey === null || chassisKey === '' || chassisKey === 'random') ? null : String(chassisKey);
  if (state.isCoopMode) {
    if (!coopClient.latestWorld?.allies?.length) return;
    coopClient.setAllyEvolutionOrder(allyId, normalizedKey);
    return;
  }
  if (!waveMgr.allies || waveMgr.allies.length === 0) return;
  const unlocked = storageMgr?.data?.unlockedChassis || ['basic'];
  const crew = storageMgr?.data?.crewLevels || {};
  const ally = waveMgr.allies.find(a => a && (String(a.unitId) === String(allyId) || String(a.id) === String(allyId)));
  if (!ally) return;
  const res = ally.setOrderedEvolution(
    normalizedKey,
    unlocked,
    crew,
    Boolean(state.allyGodMode || ally.godMode),
    state.activeChassis,
    waveMgr.allies,
    waveMgr.waveNumber
  );
  if (!res.ok) {
    const msg = res.reason === 'locked'
      ? 'TANK LOCKED IN ARMORY'
      : (res.reason === 'unreachable' ? 'UNREACHABLE FROM CURRENT CHASSIS' : 'INVALID EVOLUTION ORDER');
    uiMgr?.showToast(msg);
    return;
  }
  const targetLabel = normalizedKey ? (CONFIG.CHASSIS?.[normalizedKey]?.name || normalizedKey).toUpperCase() : 'RANDOM';
  uiMgr?.showToast(`${String(ally.name || 'ALLY').toUpperCase()} EVOLUTION FOCUS: ${targetLabel}`);
}

function toggleSquadHud() {
  if (state.isGameOver || state.inMenu || !state.isPlaying) return;
  if (state.isCoopMode) {
    const w = coopClient.latestWorld;
    const otherHumans = (w?.players || []).filter(p => p.id !== state.coopSelfId).length;
    const alliesCount = (w?.allies || []).length;
    if (otherHumans + alliesCount === 0) return;
    state.squadHudMinimized = !state.squadHudMinimized;
    return;
  }
  if (!waveMgr.allies || waveMgr.allies.length === 0) return;
  state.squadHudMinimized = !state.squadHudMinimized;
}

function selfDestructPlayer() {
  if (state.isGameOver || state.inMenu) return;
  if (state.isCoopMode) {
    if (!coopClient.selfState || coopClient.selfState.isSpectating) return;
    coopClient.selfDestruct();
    state.autoFire = false;
    state.autoSpin = false;
    state.overrideAuto = false;
    if (mobileControls) {
      mobileControls.syncToggleStates(false, false, false);
      mobileControls.setInGameVisible(false);
    }
    if (uiMgr) {
      uiMgr.showToast('SELF DESTRUCT ACTIVATED');
    }
    return;
  }
  if (player.isDying) return;
  triggerSquadWipe();
  state.autoFire = false;
  state.autoSpin = false;
  state.overrideAuto = false;
  if (mobileControls) {
    mobileControls.syncToggleStates(false, false, false);
    mobileControls.setInGameVisible(false);
  }
  if (uiMgr) {
    uiMgr.showToast('SELF DESTRUCT ACTIVATED');
  }
  waveMgr.spawnShatterParticles(player.x, player.y, player.fillColor, 24);
}

function hasBlockingGameplayModalOpen() {
  return Boolean(
    (uiMgr?.tankEditor?.isOpen) ||
    (uiMgr?.tankEditorModal && !uiMgr.tankEditorModal.classList.contains('hidden')) ||
    (uiMgr?.legalModal && !uiMgr.legalModal.classList.contains('hidden')) ||
    (uiMgr?.profileModal && !uiMgr.profileModal.classList.contains('hidden')) ||
    (mobileControls && mobileControls.isSelfDestructPromptOpen()) ||
    (coopLobbyUI?.modal && !coopLobbyUI.modal.classList.contains('hidden')) ||
    (uiMgr?.adminPassModal && !uiMgr.adminPassModal.classList.contains('hidden')) ||
    (uiMgr?.adminModal && !uiMgr.adminModal.classList.contains('hidden')) ||
    (uiMgr?.settingsModal && !uiMgr.settingsModal.classList.contains('hidden')) ||
    (uiMgr?.armoryModal && !uiMgr.armoryModal.classList.contains('hidden')) ||
    (uiMgr?.evolutionTreeModal && !uiMgr.evolutionTreeModal.classList.contains('hidden')) ||
    (uiMgr?.allyEvolutionModal && !uiMgr.allyEvolutionModal.classList.contains('hidden')) ||
    (uiMgr?.enemyGlossaryModal && !uiMgr.enemyGlossaryModal.classList.contains('hidden')) ||
    (uiMgr?.achievementsModal && !uiMgr.achievementsModal.classList.contains('hidden')) ||
    (uiMgr?.dailyRewardsModal && !uiMgr.dailyRewardsModal.classList.contains('hidden')) ||
    (uiMgr?.authModal && !uiMgr.authModal.classList.contains('hidden'))
  );
}

function isCoopChatOpen() {
  const box = document.getElementById('coop-chat-box');
  return Boolean(box && !box.classList.contains('hidden'));
}

function clearActiveGameplayInputs() {
  if (input?.keys) {
    Object.keys(input.keys).forEach((k) => {
      input.keys[k] = false;
    });
  }
  if (input?.mouse) {
    input.mouse.isDown = false;
    input.mouse.isRightDown = false;
  }
}

const COOP_CHAT_MAX_HISTORY = 50;
const COOP_CHAT_FADE_DELAY_MS = 8000;
const COOP_CHAT_EXPIRE_DELAY_MS = 9300;
const coopChatHistoryTimers = new Set();

function resolveReadableChatColor(rawColor) {
  const fallback = '#7dd3fc';
  if (typeof rawColor !== 'string') return fallback;
  const trimmed = rawColor.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (!hexMatch) return fallback;
  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  let r = parseInt(hex.slice(0, 2), 16);
  let g = parseInt(hex.slice(2, 4), 16);
  let b = parseInt(hex.slice(4, 6), 16);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 135) {
    const lift = Math.min(0.72, (148 - lum) / 170);
    r = Math.round(r + (255 - r) * lift);
    g = Math.round(g + (255 - g) * lift);
    b = Math.round(b + (255 - b) * lift);
  }
  return `rgb(${r}, ${g}, ${b})`;
}

function clearCoopChatHistory(hideContainer = true) {
  coopChatHistoryTimers.forEach((id) => clearTimeout(id));
  coopChatHistoryTimers.clear();
  const historyEl = document.getElementById('coop-chat-history');
  const listEl = document.getElementById('coop-chat-history-list');
  if (listEl) {
    listEl.textContent = '';
  }
  if (historyEl) {
    historyEl.classList.remove('is-open');
    if (hideContainer) {
      historyEl.classList.add('hidden');
      historyEl.classList.remove('is-lifted');
      historyEl.style.setProperty('--chat-lift-y', '0px');
    } else {
      historyEl.classList.remove('hidden');
      uiMgr?.syncCoopChatHistoryOffset?.();
    }
  }
}

function setCoopChatHistoryOpen(open) {
  const historyEl = document.getElementById('coop-chat-history');
  const listEl = document.getElementById('coop-chat-history-list');
  if (!historyEl) return;
  historyEl.classList.toggle('is-open', Boolean(open));
  if (listEl) {
    listEl.scrollTop = listEl.scrollHeight;
  }
}

function appendCoopChatHistoryMessage(ev) {
  if (!state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;
  const historyEl = document.getElementById('coop-chat-history');
  const listEl = document.getElementById('coop-chat-history-list');
  if (!historyEl || !listEl) return;

  const text = String(ev?.text || '').trim();
  if (!text) return;
  const senderName = String(ev?.name || 'Player').trim() || 'Player';
  const accentColor = resolveReadableChatColor(ev?.color);

  historyEl.classList.remove('hidden');
  uiMgr?.syncCoopChatHistoryOffset?.();

  const row = document.createElement('div');
  row.className = 'coop-chat-entry';
  row.style.setProperty('--chat-accent', accentColor);

  if (ev?.isSpectating) {
    const specTag = document.createElement('span');
    specTag.className = 'coop-chat-spec-tag';
    specTag.textContent = 'SPEC';
    row.appendChild(specTag);
  }

  const nameSpan = document.createElement('span');
  nameSpan.className = 'coop-chat-sender';
  nameSpan.textContent = `<${senderName}>`;
  row.appendChild(nameSpan);
  row.appendChild(document.createTextNode(' '));

  const textSpan = document.createElement('span');
  textSpan.className = 'coop-chat-text';
  textSpan.textContent = text;
  row.appendChild(textSpan);

  const wasNearBottom = !historyEl.classList.contains('is-open') ||
    (listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 36);

  listEl.appendChild(row);
  while (listEl.children.length > COOP_CHAT_MAX_HISTORY) {
    listEl.removeChild(listEl.firstElementChild);
  }

  if (wasNearBottom) {
    listEl.scrollTop = listEl.scrollHeight;
  }

  const fadeTimer = setTimeout(() => {
    coopChatHistoryTimers.delete(fadeTimer);
    row.classList.add('is-fading');
  }, COOP_CHAT_FADE_DELAY_MS);
  coopChatHistoryTimers.add(fadeTimer);

  const expireTimer = setTimeout(() => {
    coopChatHistoryTimers.delete(expireTimer);
    row.classList.add('is-expired');
  }, COOP_CHAT_EXPIRE_DELAY_MS);
  coopChatHistoryTimers.add(expireTimer);
}

function openCoopChatBox() {
  if (!state.isCoopMode || !state.isPlaying || state.isGameOver || state.inMenu) return;
  if (hasBlockingGameplayModalOpen()) return;
  const box = document.getElementById('coop-chat-box');
  const chatInput = document.getElementById('coop-chat-input');
  if (!box || !chatInput) return;

  clearActiveGameplayInputs();
  box.classList.remove('hidden');
  setCoopChatHistoryOpen(true);
  chatInput.value = '';
  chatInput.focus();
}

function closeCoopChatBox(clearValue = true) {
  const box = document.getElementById('coop-chat-box');
  const chatInput = document.getElementById('coop-chat-input');
  if (chatInput) {
    if (clearValue) chatInput.value = '';
    if (document.activeElement === chatInput) {
      chatInput.blur();
    }
  }
  if (box) {
    box.classList.add('hidden');
  }
  setCoopChatHistoryOpen(false);
}

function setupInputs() {
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  const coopChatBox = document.getElementById('coop-chat-box');
  const coopChatInput = document.getElementById('coop-chat-input');
  const coopChatHistory = document.getElementById('coop-chat-history');
  if (coopChatHistory) {
    coopChatHistory.addEventListener('mousedown', (e) => {
      if (coopChatHistory.classList.contains('is-open')) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }
  if (coopChatBox) {
    coopChatBox.addEventListener('mousedown', (e) => {
      e.stopPropagation();
    });
  }
  if (coopChatInput) {
    coopChatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const text = coopChatInput.value.trim();
        if (text && state.isCoopMode && state.isPlaying && !state.isGameOver) {
          coopClient.sendChat(text);
        }
        closeCoopChatBox(true);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeCoopChatBox(true);
        return;
      }
      e.stopPropagation();
    });
    coopChatInput.addEventListener('keyup', (e) => {
      e.stopPropagation();
    });
    coopChatInput.addEventListener('blur', () => {
      if (isCoopChatOpen()) {
        closeCoopChatBox(true);
      }
    });
  }

  const evoOrderBtn = document.getElementById('ally-evo-order-btn');
  if (evoOrderBtn) {
    evoOrderBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      evoOrderBtn.blur();
      uiMgr?.toggleAllyEvolution(true);
    });
  }

  const stanceBtn = document.getElementById('ally-stance-btn');
  if (stanceBtn) {
    stanceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stanceBtn.blur();
      cycleSquadStance();
    });
  }

  const squadToggleBtn = document.getElementById('ally-squad-toggle-btn');
  if (squadToggleBtn) {
    squadToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      squadToggleBtn.blur();
      toggleSquadHud();
    });
  }

  const squadCornerTab = document.getElementById('ally-squad-corner-tab');
  if (squadCornerTab) {
    squadCornerTab.addEventListener('click', (e) => {
      e.stopPropagation();
      squadCornerTab.blur();
      toggleSquadHud();
    });
  }

  document.getElementById('spectator-mode-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget.blur();
    toggleCoopSpectateCameraMode();
  });

  document.getElementById('spectator-prev-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget.blur();
    cycleCoopSpectateTarget(-1);
  });

  document.getElementById('spectator-next-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget.blur();
    cycleCoopSpectateTarget(1);
  });

  window.addEventListener('keydown', (e) => {
    if (typeof e.key !== 'string') return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      return;
    }

    if (e.key === 'Escape' && isCoopChatOpen()) {
      e.preventDefault();
      closeCoopChatBox(true);
      return;
    }

    if (e.key === '`' || e.key === 'F2') {
      uiMgr.toggleAdminPanel(undefined, { silent: true });
      return;
    }

    if (e.key === 'Escape') {
      if (uiMgr?.tankEditor?.isOpen) {
        return;
      }
      if (uiMgr.legalModal && !uiMgr.legalModal.classList.contains('hidden')) {
        if (uiMgr.legal?.gateMode) {
          uiMgr.legal.decline();
        } else {
          uiMgr.hideLegal();
        }
        return;
      }
      if (mobileControls && mobileControls.isSelfDestructPromptOpen()) {
        mobileControls.hideSelfDestructPrompt();
        return;
      }
      if (uiMgr.profileModal && !uiMgr.profileModal.classList.contains('hidden')) {
        uiMgr.hideProfile();
        return;
      }
      if (coopLobbyUI?.modal && !coopLobbyUI.modal.classList.contains('hidden')) {
        coopLobbyUI.close(true);
        return;
      }
      if (uiMgr.adminPassModal && !uiMgr.adminPassModal.classList.contains('hidden')) {
        uiMgr.hideAdminPassModal();
        return;
      }
      if (uiMgr.adminModal && !uiMgr.adminModal.classList.contains('hidden')) {
        uiMgr.hideAdminPanel();
        return;
      }
      if (uiMgr.settingsModal && !uiMgr.settingsModal.classList.contains('hidden')) {
        uiMgr.hideSettings();
        return;
      }
      if (uiMgr.allyEvolutionModal && !uiMgr.allyEvolutionModal.classList.contains('hidden')) {
        uiMgr.hideAllyEvolution();
        return;
      }
      if (uiMgr.armoryModal && !uiMgr.armoryModal.classList.contains('hidden')) {
        uiMgr.hideArmory();
        return;
      }
      if (uiMgr.evolutionTreeModal && !uiMgr.evolutionTreeModal.classList.contains('hidden')) {
        uiMgr.hideEvolutionTree();
        return;
      }
      if (uiMgr.enemyGlossaryModal && !uiMgr.enemyGlossaryModal.classList.contains('hidden')) {
        uiMgr.hideEnemyGlossary();
        return;
      }
      if (uiMgr.achievementsModal && !uiMgr.achievementsModal.classList.contains('hidden')) {
        uiMgr.hideAchievements();
        return;
      }
      if (uiMgr.dailyRewardsModal && !uiMgr.dailyRewardsModal.classList.contains('hidden')) {
        uiMgr.hideDailyRewards();
        return;
      }
      if (uiMgr.authModal && !uiMgr.authModal.classList.contains('hidden')) {
        uiMgr.hideAuthModal();
        return;
      }
    }

    if (state.inMenu || !state.isPlaying || state.isGameOver) {
      return;
    }

    if (e.key === 'Enter' && state.isCoopMode && !hasBlockingGameplayModalOpen()) {
      e.preventDefault();
      if (!e.repeat) {
        openCoopChatBox();
      }
      return;
    }

    if (isCoopChatOpen()) {
      return;
    }

    if (e.key === 'Tab') {
      const hasOpenModal = hasBlockingGameplayModalOpen();
      if (!hasOpenModal) {
        e.preventDefault();
        if (!e.repeat) toggleSquadHud();
        return;
      }
    }

    const lower = e.key.toLowerCase();
    input.keys[lower] = true;

    if (state.isCoopMode && coopClient.selfState?.isSpectating) {
      if (lower === 'f' && !e.repeat) toggleCoopSpectateCameraMode();
      if (lower === 'q' && !e.repeat) cycleCoopSpectateTarget(-1);
      if (lower === 'e' && !e.repeat) cycleCoopSpectateTarget(1);
      if (lower === 'y' && !e.repeat) uiMgr.toggleEvolutionTree(true);
      if (lower === 'm' && !e.repeat) uiMgr.toggleAllyEvolution(true);
      return;
    }

    if (lower === 'e') toggleAutoFire();
    if (lower === 'c') toggleAutoSpin();
    if (lower === 'r' && !e.repeat) toggleOverride();
    if (lower === 'q' && !e.repeat) triggerPlayerDash();
    if (lower === 'g' && !e.repeat) cycleSquadStance();
    if (lower === 'o') selfDestructPlayer();
    if (lower === 'n') uiMgr.toggleEvolutionPanel();
    if (lower === 'u') uiMgr.toggleStatPanel();
    if (lower === 'y' && !e.repeat) uiMgr.toggleEvolutionTree(true);
    if (lower === 'm' && !e.repeat) uiMgr.toggleAllyEvolution(true);

    if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key) && state.statPoints > 0) {
      const statDef = CONFIG.PLAYER.statDefinitions[parseInt(e.key, 10) - 1];
      if (statDef) {
        handleStatUpgrade(statDef.key);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (typeof e.key !== 'string') return;
    input.keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener('mousemove', (e) => {
    input.mouse.screenX = e.clientX;
    input.mouse.screenY = e.clientY;
  });

  window.addEventListener('mousedown', (e) => {
    if (state.inMenu || !state.isPlaying || state.isGameOver) {
      input.mouse.isDown = false;
      input.mouse.isRightDown = false;
      return;
    }
    if (e.target && e.target.closest?.('#coop-chat-box, #coop-chat-history, #player-profile-modal, #evolution-tree-modal, #ally-evolution-modal, #admin-panel-modal, #settings-modal, #armory-modal, #self-destruct-modal, #auth-modal, #game-over-modal, #main-menu-overlay, #mobile-controls-layer, #stat-upgrade-panel, #stat-corner-tab, #falo-upgrade-panel, #ally-squad-hud, #ally-squad-corner-tab, #spectator-hud-banner, .hud-panel, button')) {
      input.mouse.isDown = false;
      input.mouse.isRightDown = false;
      return;
    }
    if (e.button === 0) input.mouse.isDown = true;
    if (e.button === 2) input.mouse.isRightDown = true;
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) input.mouse.isDown = false;
    if (e.button === 2) input.mouse.isRightDown = false;
  });

  window.addEventListener('blur', () => {
    input.mouse.isDown = false;
    input.mouse.isRightDown = false;
    input.mouse.wasRightDown = false;
    input.keys = {};
    camera.isScoping = false;
  });
}

function setActiveChassis(chassisKey, { fromEvolution = false } = {}) {
  state.activeChassis = chassisKey;

  const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
  if (!fromEvolution) {
    const chassisMilestone = getCurrentMilestone(chassisCfg.reqLevel || 0);
    if (chassisMilestone < state.lastEvolvedMilestone) {
      state.lastEvolvedMilestone = chassisMilestone;
    }
    if (chassisMilestone < getCurrentMilestone(state.level)) {
      state.ignoredMilestone = 0;
    }
  }
  const smasherCfg = CONFIG.PLAYER.smasherRules;
  const blockBullets = chassisCfg.statRules ? Boolean(chassisCfg.statRules.blockBulletStats) : (chassisKey === 'smasher');
  if (blockBullets) {
    let refunded = 0;
    smasherCfg.blockedStats.forEach(key => {
      if (state.stats[key] > 0) {
        refunded += state.stats[key];
        state.stats[key] = 0;
      }
    });
    if (refunded > 0) {
      state.statPoints += refunded;
    }
  }

  weaponSys.loadChassisConfig(chassisKey);
  player.sonarTimer = 0;
  camera.isScoping = false;
  applyCrewAndStatModifiers();

  const chassisSelect = document.getElementById('adm-chassis-select');
  if (chassisSelect && chassisSelect.value !== chassisKey) {
    chassisSelect.value = chassisKey;
  }
  if (uiMgr) {
    uiMgr.updateAdminTankPreview(chassisKey);
    uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
  }

  checkEvolutionProgression();
  uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
  if (uiMgr?.adminModal?.classList.contains('active')) {
    uiMgr.refreshAdminPlayerControls?.();
  }
}

function handleEvolutionSelect(chassisKey) {
  if (state.isCoopMode) {
    coopClient.selectEvolution(chassisKey);
    return;
  }
  const chosenReq = CONFIG.CHASSIS[chassisKey]?.reqLevel || 0;
  state.lastEvolvedMilestone = getCurrentMilestone(chosenReq) || getCurrentMilestone(state.level);
  state.ignoredMilestone = 0;
  setActiveChassis(chassisKey, { fromEvolution: true });
}

function handleEvolutionIgnore() {
  if (state.isCoopMode) {
    coopClient.ignoreEvolution();
    return;
  }
  const currentMilestone = getCurrentMilestone(state.level);
  state.ignoredMilestone = currentMilestone > 0 ? currentMilestone : 1;
  checkEvolutionProgression();
}

function checkEvolutionProgression() {
  if (!uiMgr) return;
  const currentMilestone = getCurrentMilestone(state.level);

  if (currentMilestone === 0) {
    const tier1CustomKeys = state.ignoredMilestone < 1 && state.lastEvolvedMilestone === 0
      ? getAvailableEvolutions(state.level, state.activeChassis).filter(k => Boolean(CONFIG.CHASSIS[k]?.isCustomTank))
      : [];
    uiMgr.renderFaloUpgradeUI(tier1CustomKeys, handleEvolutionSelect, handleEvolutionIgnore);
    return;
  }

  if (state.lastEvolvedMilestone >= currentMilestone || state.ignoredMilestone >= currentMilestone) {
    uiMgr.renderFaloUpgradeUI([], handleEvolutionSelect, handleEvolutionIgnore);
    return;
  }

  const availableKeys = getAvailableEvolutions(state.level, state.activeChassis);
  uiMgr.renderFaloUpgradeUI(availableKeys, handleEvolutionSelect, handleEvolutionIgnore);
}

function updatePlayer(dt) {
  if (state.isGameOver || state.inMenu) return;
  const chassisConfig = CONFIG.CHASSIS[state.activeChassis] || CONFIG.CHASSIS.basic;

  if (player.isDying) {
    player.deathTimer += dt;
    const progress = Math.min(1.0, player.deathTimer / Math.max(0.01, player.deathDuration || 0.36));
    const expandProgress = 1.0 - Math.pow(1.0 - progress, 2.4);
    player.deathScale = 1.0 + expandProgress * 0.9;
    player.deathAlpha = Math.max(0, Math.pow(1.0 - progress, 2.1));

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.vx *= 0.94;
    player.vy *= 0.94;

    const camSmoothAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.smoothness, dt * 60);
    camera.x += (player.x - camera.x) * camSmoothAlpha;
    camera.y += (player.y - camera.y) * camSmoothAlpha;

    if (player.deathTimer >= player.deathDuration) {
      triggerGameOver();
    }
    return;
  }

  if (player.isDowned) {
    player.vx *= Math.max(0, 1 - 6.0 * dt);
    player.vy *= Math.max(0, 1 - 6.0 * dt);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.cloakAlpha = 1.0;

    const camSmoothAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.smoothness, dt * 60);
    const zoomAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.zoomLerpSpeed, dt * 60);
    let camTargetX = player.x;
    let camTargetY = player.y;
    const isMobileMode = Boolean(mobileControls && mobileControls.isMobile);
    if (!state.autoSpin && !isMobileMode) {
      const leanFactor = isSniperLeanChassis(state.activeChassis, chassisConfig)
        ? CONFIG.CAMERA.sniperLeanFactor
        : (CONFIG.CAMERA.globalLeanFactor ?? 0.04);
      const mouseWorldX = (input.mouse.screenX - canvasMgr.width / 2) / camera.zoom + camera.x;
      const mouseWorldY = (input.mouse.screenY - canvasMgr.height / 2) / camera.zoom + camera.y;
      camTargetX += (mouseWorldX - player.x) * leanFactor;
      camTargetY += (mouseWorldY - player.y) * leanFactor;
    }
    camera.x += (camTargetX - camera.x) * camSmoothAlpha;
    camera.y += (camTargetY - camera.y) * camSmoothAlpha;
    camera.zoom += (camera.targetZoom - camera.zoom) * zoomAlpha;

    return;
  }

  const growthCfg = CONFIG.PLAYER.growthScaling;
  const growthLevel = Math.min(growthCfg.maxGrowthLevel, state.level);
  const baseDiameter = growthCfg.baseDiameter || 50;
  const growthExponent = growthCfg.growthExponent || 1.01;
  const tankDiameter = baseDiameter * Math.pow(growthExponent, growthLevel - 1);
  player.radius = (tankDiameter / 2) * ((chassisConfig && chassisConfig.radiusMultiplier) || 1.0);

  const levelZoomMult = 1.0 + (growthLevel - 1) * growthCfg.cameraZoomIncreasePerLevel;
  camera.targetZoom = ((chassisConfig.cameraZoom || CONFIG.CAMERA.defaultZoom) / levelZoomMult) * getViewportZoomFactor();

  if (player.iFrameTimer > 0) player.iFrameTimer -= dt;
  if (player.flashTimer > 0) player.flashTimer = Math.max(0, player.flashTimer - dt);
  if (player.flashCooldown > 0) player.flashCooldown = Math.max(0, player.flashCooldown - dt);
  if (player.dashTimer > 0) player.dashTimer -= dt;
  if (player.lastAttackerTimer > 0) {
    player.lastAttackerTimer = Math.max(0, player.lastAttackerTimer - dt);
    if (player.lastAttackerTimer <= 0 || !player.lastAttacker || player.lastAttacker.dead || player.lastAttacker.destroyed) {
      player.lastAttacker = null;
    }
  }

  player.timeSinceLastDamage += dt;

  const regenStat = state.stats.regenRate || 0;
  const activeChassisCfg = CONFIG.CHASSIS[state.activeChassis] || {};
  const minRegenDelay = Math.max(0, Number(activeChassisCfg.inCombatRegenDelay) || 0);
  const regenRate = (CONFIG.PLAYER.baseRegenRate + (regenStat * CONFIG.PLAYER.regenRatePerPoint)) * (activeChassisCfg.regenMultiplier || 1.0);
  if (player.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay || (regenStat > 0 && player.timeSinceLastDamage >= minRegenDelay)) {
    const activeRegen = (player.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay)
      ? (regenRate * CONFIG.PLAYER.outOfCombatRegenMult)
      : regenRate;
    player.hp = Math.min(player.maxHp, player.hp + activeRegen * dt * (player.maxHp / CONFIG.PLAYER.baseMaxHp));
  }
  const selfHealPct = Math.max(0, Number(activeChassisCfg.selfHealPercentPerSec) || 0);
  if (selfHealPct > 0 && !player.isDying && !player.isDowned && player.hp > 0 && player.hp < player.maxHp && Number.isFinite(player.maxHp)) {
    const healPowerBonus = 1 + (state.stats.shellDamage || 0) * 0.05;
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * selfHealPct * healPowerBonus * dt);
  }

  const armorLayers = getOuterArmorLayers(chassisConfig);
  const hasSpinningCustomParts = Array.isArray(chassisConfig.customParts) && chassisConfig.customParts.some(p => p.rotationMode === 'spin');
  if (armorLayers.length > 0 || chassisConfig.orbitShield || chassisConfig.extraOrbitShields?.length || chassisConfig.bodyEmblem?.spinSpeed || hasSpinningCustomParts) {
    state.outerArmorTime += dt;
    player.outerArmorTime = state.outerArmorTime;
    if (armorLayers.length > 0 && armorLayers[0].spinSpeed) {
      state.outerArmorAngle += armorLayers[0].spinSpeed * dt;
    }
  }

  if (Array.isArray(chassisConfig.customParts) && chassisConfig.customParts.length > 0) {
    if (!player.customPartStates || typeof player.customPartStates !== 'object') {
      player.customPartStates = {};
    }
    const statMultFor = (statName) => {
      if (!statName || statName === 'none') return 1.0;
      const pts = Number(state.stats[statName]) || 0;
      return 1 + pts * 0.14;
    };
    for (let i = 0; i < chassisConfig.customParts.length; i++) {
      const cp = chassisConfig.customParts[i];
      if (cp.partType !== 'hitbox' || cp.hitbox?.hitsGoTo !== 'part') continue;
      const baseHp = Math.max(1, Number(cp.hitbox?.health) || 100);
      const maxHp = baseHp * statMultFor(cp.hitbox?.healthStat);
      let pState = player.customPartStates[cp.id];
      if (!pState) {
        pState = { hp: maxHp, maxHp, broken: false, regenTimer: 0 };
        player.customPartStates[cp.id] = pState;
      } else if (Math.abs(pState.maxHp - maxHp) > 0.5) {
        const ratio = pState.maxHp > 0 ? pState.hp / pState.maxHp : 1;
        pState.maxHp = maxHp;
        if (!pState.broken) pState.hp = Math.min(maxHp, maxHp * ratio);
      }
      if (pState.regenTimer > 0) {
        pState.regenTimer = Math.max(0, pState.regenTimer - dt);
      } else if (pState.broken) {
        pState.broken = false;
        pState.hp = Math.max(1, pState.maxHp * 0.25);
      } else if (pState.hp < pState.maxHp) {
        const regenPerSec = Math.max(0, Number(cp.hitbox?.regenPerSec) || 0) * statMultFor(cp.hitbox?.regenStat);
        if (regenPerSec > 0) {
          pState.hp = Math.min(pState.maxHp, pState.hp + regenPerSec * dt);
        }
      }
    }
  }

  let rawThrottle = 0;
  let rawSteer = 0;
  if (input.keys['w'] || input.keys['arrowup']) rawThrottle += 1;
  if (input.keys['s'] || input.keys['arrowdown']) rawThrottle -= 1;
  if (input.keys['a'] || input.keys['arrowleft']) rawSteer -= 1;
  if (input.keys['d'] || input.keys['arrowright']) rawSteer += 1;

  let dirX = rawSteer;
  let dirY = -rawThrottle;

  if (dirX !== 0 && dirY !== 0) {
    dirX *= 0.7071;
    dirY *= 0.7071;
  }

  if (mobileControls && (mobileControls.moveVec.x !== 0 || mobileControls.moveVec.y !== 0)) {
    dirX += mobileControls.moveVec.x;
    dirY += mobileControls.moveVec.y;
    const len = Math.hypot(dirX, dirY);
    if (len > 1) {
      dirX /= len;
      dirY /= len;
    }
  }

  const isMobileMode = Boolean(mobileControls && mobileControls.isMobile);
  const riverSpeedMult = getRiverSpeedMultiplier(player.x, player.y);
  const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
  const accel = (player.accel || CONFIG.PLAYER.acceleration) * riverSpeedMult * waterDragMult;
  const realTankCfg = chassisConfig && chassisConfig.realTankPhysics ? chassisConfig.realTankPhysics : null;
  player.useHullTrackAngle = Boolean(realTankCfg);
  let realTankDrive = null;
  let weaponMoveDirX = dirX;
  let weaponMoveDirY = dirY;
  if (realTankCfg) {
    const moveStatMult = 1 + (state.stats.moveSpeed || 0) * CONFIG.PLAYER.statIncrements.moveSpeedMult;
    realTankDrive = stepRealTankDrive(player, dt, {
      realTankConfig: realTankCfg,
      baseDrag: CONFIG.PLAYER.drag,
      accel,
      riverSpeedMult,
      moveSpeedStatMult: moveStatMult,
      isMobile: isMobileMode,
      moveX: mobileControls?.moveVec?.x || 0,
      moveY: mobileControls?.moveVec?.y || 0,
      rawThrottle,
      rawSteer
    });
    weaponMoveDirX = realTankDrive.dashDirX;
    weaponMoveDirY = realTankDrive.dashDirY;
  } else {
    player.vx += dirX * accel * dt;
    player.vy += dirY * accel * dt;
    player.hullAngle = player.angle;
    player.hullAngVel = 0;
  }

  mobileControls?.stepFrame();
  if (isMobileMode && !player.isDying && !player.isSpawning) {
    mobileControls.updateAimAssist({
      shooterX: player.x,
      shooterY: player.y,
      bulletSpeed: getEstimatedBulletSpeed(chassisConfig, state.stats, storageMgr.data.crewLevels),
      enemies: waveMgr?.enemies || [],
      shapes: waveMgr?.shapes || []
    });
  }
  mobileControls?.syncChassisCapabilities(chassisConfig);
  const mobileFiring = Boolean(mobileControls && mobileControls.aimState.isFiring);
  const mobileAltFiring = Boolean(isMobileMode && mobileControls && mobileControls.aimState.isAltFiring);
  const mobileScopeActive = Boolean(isMobileMode && mobileControls && mobileControls.aimState.isScoping);
  const rightDown = isMobileMode ? mobileAltFiring : Boolean(input.mouse.isRightDown);
  const hasCameraScope = Boolean(chassisConfig && chassisConfig.cameraScope);
  const hasRightClickAimLock = Boolean(chassisConfig && chassisConfig.rightClickAimLock);
  const hasRightClickDetonate = Boolean(chassisConfig?.turrets?.some(t =>
    t.missileProfile?.detonation?.onRightClick ||
    t.detonationProfile?.onRightClick ||
    t.weapon?.detonationProfile?.onRightClick ||
    t.weapon?.customProjectile?.burst?.onRightClick ||
    t.weapon?.droneOptions?.customProjectile?.burst?.onRightClick
  ));
  const hasSecondaryFire = Boolean(chassisConfig?.turrets?.some(t => t.fireTrigger === 'secondary'));
  const hasManualDroneSpawn = Boolean(chassisConfig?.manualDroneSpawn || chassisConfig?.turrets?.some(t => t.manualDroneSpawn || t.weapon?.manualDroneSpawn));
  const hasSatelliteControl = Boolean(chassisConfig?.satelliteConfig);
  const isScopeHeld = hasCameraScope && (isMobileMode
    ? mobileScopeActive
    : Boolean(input.keys && input.keys['shift']));
  const isAimLocked = hasRightClickAimLock && rightDown;
  const detonatePressed = hasRightClickDetonate && rightDown && !input.mouse.wasRightDown;
  input.mouse.wasRightDown = rightDown;
  const pointerFiring =
    (!isMobileMode && input.mouse.isDown) ||
    (!hasRightClickAimLock && !hasRightClickDetonate && !hasSecondaryFire && !hasManualDroneSpawn && !hasSatelliteControl && (isMobileMode ? mobileAltFiring : (!hasCameraScope && input.mouse.isRightDown)));
  const primarySharedFire = Boolean(input.keys && input.keys[' ']) || state.autoFire || mobileFiring;
  const secondaryAutoAllowed = chassisConfig?.secondaryAutoFire !== false;
  const secondarySpaceAllowed = chassisConfig?.secondarySpaceFire !== false;
  const secondarySharedFire = (secondarySpaceAllowed && Boolean(input.keys && input.keys[' '])) || (state.autoFire && secondaryAutoAllowed);
  const isFiring = pointerFiring || primarySharedFire;
  const weaponFireInput = hasSecondaryFire
    ? {
        primary: (!isMobileMode && input.mouse.isDown) || primarySharedFire,
        secondary: rightDown || secondarySharedFire
      }
    : isFiring;

  let droneMode = 'IDLE';
  let droneTargetX = input.mouse.worldX;
  let droneTargetY = input.mouse.worldY;
  if (isMobileMode) {
    const mobileDirAngle = mobileControls?.aimState?.hasAimed ? mobileControls.aimState.angle : player.angle;
    if (mobileAltFiring) {
      droneMode = 'REPEL';
      const aimDist = 140 + (mobileControls?.aimState?.magnitude || 0.5) * 320;
      droneTargetX = player.x + Math.cos(mobileDirAngle) * aimDist;
      droneTargetY = player.y + Math.sin(mobileDirAngle) * aimDist;
    } else if (mobileControls && mobileControls.aimState.isFiring) {
      droneMode = 'ATTRACT';
      const aimDist = 140 + (mobileControls.aimState.magnitude || 0.5) * 320;
      droneTargetX = player.x + Math.cos(mobileDirAngle) * aimDist;
      droneTargetY = player.y + Math.sin(mobileDirAngle) * aimDist;
    } else if (state.autoFire && mobileControls && mobileControls.aimState.hasAimed) {
      droneMode = 'ATTRACT';
      droneTargetX = player.x + Math.cos(mobileControls.aimState.angle) * 300;
      droneTargetY = player.y + Math.sin(mobileControls.aimState.angle) * 300;
    } else if (state.overrideAuto && mobileControls && mobileControls.aimState.hasAimed) {
      droneTargetX = player.x + Math.cos(mobileControls.aimState.angle) * 300;
      droneTargetY = player.y + Math.sin(mobileControls.aimState.angle) * 300;
    }
  } else {
    const attractPressed = input.mouse.isDown || Boolean(input.keys && input.keys[' ']);
    const repelPressed = input.mouse.isRightDown || (!isScopeHeld && Boolean(input.keys && input.keys['shift']));
    if (attractPressed) {
      droneMode = 'ATTRACT';
    } else if (repelPressed) {
      droneMode = 'REPEL';
    } else if (state.autoFire) {
      droneMode = 'ATTRACT';
    }
  }

  const manualPrimaryHeld = (!isMobileMode && (input.mouse.isDown || Boolean(input.keys && input.keys[' ']))) || mobileFiring;
  const satelliteExpand = !isMobileMode && (input.mouse.isDown || Boolean(input.keys && input.keys[' ']));
  const satelliteContract = isMobileMode ? mobileAltFiring : (input.mouse.isRightDown || Boolean(input.keys && input.keys['shift']));
  let satelliteTargetRadius;
  if (isMobileMode && hasSatelliteControl && mobileControls && mobileControls.aimState.isFiring && !mobileAltFiring) {
    const satCfg = chassisConfig.satelliteConfig;
    const minSatR = satCfg.minOrbitRadius ?? 58;
    const maxSatR = satCfg.maxOrbitRadius ?? 390;
    const mag = Math.max(0, Math.min(1, mobileControls.aimState.magnitude || 0));
    satelliteTargetRadius = minSatR + (maxSatR - minSatR) * mag;
  }
  const dashPressed = Boolean(state.dashRequested || (!isMobileMode && input.keys && input.keys['q']));
  state.dashRequested = false;
  const recoilImpulse = weaponSys.update(
    dt,
    player,
    weaponFireInput,
    {
      mode: droneMode,
      targetX: droneTargetX,
      targetY: droneTargetY,
      spinReverse: Boolean(rightDown),
      waveInvert: Boolean(rightDown || (!isMobileMode && input.keys && input.keys['shift'])),
      satelliteExpand,
      satelliteContract,
      satelliteTargetRadius,
      overrideAuto: Boolean(state.overrideAuto),
      autoCycleCharge: Boolean(state.autoFire && !manualPrimaryHeld),
      detonatePressed,
      dashPressed,
      moveDirX: weaponMoveDirX,
      moveDirY: weaponMoveDirY,
      friendlyUnits: waveMgr.allies
    },
    waveMgr.enemies,
    waveMgr.shapes
  );
  player.vx += recoilImpulse.x;
  player.vy += recoilImpulse.y;

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (realTankCfg) {
    applyRealTankDrag(player, dt, {
      realTankConfig: realTankCfg,
      waterDragMult,
      throttle: realTankDrive ? realTankDrive.throttle : 0
    });
  } else {
    const effDrag = CONFIG.PLAYER.drag * (chassisConfig?.dragMultiplier || 1.0) * waterDragMult;
    player.vx -= player.vx * effDrag * dt;
    player.vy -= player.vy * effDrag * dt;
  }

  if (chassisConfig.stealth) {
    const sCfg = chassisConfig.stealth;
    const minAlpha = sCfg.minAlpha !== undefined ? sCfg.minAlpha : 0.06;
    const fadeInTime = Math.max(0.2, sCfg.fadeInTime || 2.0);
    const fadeOutTime = Math.max(0.1, sCfg.fadeOutTime || 0.4);
    const hasMoveInput = Math.abs(dirX) > 0.01 || Math.abs(dirY) > 0.01;
    const isMoving = Boolean(sCfg.requireStationary) && (hasMoveInput || Math.hypot(player.vx, player.vy) > 35);
    const autoFireBreaks = state.autoFire && !weaponSys.isDroneClass;
    let enemyNearReveal = false;
    const revealDist = Number(sCfg.revealDistance) || 0;
    if (revealDist > 0 && waveMgr?.enemies?.length) {
      const revealSq = revealDist * revealDist;
      for (let i = 0; i < waveMgr.enemies.length; i++) {
        const e = waveMgr.enemies[i];
        if (!e || e.dead || e.destroyed) continue;
        const dx = e.x - player.x;
        const dy = e.y - player.y;
        if (dx * dx + dy * dy <= revealSq) {
          enemyNearReveal = true;
          break;
        }
      }
    }

    if (autoFireBreaks || isMoving || enemyNearReveal) {
      player.sonarTimer = 0;
      player.cloakAlpha = Math.min(1.0, (player.cloakAlpha ?? 1.0) + ((1.0 - minAlpha) / fadeOutTime) * dt);
    } else if (weaponSys.firedThisFrame) {
      player.sonarTimer = 0;
      const bump = sCfg.shotRevealBump !== undefined ? sCfg.shotRevealBump : 0.55;
      player.cloakAlpha = Math.min(1.0, Math.max(player.cloakAlpha ?? 1.0, 0.35) + bump);
    } else if (weaponSys.summonedDroneThisFrame && sCfg.revealOnDroneSummon) {
      const revealAlpha = sCfg.summonRevealAlpha !== undefined ? sCfg.summonRevealAlpha : 0.85;
      player.cloakAlpha = Math.max(player.cloakAlpha ?? minAlpha, revealAlpha);
      player.sonarTimer = Math.max(0.15, sCfg.summonFadeTime || 0.45);
    } else if (player.sonarTimer > 0) {
      player.sonarTimer = Math.max(0, player.sonarTimer - dt);
      const summonFadeTime = Math.max(0.15, sCfg.summonFadeTime || 0.45);
      player.cloakAlpha = Math.max(minAlpha, (player.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / summonFadeTime) * dt);
    } else {
      player.cloakAlpha = Math.max(minAlpha, (player.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / fadeInTime) * dt);
      if (player.cloakAlpha <= minAlpha + 0.02) {
        player.stealthHitCount = 0;
      }
    }
  } else {
    player.cloakAlpha = 1.0;
    player.sonarTimer = 0;
    player.stealthHitCount = 0;
  }

  let camTargetX = player.x;
  let camTargetY = player.y;

  const sniperLeanActive = isSniperLeanChassis(state.activeChassis, chassisConfig);

  if (hasCameraScope && isScopeHeld) {
    if (isMobileMode) {
      camera.isScoping = true;
      const maxShift = chassisConfig.cameraScope.maxDistance || 1100;
      const shiftDist = Math.min(maxShift, Math.max(440, maxShift * 0.72));
      const dirAngle = mobileControls?.aimState?.hasAimed ? mobileControls.aimState.angle : player.angle;
      camera.scopeX = player.x + Math.cos(dirAngle) * shiftDist;
      camera.scopeY = player.y + Math.sin(dirAngle) * shiftDist;
    } else if (!camera.isScoping) {
      camera.isScoping = true;
      const dx = input.mouse.worldX - player.x;
      const dy = input.mouse.worldY - player.y;
      const dist = Math.hypot(dx, dy);
      const maxShift = chassisConfig.cameraScope.maxDistance || 1100;
      const mult = chassisConfig.cameraScope.distanceMultiplier || 1.45;
      const shiftDist = Math.min(maxShift, dist * mult);
      const dirAngle = dist > 1 ? Math.atan2(dy, dx) : player.angle;
      camera.scopeX = player.x + Math.cos(dirAngle) * shiftDist;
      camera.scopeY = player.y + Math.sin(dirAngle) * shiftDist;
    }
    camTargetX = camera.scopeX;
    camTargetY = camera.scopeY;
  } else {
    camera.isScoping = false;
    if (!state.autoSpin && !isMobileMode) {
      const leanFactor = sniperLeanActive
        ? CONFIG.CAMERA.sniperLeanFactor
        : (CONFIG.CAMERA.globalLeanFactor ?? 0.04);
      camTargetX += (input.mouse.worldX - player.x) * leanFactor;
      camTargetY += (input.mouse.worldY - player.y) * leanFactor;
    }
  }

  if (player.isSpawning) {
    player.spawnTimer += dt;
    const sp = Math.min(1, player.spawnTimer / (player.spawnDuration || 0.48));
    const easeOut = 1 - Math.pow(1 - sp, 3);
    player.spawnScale = 0.35 + (1.0 - 0.35) * easeOut;
    player.spawnAlpha = 0.25 + (1.0 - 0.25) * easeOut;
    if (sp >= 1) {
      player.isSpawning = false;
      player.spawnScale = 1.0;
      player.spawnAlpha = 1.0;
    }
  }

  const camSmoothAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.smoothness, dt * 60);
  camera.x += (camTargetX - camera.x) * camSmoothAlpha;
  camera.y += (camTargetY - camera.y) * camSmoothAlpha;

  if (camera.spawnZoomTimer > 0) {
    camera.spawnZoomTimer = Math.max(0, camera.spawnZoomTimer - dt);
    const zProgress = 1 - (camera.spawnZoomTimer / (camera.spawnZoomDuration || 0.72));
    const zEase = 1 - Math.pow(1 - zProgress, 3);
    const startZ = camera.spawnZoomStart || (camera.targetZoom * 0.42);
    camera.zoom = startZ + (camera.targetZoom - startZ) * zEase;
    if (canvasMgr?.canvas && !canvasMgr.isMobile) {
      const blurPx = Math.pow(1 - zProgress, 1.35) * 10;
      activeCanvasBlurPx = blurPx > 0.08 ? blurPx : 0;
    }
  } else {
    const zoomAlpha = 1 - Math.pow(1 - CONFIG.CAMERA.zoomLerpSpeed, dt * 60);
    camera.zoom += (camera.targetZoom - camera.zoom) * zoomAlpha;
  }

  input.mouse.worldX = (input.mouse.screenX - canvasMgr.width / 2) / camera.zoom + camera.x;
  input.mouse.worldY = (input.mouse.screenY - canvasMgr.height / 2) / camera.zoom + camera.y;

  const limitTraverseDeg = chassisConfig?.realTankPhysics?.gunTraverseLimitDeg || 0;
  if (chassisConfig?.realTankPhysics?.fixedTurretToHull && !(limitTraverseDeg > 0)) {
    player.angle = Number.isFinite(player.hullAngle) ? player.hullAngle : player.angle;
  } else if (limitTraverseDeg > 0) {
    let targetAngle = null;
    if (isMobileMode) {
      if (mobileControls.aimState.hasAimed) {
        targetAngle = mobileControls.aimState.angle;
      }
    } else {
      const dx = input.mouse.worldX - player.x;
      const dy = input.mouse.worldY - player.y;
      if (dx * dx + dy * dy > 0.0001) {
        targetAngle = Math.atan2(dy, dx);
      }
    }
    player.angle = stepLimitedCasemateAim(player.angle, player.hullAngle, targetAngle, dt, chassisConfig);
  } else if (state.autoSpin) {
    const spinRate = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
      ? Math.min(1.35, chassisConfig.turnSpeed)
      : 1.35;
    player.angle += spinRate * dt;
    if (player.angle > Math.PI) player.angle -= Math.PI * 2;
    else if (player.angle < -Math.PI) player.angle += Math.PI * 2;
  } else if (chassisConfig.alwaysAutoSpin || Math.abs(Number(chassisConfig.autoRotateSpeed) || 0) > 0.01) {
    const radSpeed = Math.abs(Number(chassisConfig.autoRotateSpeed) || 0) > 0.01
      ? ((Number(chassisConfig.autoRotateSpeed) * Math.PI) / 180)
      : (chassisConfig.autoSpinSpeed || 0.55);
    player.angle += radSpeed * dt;
    if (player.angle > Math.PI) player.angle -= Math.PI * 2;
    else if (player.angle < -Math.PI) player.angle += Math.PI * 2;
  } else if (isAimLocked) {
    // Hold right-click to lock launcher facing direction while moving cursor controls boomerang reach
  } else {
    let targetAngle = null;
    if (isMobileMode) {
      if (mobileControls.aimState.hasAimed) {
        targetAngle = mobileControls.aimState.angle;
      }
    } else {
      const dx = input.mouse.worldX - player.x;
      const dy = input.mouse.worldY - player.y;
      if (dx * dx + dy * dy > 0.0001) {
        targetAngle = Math.atan2(dy, dx);
      }
    }

    if (targetAngle !== null) {
      const rotaryCfg = weaponSys?.rotaryCfg;
      const rotarySpin = rotaryCfg ? (weaponSys.rotarySpin || 0) : 0;
      const baseTurnSpeed = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
        ? chassisConfig.turnSpeed
        : null;
      let effectiveTurnSpeed = baseTurnSpeed;
      if (rotaryCfg && !rotaryCfg.autoTurretRotary && rotarySpin > 0.01) {
        const minTurn = rotaryCfg.spinningTurnSpeed ?? 2.35;
        const freeTurn = baseTurnSpeed ?? 10.5;
        effectiveTurnSpeed = freeTurn + (minTurn - freeTurn) * Math.min(1, rotarySpin);
      }
      if (typeof effectiveTurnSpeed === 'number' && effectiveTurnSpeed > 0) {
        const diff = Math.atan2(Math.sin(targetAngle - player.angle), Math.cos(targetAngle - player.angle));
        const maxStep = effectiveTurnSpeed * dt;
        player.angle = Math.abs(diff) <= maxStep
          ? targetAngle
          : Math.atan2(Math.sin(player.angle + Math.sign(diff) * maxStep), Math.cos(player.angle + Math.sign(diff) * maxStep));
      } else {
        player.angle = targetAngle;
      }
    }
  }
}

function syncLocalPlayerRenderFields() {
  player.name = storageMgr.data.playerName || 'Tank';
  player.activeChassis = state.activeChassis;
  player.outerArmorTime = state.outerArmorTime;
  player.turretStates = weaponSys.turretStates;
  player.weaponHeat = weaponSys.heat || 0;
  player.isOverheated = Boolean(weaponSys.isOverheated);
  player.rotarySpin = weaponSys.rotarySpin || 0;
  player.rotaryPhase = weaponSys.rotaryPhase || 0;
  player.isSpectating = false;
}

function updateRevivesAndSquadWipe(dt) {
  if (!waveMgr || !waveMgr.allies || waveMgr.allies.length === 0) {
    player.activeReviveTargetName = '';
    player.activeReviveProgress = 0;
    player.isBeingRevived = false;
    if (player.isDowned && !player.isDying) {
      player.downedTimer = Math.max(0, player.downedTimer - dt);
      if (player.downedTimer <= 0) triggerSquadWipe();
    }
    return;
  }

  const allies = waveMgr.allies;
  const reviveRadius = CONFIG.ALLIES.reviveRadius || 105;
  const reviveRadiusSq = reviveRadius * reviveRadius;
  const reviveDuration = CONFIG.ALLIES.reviveDuration || 5.0;
  const decayRate = CONFIG.ALLIES.reviveDecayRate || 0.4;

  // Squad Wipe Check: if player is downed and all hired allies are downed/dead -> kill all immediately
  if (player.isDowned && !player.isDying) {
    const allAlliesDownOrDead = allies.every(a => !a || a.isDowned || a.dead || a.isDying || a.destroyed);
    if (allAlliesDownOrDead) {
      triggerSquadWipe();
      return;
    }
  }

  // Reviving the Player (requires >=1 standing ally inside reviveRadius)
  if (player.isDowned && !player.isDying) {
    let allyHelping = false;
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (!a || a.dead || a.destroyed || a.isDying || a.isDowned) continue;
      const dx = a.x - player.x;
      const dy = a.y - player.y;
      if (dx * dx + dy * dy <= reviveRadiusSq) {
        allyHelping = true;
        break;
      }
    }

    if (allyHelping) {
      player.isBeingRevived = true;
      player.reviveProgress = Math.min(reviveDuration, player.reviveProgress + dt);
      if (player.reviveProgress >= reviveDuration) {
        player.isDowned = false;
        player.downedTimer = 0;
        player.reviveProgress = 0;
        player.isBeingRevived = false;
        player.hp = Math.max(1, Math.round(player.maxHp * (CONFIG.ALLIES.reviveHpRatio || 0.5)));
        player.iFrameTimer = CONFIG.ALLIES.iFrameAfterRevive || 2.0;
        player.timeSinceLastDamage = 0;
        waveMgr.spawnShatterParticles(player.x, player.y, '#34d399', 16);
        AllyCommunicationSystem.onUnitRevived(player, allies, true);
        if (uiMgr) uiMgr.showToast('REVIVED BY SQUAD!');
      }
    } else {
      player.isBeingRevived = false;
      player.reviveProgress = Math.max(0, player.reviveProgress - dt * decayRate);
    }
    if (player.isDowned && !player.isBeingRevived) {
      player.downedTimer = Math.max(0, player.downedTimer - dt);
      if (player.downedTimer <= 0) {
        triggerSquadWipe();
        return;
      }
    }
  } else {
    player.isBeingRevived = false;
    player.reviveProgress = 0;
  }

  // Reviving Downed Allies (by standing player OR standing ally inside reviveRadius)
  player.activeReviveTargetName = '';
  player.activeReviveProgress = 0;
  const isPlayerStanding = !player.isDowned && !player.isDying;

  for (let i = 0; i < allies.length; i++) {
    const ally = allies[i];
    if (!ally || !ally.isDowned || ally.dead || ally.isDying || ally.destroyed) continue;

    let playerHelping = false;
    if (isPlayerStanding) {
      const pdx = player.x - ally.x;
      const pdy = player.y - ally.y;
      if (pdx * pdx + pdy * pdy <= reviveRadiusSq) {
        playerHelping = true;
      }
    }

    let allyHelping = false;
    for (let j = 0; j < allies.length; j++) {
      if (i === j) continue;
      const helper = allies[j];
      if (!helper || helper.dead || helper.destroyed || helper.isDying || helper.isDowned) continue;
      const hdx = helper.x - ally.x;
      const hdy = helper.y - ally.y;
      if (hdx * hdx + hdy * hdy <= reviveRadiusSq) {
        allyHelping = true;
        break;
      }
    }

    if (playerHelping || allyHelping) {
      ally.isBeingRevived = true;
      ally.reviveProgress = Math.min(reviveDuration, ally.reviveProgress + dt);
      if (playerHelping) {
        player.activeReviveTargetName = ally.name;
        player.activeReviveProgress = Math.min(1, ally.reviveProgress / reviveDuration);
      }
      if (ally.reviveProgress >= reviveDuration) {
        ally.revive(waveMgr, allies);
        if (playerHelping) {
          handleAchievementsUnlocked(storageMgr.recordAchievementRevive?.());
          if (uiMgr) {
            uiMgr.showToast(`REVIVED ${ally.name.toUpperCase()}!`);
          }
        }
      }
    } else {
      ally.isBeingRevived = false;
      ally.reviveProgress = Math.max(0, ally.reviveProgress - dt * decayRate);
    }

    if (ally.isDowned && !ally.isBeingRevived) {
      const bleedSpeed = ally.isBurningDowned ? 1.35 : 1.0;
      ally.downedTimer = Math.max(0, ally.downedTimer - dt * bleedSpeed);
      if (ally.downedTimer <= 0) ally.killPermanently(waveMgr);
    }
  }
}

function renderSoloReviveIndicators(ctx) {
  drawUnitDownedRing(ctx, player, 'YOU');
  if (waveMgr && waveMgr.allies) {
    for (let i = 0; i < waveMgr.allies.length; i++) {
      const a = waveMgr.allies[i];
      if (a && a.isDowned) drawUnitDownedRing(ctx, a, a.name.toUpperCase());
    }
  }
}

let wasDocumentHidden = false;
const mobilePerfGov = {
  elapsed: 0,
  frames: 0,
  cooldown: 0,
  goodWindows: 0
};

function updateAdaptiveMobileQuality(rawDt, targetHz) {
  const isMobile = Boolean(mobileControls && mobileControls.isMobile);
  const inActiveGameplay = Boolean(state.isPlaying && !state.isGameOver && !state.inMenu && !waveMgr.isPaused);
  // In Co-op on mobile, start at balanced tier 1 (skips expensive CPU-bound CSS blur bloom pass)
  const floorTier = (isMobile && (detectLowEndMobileDevice() || state.isCoopMode)) ? 1 : 0;
  const setAllTiers = (tier) => {
    const clamped = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    canvasMgr?.setMobileQualityTier?.(clamped);
    tankTracks?.setMobileQualityTier?.(clamped);
    exhaustSmoke?.setMobileQualityTier?.(clamped);
    muzzleFlashes?.setMobileQualityTier?.(clamped);
    waveMgr?.setMobileQualityTier?.(clamped);
  };
  if (!isMobile || !inActiveGameplay) {
    mobilePerfGov.elapsed = 0;
    mobilePerfGov.frames = 0;
    mobilePerfGov.goodWindows = 0;
    const resetTier = !isMobile ? 0 : floorTier;
    if (canvasMgr && canvasMgr.mobileQualityTier !== resetTier && (!isMobile || state.inMenu)) {
      setAllTiers(resetTier);
    }
    return;
  }
  if (canvasMgr && canvasMgr.mobileQualityTier < floorTier) {
    setAllTiers(floorTier);
  }
  if (rawDt >= 0.25) return;

  mobilePerfGov.elapsed += rawDt;
  mobilePerfGov.frames += 1;
  if (mobilePerfGov.cooldown > 0) {
    mobilePerfGov.cooldown = Math.max(0, mobilePerfGov.cooldown - rawDt);
  }

  if (mobilePerfGov.elapsed < 0.85) return;
  const avgFps = mobilePerfGov.frames / mobilePerfGov.elapsed;
  mobilePerfGov.elapsed = 0;
  mobilePerfGov.frames = 0;

  const refHz = Math.min(60, targetHz || 60);
  const lowThresh = Math.min(46, refHz * 0.80);
  const highThresh = Math.min(55, refHz * 0.92);

  if (avgFps < 28 && canvasMgr.mobileQualityTier < 2) {
    mobilePerfGov.goodWindows = 0;
    setAllTiers(2);
    mobilePerfGov.cooldown = 1.8;
  } else if (avgFps < lowThresh) {
    mobilePerfGov.goodWindows = 0;
    if (mobilePerfGov.cooldown <= 0 && canvasMgr.mobileQualityTier < 2) {
      setAllTiers(canvasMgr.mobileQualityTier + 1);
      mobilePerfGov.cooldown = 1.8;
    }
  } else if (avgFps >= highThresh && canvasMgr.mobileQualityTier > floorTier) {
    mobilePerfGov.goodWindows += 1;
    if (mobilePerfGov.goodWindows >= 3 && mobilePerfGov.cooldown <= 0) {
      setAllTiers(canvasMgr.mobileQualityTier - 1);
      mobilePerfGov.goodWindows = 0;
      mobilePerfGov.cooldown = 5.0;
    }
  } else {
    mobilePerfGov.goodWindows = 0;
  }
}

function isWithinMobileTrackBounds(x, y) {
  if (!mobileControls || !mobileControls.isMobile) return true;
  const zoom = camera.zoom || 0.85;
  const halfW = (canvasMgr.width * 0.5) / zoom + 260;
  const halfH = (canvasMgr.height * 0.5) / zoom + 260;
  return (
    x >= camera.x - halfW &&
    x <= camera.x + halfW &&
    y >= camera.y - halfH &&
    y <= camera.y + halfH
  );
}

function gameLoop(timestamp) {
  if (typeof document !== 'undefined' && document.hidden) {
    wasDocumentHidden = true;
    state.lastFrameTime = timestamp;
    state.lastCapTime = timestamp;
    requestAnimationFrame(gameLoop);
    return;
  }
  if (wasDocumentHidden) {
    wasDocumentHidden = false;
    state.lastFrameTime = timestamp;
    state.lastCapTime = timestamp;
    if (state.isCoopMode && state.isPlaying && !state.isGameOver) {
      coopClient.handleVisibilityResume();
    }
  }

  const targetHz = normalizeRefreshRate(storageMgr.data?.settings?.refreshRate || 240);

  if (targetHz < 240) {
    const frameInterval = 1000 / targetHz;
    const vsyncTolerance = Math.min(2.0, frameInterval * 0.14);
    const capElapsed = timestamp - state.lastCapTime;

    if (capElapsed < frameInterval - vsyncTolerance) {
      requestAnimationFrame(gameLoop);
      return;
    }

    if (capElapsed > frameInterval * 2.5) {
      state.lastCapTime = timestamp;
    } else {
      state.lastCapTime += frameInterval;
    }
  } else {
    state.lastCapTime = timestamp;
  }

  const rawDt = Math.max(0.0005, (timestamp - state.lastFrameTime) / 1000);
  const dt = Math.min(rawDt, 0.1);
  state.lastFrameTime = timestamp;
  if (rawDt < 0.25) {
    const instantFps = 1 / rawDt;
    state.fps = state.fps * 0.85 + instantFps * 0.15;
  }
  if (!state.inMenu || state.isPlaying) {
    updateAdaptiveMobileQuality(rawDt, targetHz);
  }

  if (state.isPlaying && !state.isGameOver && !state.inMenu) {
    if (!state.isExitingToMenu && !waveMgr.isPaused && !player.isDying) {
      state.playTimeSec = (state.playTimeSec || 0) + dt;
      const playTimeUnlocked = storageMgr.recordPlayTime?.(dt);
      if (playTimeUnlocked?.length) handleAchievementsUnlocked(playTimeUnlocked);
    }
    if (state.isCoopMode) {
      updateCoopFrame(dt);
    } else {
      const prevScore = waveMgr.score;
      updatePlayer(dt);

      if (waveMgr.allies && waveMgr.allies.length > 0) {
        let needsLevelSync = false;
        for (let i = 0; i < waveMgr.allies.length; i++) {
          const a = waveMgr.allies[i];
          const desiredLvl = Math.max(state.level, a?.adminMinLevel || 1);
          if (a && !a.dead && !a.destroyed && a.level !== desiredLvl) {
            needsLevelSync = true;
            break;
          }
        }
        if (needsLevelSync) {
          const unlocked = storageMgr.data.unlockedChassis || ['basic'];
          const crew = storageMgr.data.crewLevels || {};
          waveMgr.allies.forEach(a => a.syncLevelAndProgression(Math.max(state.level, a.adminMinLevel || 1), unlocked, crew, Boolean(state.allyGodMode || a.godMode), state.activeChassis, waveMgr.allies, waveMgr.waveNumber));
        }
      }

      waveMgr.update(dt, player, weaponSys, state.activeChassis, state.stats, {
        squadStance: state.squadStance,
        crewLevels: storageMgr.data.crewLevels,
        playerLevel: state.level,
        allyGodMode: state.allyGodMode,
        viewport: {
          width: canvasMgr.width,
          height: canvasMgr.height,
          zoom: camera.zoom,
          targetZoom: camera.targetZoom,
          cameraX: camera.x,
          cameraY: camera.y
        }
      });

      uiMgr?.refreshAllyEvolutionIfOpen?.();

      updateRevivesAndSquadWipe(dt);

      if (waveMgr.score > prevScore) {
        addXP(waveMgr.score - prevScore);
      }
      if (Math.floor(waveMgr.score || 0) > (storageMgr.data?.achievementStats?.maxPoints || 0)) {
        handleAchievementsUnlocked(storageMgr.recordAchievementScore?.(waveMgr.score));
      }
      if (state.activeChassis === 'basic' && state.level > (storageMgr.data?.achievementStats?.basicMaxLevel || 0)) {
        handleAchievementsUnlocked(storageMgr.recordAchievementBasicLevel?.(state.level, state.activeChassis));
      }
    }
    const useCamListener = Boolean(state.isCoopMode && player?.isSpectating);
    const listenerX = useCamListener ? camera?.x : (Number.isFinite(player?.x) ? player.x : camera?.x);
    const listenerY = useCamListener ? camera?.y : (Number.isFinite(player?.y) ? player.y : camera?.y);
    tankBurningAudioMgr.updateListenerPosition(listenerX, listenerY);
    explosionAudioMgr.updateListenerPosition(listenerX, listenerY);
  }

  syncBossMusicState();

  if (uiMgr) {
    uiMgr.updatePreviewSpin(dt, player.fillColor, player.strokeColor);
  }

  if (camera.exitZoomTimer > 0) {
    camera.exitZoomTimer = Math.max(0, camera.exitZoomTimer - dt);
    const zp = 1 - (camera.exitZoomTimer / (camera.exitZoomDuration || 0.56));
    const zEase = 1 - Math.pow(1 - zp, 3);
    camera.zoom = camera.exitZoomStart + (camera.exitZoomEnd - camera.exitZoomStart) * zEase;
    if (canvasMgr?.canvas && !canvasMgr.isMobile) {
      const blurPx = Math.pow(zp, 0.85) * 10;
      activeCanvasBlurPx = blurPx > 0.08 ? blurPx : 0;
    }
  } else if (camera.spawnZoomTimer <= 0) {
    activeCanvasBlurPx = 0;
  }

  const activeWaveForAtmo = state.isPlaying && !state.inMenu
    ? (state.isCoopMode ? (coopClient.latestWorld?.wave || 1) : (waveMgr?.waveNumber || 1))
    : 1;
  const targetAtmo = (state.isPlaying && !state.inMenu)
    ? getWaveAtmosphereProgress(activeWaveForAtmo)
    : 0;
  if (state.inMenu) {
    if (state.waveAtmosphere !== 0) {
      state.waveAtmosphere = 0;
      resetRainPuddles();
    }
  } else {
    const lerpAlpha = 1 - Math.exp(-Math.max(0.001, dt) * 1.4);
    state.waveAtmosphere += (targetAtmo - state.waveAtmosphere) * lerpAlpha;
    if (Math.abs(targetAtmo - state.waveAtmosphere) < 0.001) {
      state.waveAtmosphere = targetAtmo;
    }
  }
  syncArenaCanvasFilter();
  rainWeatherAudioMgr.update(dt, {
    atmosphere: state.waveAtmosphere,
    active: Boolean(state.isPlaying && !state.isGameOver && !state.inMenu && !state.isExitingToMenu),
    paused: Boolean(state.isCoopMode ? coopClient.latestWorld?.isPaused : waveMgr?.isPaused)
  });

  const shouldRenderArena =
    (state.isPlaying || state.isGameOver || camera.exitZoomTimer > 0) &&
    (!state.inMenu || camera.exitZoomTimer > 0);

  if (shouldRenderArena) {
    const mouseWorld = state.debugMode ? { x: input.mouse.worldX, y: input.mouse.worldY } : null;

    if (state.isCoopMode) {
      const coopSnap = coopClient.getInterpolatedWorld(performance.now());
      const coopSelfWeaponHud = coopClient.selfState?.weaponHud || null;

      if (coopSnap && !coopSnap.isPaused) {
        tankTracks.update(dt);
        exhaustSmoke.update(dt);
        muzzleFlashes.update(dt);
        const skipHeavyMobileEffects = Boolean(canvasMgr?.isMobile && canvasMgr.mobileQualityTier >= 2);
        const vfxUnit = _coopVfxScratch;
        if (Array.isArray(coopSnap.players)) {
          for (let i = 0; i < coopSnap.players.length; i++) {
            const cp = coopSnap.players[i];
            if (!cp) continue;
            const isLocalCoopPlayer = cp.id === state.coopSelfId;
            if (!isLocalCoopPlayer && !isWithinMobileTrackBounds(cp.x, cp.y)) continue;
            const cpChassis = CONFIG.CHASSIS[cp.ch];
            vfxUnit.x = cp.x;
            vfxUnit.y = cp.y;
            vfxUnit.vx = cp.vx || 0;
            vfxUnit.vy = cp.vy || 0;
            vfxUnit.radius = cp.r;
            vfxUnit.hullAngle = cp.ha;
            vfxUnit.angle = cp.a;
            vfxUnit.useHullTrackAngle = Boolean(cpChassis?.realTankPhysics);
            vfxUnit.isDying = Boolean(cp.dy);
            vfxUnit.dead = Boolean(cp.dead);
            vfxUnit.isSpectating = Boolean(cp.spec);
            vfxUnit.isSpawning = Boolean(cp.spw);
            vfxUnit.cloakAlpha = cp.ca !== undefined ? cp.ca : 1.0;
            vfxUnit.dashTimer = cp.dt || 0;
            if (!skipHeavyMobileEffects || isLocalCoopPlayer) {
              const cpTrackProfile = getTankTrackProfile(cpChassis);
              tankTracks.recordTank(
                `p_${cp.id}`,
                vfxUnit,
                cpTrackProfile ? { lifetime: 9.0, maxNodes: 220, isLocalPlayer: isLocalCoopPlayer, ...cpTrackProfile } : { lifetime: 9.0, maxNodes: 220, isLocalPlayer: isLocalCoopPlayer }
              );
            }
            if (!skipHeavyMobileEffects) {
              const cpExhaust = getTankExhaustProfile(cpChassis);
              if (cpExhaust) {
                exhaustSmoke.recordTank(`p_${cp.id}`, vfxUnit, cpExhaust, dt);
              }
            }
            muzzleFlashes.recordTank(`p_${cp.id}`, vfxUnit, cp.ch, cp.ts);
          }
        }
        if (Array.isArray(coopSnap.allies)) {
          for (let i = 0; i < coopSnap.allies.length; i++) {
            const ca = coopSnap.allies[i];
            if (!ca || !isWithinMobileTrackBounds(ca.x, ca.y)) continue;
            const caChassis = CONFIG.CHASSIS[ca.ch];
            vfxUnit.x = ca.x;
            vfxUnit.y = ca.y;
            vfxUnit.vx = ca.vx || 0;
            vfxUnit.vy = ca.vy || 0;
            vfxUnit.radius = ca.r;
            vfxUnit.hullAngle = ca.ha;
            vfxUnit.angle = ca.a;
            vfxUnit.useHullTrackAngle = Boolean(caChassis?.realTankPhysics);
            vfxUnit.isDying = Boolean(ca.dy);
            vfxUnit.dead = Boolean(ca.dead);
            vfxUnit.isSpectating = false;
            vfxUnit.isSpawning = false;
            vfxUnit.cloakAlpha = ca.ca !== undefined ? ca.ca : 1.0;
            vfxUnit.dashTimer = ca.dt || 0;
            if (!skipHeavyMobileEffects) {
              const caTrackProfile = getTankTrackProfile(caChassis);
              tankTracks.recordTank(
                `ally_${ca.id}`,
                vfxUnit,
                caTrackProfile ? { lifetime: 7.5, maxNodes: 140, ...caTrackProfile } : { lifetime: 7.5, maxNodes: 140 }
              );
              const caExhaust = getTankExhaustProfile(caChassis);
              if (caExhaust) {
                exhaustSmoke.recordTank(`ally_${ca.id}`, vfxUnit, caExhaust, dt);
              }
            }
            muzzleFlashes.recordTank(`ally_${ca.id}`, vfxUnit, ca.ch, ca.ts);
          }
        }
        if (!skipHeavyMobileEffects && Array.isArray(coopSnap.drones)) {
          for (let i = 0; i < coopSnap.drones.length; i++) {
            const cd = coopSnap.drones[i];
            if (!cd || !cd.mn || !isWithinMobileTrackBounds(cd.x, cd.y)) continue;
            vfxUnit.x = cd.x;
            vfxUnit.y = cd.y;
            vfxUnit.radius = cd.r;
            vfxUnit.useHullTrackAngle = false;
            vfxUnit.isDying = Boolean(cd.dy);
            vfxUnit.dead = false;
            vfxUnit.isSpectating = false;
            vfxUnit.isSpawning = false;
            vfxUnit.cloakAlpha = cd.ca !== undefined ? cd.ca : 1.0;
            vfxUnit.dashTimer = 0;
            tankTracks.recordTank(`minion_${cd.id}`, vfxUnit, { lifetime: 6.0, maxNodes: 85 });
          }
        }
        if (!skipHeavyMobileEffects && Array.isArray(coopSnap.enemies)) {
          for (let i = 0; i < coopSnap.enemies.length; i++) {
            const ce = coopSnap.enemies[i];
            if (!ce || ce.ibd || !isWithinMobileTrackBounds(ce.x, ce.y)) continue;
            const eCfg = CONFIG.ENEMIES[ce.k];
            if (!eCfg || eCfg.isDrone) continue;
            const isBoss = Boolean(ce.ib || eCfg.isBoss);
            const isInfantry = eCfg.enemyClass === 'Infantry';
            const trackOpts = isInfantry
              ? { kind: 'footsteps', lifetime: 5.5, maxNodes: 70 }
              : (isBoss ? { lifetime: 10.5, maxNodes: 220 } : { lifetime: 6.5, maxNodes: 95 });
            vfxUnit.x = ce.x;
            vfxUnit.y = ce.y;
            vfxUnit.radius = ce.r;
            vfxUnit.useHullTrackAngle = false;
            vfxUnit.isDying = Boolean(ce.dy);
            vfxUnit.dead = false;
            vfxUnit.isSpectating = false;
            vfxUnit.isSpawning = false;
            vfxUnit.cloakAlpha = ce.ca !== undefined ? ce.ca : 1.0;
            vfxUnit.dashTimer = ce.dt || 0;
            tankTracks.recordTank(`enemy_${ce.id}`, vfxUnit, trackOpts);
          }
        }
      }

      renderArenaScene(canvasMgr, camera, {
        waveAtmosphere: state.waveAtmosphere,
        paused: Boolean(coopClient.latestWorld?.isPaused),
        onThunderStrike: (strike) => {
          rainWeatherAudioMgr.playThunder(strike);
        },
        drawGroundDecals: (cm) => {
          tankTracks.draw(cm.ctx, cm.theme, cm._camBounds);
        },
        drawEntities: (cm) => {
          renderCoopEntities(cm, coopSnap, { skipGustav: true });
        },
        drawParticles: (cm) => {
          exhaustSmoke.draw(cm.ctx, cm._camBounds);
          renderCoopParticles(cm, coopClient.particles);
        },
        drawCanopies: (cm) => {
          renderCoopCanopies(cm, coopSnap);
        },
        drawBeforeElevated: (cm) => {
          muzzleFlashes.draw(cm.ctx, cm._camBounds);
        },
        hasElevatedEntities: (cm) => hasVisibleCoopGustav(cm, coopSnap),
        drawElevatedEntities: (cm) => {
          renderCoopElevatedEntities(cm, coopSnap);
        },
        drawOverlays: (cm) => {
          renderCoopOverlays(cm, coopSnap, coopClient.particles, state.coopSelfId, {
            debugMode: state.debugMode,
            selfWeaponHud: coopSelfWeaponHud,
            mouseWorld,
            skipParticles: true,
            skipCanopies: true
          });
          if (state.isPlaying && !state.isGameOver && !coopClient.selfState?.isSpectating) {
            drawMobileAimReticle(cm.ctx, player, mobileControls, state);
          }
        },
        drawScreenSpace: (cm, cam) => {
          if (state.isPlaying && !state.isGameOver && coopSnap) {
            drawOffscreenTeammatePointers(cm, cam, coopSnap, state.coopSelfId);
            drawOffscreenLastEnemyPointers(cm, cam, getLastEnemyViews(coopSnap));
            drawOffscreenBossPointers(cm, cam, getActiveBossViews(coopSnap));
          }
        }
      });

      if (state.isPlaying && !state.isGameOver && coopSnap && coopClient.selfState) {
        const self = coopClient.selfState;
        const coopWaveAdapter = {
          waveNumber: coopSnap.wave || 1,
          isPreWaveBriefing: Boolean(coopSnap.isPreWaveBriefing),
          isBreak: Boolean(coopSnap.isBreak),
          breakTimer: coopSnap.breakTimer || 0,
          graceTimer: coopSnap.graceTimer || 0,
          score: coopSnap.score || 0,
          getRemainingEnemyCount: () => coopSnap.remainingEnemies || 0,
          allies: coopSnap.allies || [],
          humanTeammates: (coopSnap.players || []).filter(p => p.id !== state.coopSelfId),
          getActiveBosses: () => getActiveBossViews(coopSnap)
        };
        const coopWeaponAdapter = self.weaponHud || weaponSys;
        hudUpdater.update(state, player, coopWaveAdapter, coopWeaponAdapter, storageMgr, uiMgr, {
          dt,
          input,
          isMobile: Boolean(mobileControls && mobileControls.isMobile),
          pingMs: coopClient.pingMs
        });
        if (mobileControls?.isMobile && coopWeaponAdapter) {
          const isSmasherDash = Boolean(coopWeaponAdapter.hasDashAbility) || state.activeChassis === 'smasher';
          const cd = isSmasherDash ? (coopWeaponAdapter.cooldownTimer || 0) : (coopWeaponAdapter.universalDashCooldownTimer || 0);
          const cdMax = isSmasherDash ? (coopWeaponAdapter.cooldownDurationSec || 4) : (coopWeaponAdapter.universalDashCooldownDurationSec || CONFIG.WEAPONS.universalDashCooldownSec || 5.5);
          const charges = isSmasherDash ? null : (coopWeaponAdapter.universalDashCharges ?? (CONFIG.WEAPONS.universalDashMaxCharges || 2));
          const maxCharges = isSmasherDash ? null : (coopWeaponAdapter.universalDashMaxCharges || CONFIG.WEAPONS.universalDashMaxCharges || 2);
          mobileControls.syncDashState(cd, cdMax, (player.dashTimer || 0) > 0, charges, maxCharges);
        }
      }
    } else {
      syncLocalPlayerRenderFields();

      if (!waveMgr.isPaused) {
        tankTracks.update(dt);
        exhaustSmoke.update(dt);
        muzzleFlashes.update(dt);
        const skipHeavyMobileEffects = Boolean(canvasMgr?.isMobile && canvasMgr.mobileQualityTier >= 2);
        if (state.isPlaying && !state.isGameOver) {
          const playerChassisCfg = CONFIG.CHASSIS[state.activeChassis];
          const playerTrackProfile = getTankTrackProfile(playerChassisCfg);
          tankTracks.recordTank(
            'local_player',
            player,
            playerTrackProfile ? { lifetime: 9.0, maxNodes: 220, isLocalPlayer: true, ...playerTrackProfile } : { lifetime: 9.0, maxNodes: 220, isLocalPlayer: true }
          );
          if (!skipHeavyMobileEffects) {
            const playerExhaust = getTankExhaustProfile(playerChassisCfg);
            if (playerExhaust) {
              exhaustSmoke.recordTank('local_player', player, playerExhaust, dt);
            }
          }
          muzzleFlashes.recordTank('local_player', player, state.activeChassis, player.turretStates);
        }
        // Player Spawner Tank minions
        if (!skipHeavyMobileEffects && Array.isArray(weaponSys?.drones)) {
          for (let i = 0; i < weaponSys.drones.length; i++) {
            const d = weaponSys.drones[i];
            if (!d || d.destroyed || !d.isMinion) continue;
            if (!isWithinMobileTrackBounds(d.x, d.y)) continue;
            tankTracks.recordTank(tankTracks.getObjectKey(d, 'pminion_'), d, { lifetime: 6.0, maxNodes: 85 });
          }
        }
        // Allied tanks & their Spawner Tank minions
        if (!skipHeavyMobileEffects && Array.isArray(waveMgr?.allies)) {
          for (let i = 0; i < waveMgr.allies.length; i++) {
            const a = waveMgr.allies[i];
            if (!a) continue;
            if (isWithinMobileTrackBounds(a.x, a.y)) {
              const allyChassisCfg = CONFIG.CHASSIS[a.activeChassis];
              const allyTrackProfile = getTankTrackProfile(allyChassisCfg);
              tankTracks.recordTank(
                `ally_${a.unitId ?? i}`,
                a,
                allyTrackProfile ? { lifetime: 7.5, maxNodes: 140, ...allyTrackProfile } : { lifetime: 7.5, maxNodes: 140 }
              );
              const allyExhaust = getTankExhaustProfile(allyChassisCfg);
              if (allyExhaust) {
                exhaustSmoke.recordTank(`ally_${a.unitId ?? i}`, a, allyExhaust, dt);
              }
            }
            const aDrones = a.weaponSys?.drones;
            if (Array.isArray(aDrones)) {
              for (let j = 0; j < aDrones.length; j++) {
                const d = aDrones[j];
                if (!d || d.destroyed || !d.isMinion) continue;
                if (!isWithinMobileTrackBounds(d.x, d.y)) continue;
                tankTracks.recordTank(tankTracks.getObjectKey(d, 'aminion_'), d, { lifetime: 6.0, maxNodes: 85 });
              }
            }
          }
        }
        if (Array.isArray(waveMgr?.allies)) {
          for (let i = 0; i < waveMgr.allies.length; i++) {
            const a = waveMgr.allies[i];
            if (!a) continue;
            muzzleFlashes.recordTank(`ally_${a.unitId ?? i}`, a, a.activeChassis, a.weaponSys?.turretStates);
          }
        }
        // Enemy tanks, bosses, and infantry footsteps (excluding flying drones & boss drones)
        if (!skipHeavyMobileEffects && Array.isArray(waveMgr?.enemies)) {
          for (let i = 0; i < waveMgr.enemies.length; i++) {
            const e = waveMgr.enemies[i];
            if (!e || e.destroyed) continue;
            if (e.isBossDrone || e.config?.isDrone) continue;
            if (!isWithinMobileTrackBounds(e.x, e.y)) continue;
            const isBoss = Boolean(e.isBoss);
            const isInfantry = e.config?.enemyClass === 'Infantry';
            const trackOpts = isInfantry
              ? { kind: 'footsteps', lifetime: 5.5, maxNodes: 70 }
              : (isBoss ? { lifetime: 10.5, maxNodes: 220 } : { lifetime: 6.5, maxNodes: 95 });
            tankTracks.recordTank(`enemy_${e.unitId ?? i}`, e, trackOpts);
          }
        }
      }

      renderArenaScene(canvasMgr, camera, {
        waveAtmosphere: state.waveAtmosphere,
        paused: Boolean(waveMgr?.isPaused),
        onThunderStrike: (strike) => {
          rainWeatherAudioMgr.playThunder(strike);
        },
        drawGroundDecals: (cm) => {
          tankTracks.draw(cm.ctx, cm.theme, cm._camBounds);
        },
        drawEntities: (cm) => {
          const playerIsGustav = state.activeChassis === 'gustav';
          waveMgr.draw(cm, { skipOverlays: true, skipParticles: true, skipGustav: true });
          weaponSys.draw(cm.ctx, cm._camBounds, 'under');
          if (!playerIsGustav) {
            if (!state.isGameOver || player.isDying) {
              drawTankChassis(cm, player, { showOverlays: false });
            }
            weaponSys.draw(cm.ctx, cm._camBounds, 'over');
          }
        },
        drawParticles: (cm) => {
          exhaustSmoke.draw(cm.ctx, cm._camBounds);
          waveMgr.drawParticles(cm);
        },
        drawCanopies: (cm) => {
          waveMgr.drawTreeCanopies(cm);
        },
        drawBeforeElevated: (cm) => {
          muzzleFlashes.draw(cm.ctx, cm._camBounds);
        },
        hasElevatedEntities: (cm) => {
          const playerIsGustav = state.activeChassis === 'gustav' && (!state.isGameOver || player.isDying);
          return playerIsGustav || waveMgr.hasVisibleGustavAllies(cm);
        },
        drawElevatedEntities: (cm) => {
          waveMgr.drawGustavAllies(cm, { showOverlays: false });
          if (state.activeChassis === 'gustav' && (!state.isGameOver || player.isDying)) {
            drawTankChassis(cm, player, { showOverlays: false });
            weaponSys.draw(cm.ctx, cm._camBounds, 'over');
          }
        },
        drawOverlays: (cm) => {
          waveMgr.drawOverlays(cm, { skipParticles: true, skipCanopies: true });
          if (!state.isGameOver || player.isDying) {
            drawTankOverlays(cm, player, {
              isHuman: true,
              isSelf: true,
              debugMode: state.debugMode,
              dashHud: weaponSys,
              mouseWorld
            });
          }
          if (state.debugMode && waveMgr?.enemies) {
            for (let i = 0; i < waveMgr.enemies.length; i++) {
              const e = waveMgr.enemies[i];
              if (!e || e.dead || !e.isBoss) continue;
              if ((e.sides || 0) >= 3) {
                cm.drawDebugPolygon(e.x, e.y, e.radius, e.sides, (e.angle || 0) + (e.config?.bodyAngleOffset || 0), '#ff0055');
              } else {
                cm.drawDebugCircle(e.x, e.y, e.radius, '#ff0055');
              }
            }
          }
          renderSoloReviveIndicators(cm.ctx);
          if (state.isPlaying && !state.isGameOver) {
            drawMobileAimReticle(cm.ctx, player, mobileControls, state);
          }
        },
        drawScreenSpace: (cm, cam) => {
          if (state.isPlaying && !state.isGameOver) {
            drawOffscreenTeammatePointers(cm, cam, { allies: waveMgr.allies }, null);
            drawOffscreenLastEnemyPointers(cm, cam, waveMgr.getLastEnemyPointers());
            drawOffscreenBossPointers(cm, cam, waveMgr.getActiveBosses());
          }
        }
      });

      if (state.isPlaying && !state.isGameOver) {
        hudUpdater.update(state, player, waveMgr, weaponSys, storageMgr, uiMgr, {
          dt,
          input,
          isMobile: Boolean(mobileControls && mobileControls.isMobile)
        });
        if (mobileControls?.isMobile && weaponSys) {
          const isSmasherDash = Boolean(weaponSys.hasDashAbility) || state.activeChassis === 'smasher';
          const cd = isSmasherDash ? (weaponSys.cooldownTimer || 0) : (weaponSys.universalDashCooldownTimer || 0);
          const cdMax = isSmasherDash ? (weaponSys.cooldownDurationSec || 4) : (weaponSys.universalDashCooldownDurationSec || CONFIG.WEAPONS.universalDashCooldownSec || 5.5);
          const charges = isSmasherDash ? null : (weaponSys.universalDashCharges ?? (CONFIG.WEAPONS.universalDashMaxCharges || 2));
          const maxCharges = isSmasherDash ? null : (weaponSys.universalDashMaxCharges || CONFIG.WEAPONS.universalDashMaxCharges || 2);
          mobileControls.syncDashState(cd, cdMax, (player.dashTimer || 0) > 0, charges, maxCharges);
        }
      }
    }
  }

  requestAnimationFrame(gameLoop);
}

// Start Engine
initGame();
