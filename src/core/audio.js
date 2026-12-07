export const ARES_BOSS_MUSIC_URL =
  '/assets/aistudio/NieR_Automata_-_Grandma__Destruction__EPIC_VERSION_371af82b.mp3';

export const DREADNOUGHT_BOSS_MUSIC_URL =
  '/assets/aistudio/Twilight_of_the_Gods_-_Fire_Emblem_Echoes_Shadows_of_Valentia_e4eb0ff6.mp3';

export const BOSS_MUSIC_TRACKS = {
  ares: ARES_BOSS_MUSIC_URL,
  dreadnought: DREADNOUGHT_BOSS_MUSIC_URL
};

export function getBossMusicTrackForConfig(cfgOrKey) {
  if (!cfgOrKey) return null;
  if (typeof cfgOrKey === 'string') {
    const normalized = cfgOrKey.trim();
    if (normalized === 'dreadnought' || normalized === 'Ares') return 'ares';
    if (normalized === 'ares' || normalized === 'Dreadnought') return 'dreadnought';
    return null;
  }
  const key = cfgOrKey.key || cfgOrKey.archetypeKey || cfgOrKey.k;
  const name = cfgOrKey.name;
  const fullName = cfgOrKey.fullName;
  if (key === 'dreadnought' || name === 'Ares' || fullName === 'Ares') return 'ares';
  if (key === 'ares' || name === 'Dreadnought' || fullName === 'Dreadnought') return 'dreadnought';
  return null;
}

export function getBossMusicTrackForEntity(boss) {
  if (!boss) return null;
  const directKey = boss.archetypeKey || boss.k;
  if (directKey === 'dreadnought') return 'ares';
  if (directKey === 'ares') return 'dreadnought';
  if (boss.config) {
    const cfgTrack = getBossMusicTrackForConfig(boss.config);
    if (cfgTrack) return cfgTrack;
  }
  if (boss.name === 'Ares' || boss.fullName === 'Ares') return 'ares';
  if (boss.name === 'Dreadnought' || boss.fullName === 'Dreadnought') return 'dreadnought';
  return null;
}

export function isAresBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'ares';
}

export function isAresBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'ares';
}

export function isDreadnoughtBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'dreadnought';
}

export function isDreadnoughtBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'dreadnought';
}

export class BossMusicManager {
  constructor() {
    this.audio = null;
    this.audioByTrack = new Map();
    this.musicVolume = 0.75;
    this.activeTrackKey = null;
    this.shouldPlay = false;

    this.fadeFactor = 0;
    this.targetFade = 0;
    this.fadeDuration = 1.0;
    this._rafId = null;
    this._lastTickTime = 0;

    this._pendingUnlock = false;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  ensureAudio(trackKey = this.activeTrackKey || 'ares') {
    const safeKey = BOSS_MUSIC_TRACKS[trackKey] ? trackKey : 'ares';
    const existing = this.audioByTrack.get(safeKey);
    if (existing) {
      return existing;
    }
    if (typeof Audio === 'undefined') return null;

    const audio = new Audio(BOSS_MUSIC_TRACKS[safeKey]);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    this.audioByTrack.set(safeKey, audio);
    if (!this.audio) {
      this.audio = audio;
    }
    return audio;
  }

  setMusicVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.musicVolume = Math.max(0, Math.min(1, num));
    this.applyAudioVolume();
    if (this.shouldPlay && this.musicVolume > 0 && this.audio && this.audio.paused) {
      this._attemptPlay();
    }
  }

  applyAudioVolume() {
    if (!this.audio) return;
    const effective = Math.max(0, Math.min(1, this.musicVolume * this.fadeFactor));
    this.audio.volume = effective;
  }

  _pauseOtherTracks(exceptTrackKey) {
    for (const [key, trackAudio] of this.audioByTrack.entries()) {
      if (key === exceptTrackKey || !trackAudio) continue;
      trackAudio.volume = 0;
      if (!trackAudio.paused) {
        trackAudio.pause();
      }
      try {
        trackAudio.currentTime = 0;
      } catch (_) {}
    }
  }

  startBossMusic(trackKey = 'ares', { restart = false } = {}) {
    const safeKey = BOSS_MUSIC_TRACKS[trackKey] ? trackKey : 'ares';
    const audio = this.ensureAudio(safeKey);
    if (!audio) return;

    const prevTrack = this.activeTrackKey;
    const wasPlayingSameTrack = this.shouldPlay && prevTrack === safeKey;

    if (prevTrack !== safeKey) {
      this._pauseOtherTracks(safeKey);
    }

    this.audio = audio;
    this.activeTrackKey = safeKey;
    this.shouldPlay = true;

    if (restart || prevTrack !== safeKey || (!wasPlayingSameTrack && audio.paused)) {
      try {
        audio.currentTime = 0;
      } catch (_) {}
      this.fadeFactor = 0;
    }

    this.targetFade = 1;
    this.fadeDuration = 1.2;
    this.applyAudioVolume();
    this._startFadeLoop();

    if (audio.paused) {
      this._attemptPlay();
    }
  }

  startAresBossMusic(opts = {}) {
    this.startBossMusic('ares', opts);
  }

  startDreadnoughtBossMusic(opts = {}) {
    this.startBossMusic('dreadnought', opts);
  }

  stopBossMusic({ immediate = false } = {}) {
    this.shouldPlay = false;
    this.activeTrackKey = null;
    this._removeUnlockListeners();

    if (!this.audio) {
      this.fadeFactor = 0;
      this.targetFade = 0;
      this._stopFadeLoop();
      this._pauseOtherTracks(null);
      return;
    }

    if (immediate || this.audio.paused || this.fadeFactor <= 0.005) {
      this.fadeFactor = 0;
      this.targetFade = 0;
      this._stopFadeLoop();
      this.applyAudioVolume();
      this._pauseOtherTracks(null);
      return;
    }

    this.targetFade = 0;
    this.fadeDuration = 1.1;
    this._startFadeLoop();
  }

  isTrackActive(trackKey) {
    return Boolean(this.shouldPlay && this.activeTrackKey === trackKey);
  }

  isAresMusicActive() {
    return this.isTrackActive('ares');
  }

  isDreadnoughtMusicActive() {
    return this.isTrackActive('dreadnought');
  }

  _attemptPlay() {
    if (!this.audio || !this.shouldPlay) return;
    try {
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          this._removeUnlockListeners();
        }).catch(() => {
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      this._attachUnlockListeners();
    }
  }

  _attachUnlockListeners() {
    if (this._pendingUnlock || typeof window === 'undefined') return;
    this._pendingUnlock = true;
    window.addEventListener('pointerdown', this._boundUnlockHandler, { passive: true });
    window.addEventListener('keydown', this._boundUnlockHandler, { passive: true });
    window.addEventListener('touchstart', this._boundUnlockHandler, { passive: true });
  }

  _removeUnlockListeners() {
    if (!this._pendingUnlock || typeof window === 'undefined') return;
    this._pendingUnlock = false;
    window.removeEventListener('pointerdown', this._boundUnlockHandler);
    window.removeEventListener('keydown', this._boundUnlockHandler);
    window.removeEventListener('touchstart', this._boundUnlockHandler);
  }

  _handleUserGestureUnlock() {
    if (!this.shouldPlay || !this.audio) {
      this._removeUnlockListeners();
      return;
    }
    if (this.audio.paused) {
      this._attemptPlay();
    } else {
      this._removeUnlockListeners();
    }
  }

  _startFadeLoop() {
    if (this._rafId || typeof requestAnimationFrame === 'undefined') return;
    this._lastTickTime = performance.now();
    const tick = (now) => {
      this._rafId = null;
      const dt = Math.min(0.1, Math.max(0.001, (now - this._lastTickTime) / 1000));
      this._lastTickTime = now;

      const step = dt / Math.max(0.1, this.fadeDuration);
      if (this.fadeFactor < this.targetFade) {
        this.fadeFactor = Math.min(this.targetFade, this.fadeFactor + step);
      } else if (this.fadeFactor > this.targetFade) {
        this.fadeFactor = Math.max(this.targetFade, this.fadeFactor - step);
      }

      this.applyAudioVolume();

      if (this.targetFade === 0 && !this.shouldPlay && this.fadeFactor <= 0.001) {
        this.fadeFactor = 0;
        this.applyAudioVolume();
        this._pauseOtherTracks(null);
        return;
      }

      if (Math.abs(this.fadeFactor - this.targetFade) > 0.001) {
        this._rafId = requestAnimationFrame(tick);
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopFadeLoop() {
    if (this._rafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}
