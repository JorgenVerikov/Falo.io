export const ARES_BOSS_MUSIC_URL =
  '/assets/aistudio/NieR_Automata_-_Grandma__Destruction__EPIC_VERSION_371af82b.mp3';

export const DREADNOUGHT_BOSS_MUSIC_URL =
  '/assets/aistudio/Twilight_of_the_Gods_-_Fire_Emblem_Echoes_Shadows_of_Valentia_e4eb0ff6.mp3';

export const BOSS_MUSIC_TRACKS = {
  ares: ARES_BOSS_MUSIC_URL,
  dreadnought: DREADNOUGHT_BOSS_MUSIC_URL
};

export const ARES_SPEECH_AUDIO_URL = '/assets/aistudio/Ares_s_Speech_1cbbaab1.mp3';

export const ARES_ENTRANCE_LEAD_IN_MS = 1400;
export const ARES_ENTRANCE_SPEECH_END_SEC = 24.15;
export const ARES_ENTRANCE_TOTAL_DURATION_SEC = (ARES_ENTRANCE_LEAD_IN_MS / 1000) + ARES_ENTRANCE_SPEECH_END_SEC;

export const ARES_SPEECH_CUES = [
  { start: 0.50, end: 2.15, text: 'So.' },
  { start: 2.28, end: 4.15, text: "You're still here." },
  { start: 5.02, end: 7.65, text: 'I gave the order to evacuate.' },
  { start: 7.72, end: 9.55, text: 'You chose to stay.' },
  { start: 10.48, end: 12.10, text: '...Unfortunate.' },
  { start: 13.12, end: 15.05, text: "I won't ask again." },
  { start: 15.20, end: 17.08, text: "I won't negotiate." },
  { start: 17.34, end: 21.18, text: "And I won't waste another man's life trying to convince you." },
  { start: 21.38, end: 24.20, text: 'This ends now.' }
];

export function getBossMusicTrackForConfig(cfgOrKey) {
  if (!cfgOrKey) return null;
  if (typeof cfgOrKey === 'string') {
    const normalized = cfgOrKey.trim().toLowerCase();
    if (normalized === 'ares') return 'ares';
    if (normalized === 'dreadnought') return 'dreadnought';
    return null;
  }
  const key = (cfgOrKey.key || cfgOrKey.archetypeKey || cfgOrKey.k || '').toLowerCase();
  const name = (cfgOrKey.name || '').toLowerCase();
  const fullName = (cfgOrKey.fullName || '').toLowerCase();
  if (key === 'ares' || name === 'ares' || fullName === 'ares') return 'ares';
  if (key === 'dreadnought' || name === 'dreadnought' || fullName === 'dreadnought') return 'dreadnought';
  return null;
}

export function getBossMusicTrackForEntity(boss) {
  if (!boss) return null;
  const directKey = (boss.archetypeKey || boss.k || '').toLowerCase();
  if (directKey === 'ares') return 'ares';
  if (directKey === 'dreadnought') return 'dreadnought';
  if (boss.config) {
    const cfgTrack = getBossMusicTrackForConfig(boss.config);
    if (cfgTrack) return cfgTrack;
  }
  const name = (boss.name || '').toLowerCase();
  const fullName = (boss.fullName || '').toLowerCase();
  if (name === 'ares' || fullName === 'ares') return 'ares';
  if (name === 'dreadnought' || fullName === 'dreadnought') return 'dreadnought';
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
    this.speechDuckFactor = 1.0;
    this.targetSpeechDuck = 1.0;
    this._rafId = null;
    this._lastTickTime = 0;

    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._primingPromise = null;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  unlock() {
    if (this._audioUnlocked) return;
    const audio = this.ensureAudio(this.activeTrackKey || 'ares');
    if (!audio || this._primingPromise) return;
    if (this.shouldPlay && !audio.paused) {
      this._audioUnlocked = true;
      return;
    }
    try {
      const wasMuted = audio.muted;
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromise = p.then(() => {
          this._primingPromise = null;
          this._audioUnlocked = true;
          if (!this.shouldPlay) {
            if (!audio.paused) audio.pause();
            try { audio.currentTime = 0; } catch (_) {}
          }
          audio.muted = wasMuted;
        }).catch(() => {
          this._primingPromise = null;
          audio.muted = wasMuted;
        });
      } else {
        this._audioUnlocked = true;
        if (!this.shouldPlay && !audio.paused) {
          audio.pause();
          try { audio.currentTime = 0; } catch (_) {}
        }
        audio.muted = wasMuted;
      }
    } catch (_) {
      this._primingPromise = null;
    }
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

  setSpeechDucking(active) {
    this.targetSpeechDuck = active ? 0.28 : 1.0;
    this._startFadeLoop();
  }

  applyAudioVolume() {
    if (!this.audio) return;
    const effective = Math.max(0, Math.min(1, this.musicVolume * this.fadeFactor * this.speechDuckFactor));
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
      this.audio.muted = false;
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          this._audioUnlocked = true;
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

      const duckStep = dt / 0.55;
      if (this.speechDuckFactor < this.targetSpeechDuck) {
        this.speechDuckFactor = Math.min(this.targetSpeechDuck, this.speechDuckFactor + duckStep);
      } else if (this.speechDuckFactor > this.targetSpeechDuck) {
        this.speechDuckFactor = Math.max(this.targetSpeechDuck, this.speechDuckFactor - duckStep);
      }

      this.applyAudioVolume();

      if (this.targetFade === 0 && !this.shouldPlay && this.fadeFactor <= 0.001) {
        this.fadeFactor = 0;
        this.applyAudioVolume();
        this._pauseOtherTracks(null);
        return;
      }

      if (
        Math.abs(this.fadeFactor - this.targetFade) > 0.001 ||
        Math.abs(this.speechDuckFactor - this.targetSpeechDuck) > 0.001
      ) {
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

export class AresSpeechManager {
  constructor() {
    this.audio = null;
    this.isPlaying = false;
    this._startDelayTimer = null;
    this._rafId = null;
    this._lastCueText = '';
    this._lastVignetteMode = 'none';
    this._lastDuckState = false;
    this._entranceCompleteFired = false;
    this._callbacks = null;
    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._primingPromise = null;
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  ensureAudio() {
    if (this.audio) return this.audio;
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(ARES_SPEECH_AUDIO_URL);
    audio.preload = 'auto';
    audio.volume = 0.95;
    audio.addEventListener('ended', () => {
      if (!this.isPlaying) return;
      this._fireEntranceComplete();
      this.stop();
    });
    audio.addEventListener('error', () => {
      if (this.isPlaying) {
        this._autoplayBlocked = true;
      }
    });
    this.audio = audio;
    return audio;
  }

  unlock() {
    if (this._audioUnlocked) return;
    const audio = this.ensureAudio();
    if (!audio || this._primingPromise) return;
    if (this.isPlaying && !audio.paused) {
      this._audioUnlocked = true;
      return;
    }
    try {
      const wasMuted = audio.muted;
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromise = p.then(() => {
          this._primingPromise = null;
          this._audioUnlocked = true;
          if (!this.isPlaying || this._startDelayTimer) {
            if (!audio.paused) audio.pause();
            try { audio.currentTime = 0; } catch (_) {}
          }
          audio.muted = wasMuted;
        }).catch(() => {
          this._primingPromise = null;
          audio.muted = wasMuted;
        });
      } else {
        this._audioUnlocked = true;
        if (!this.isPlaying || this._startDelayTimer) {
          if (!audio.paused) audio.pause();
          try { audio.currentTime = 0; } catch (_) {}
        }
        audio.muted = wasMuted;
      }
    } catch (_) {
      this._primingPromise = null;
    }
  }

  _fireEntranceComplete() {
    if (this._entranceCompleteFired) return;
    this._entranceCompleteFired = true;
    this._setSubtitle('');
    this._setVignette('none');
    this._setDuck(false);
    this._callbacks?.onEntranceComplete?.();
  }

  completeEntranceNow() {
    if (!this.isPlaying) return;
    if (!this._entranceCompleteFired) {
      this._fireEntranceComplete();
    }
    if (!this.audio || this.audio.paused || this.audio.ended || this._autoplayBlocked) {
      this.stop();
    }
  }

  startEntranceSpeech(callbacks = {}) {
    this.stop({ silent: true });
    this._callbacks = callbacks;
    this.isPlaying = true;
    this._entranceCompleteFired = false;
    this._lastCueText = '';
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;

    this._setVignette('strong');
    this._setDuck(true);

    const audio = this.ensureAudio();
    if (!audio) {
      this._startDelayTimer = setTimeout(() => {
        this._startDelayTimer = null;
        if (!this.isPlaying) return;
        this._speechStartedAtMs = performance.now();
        this._autoplayBlocked = true;
        this._startSyncLoop();
      }, ARES_ENTRANCE_LEAD_IN_MS);
      return;
    }

    try {
      audio.muted = false;
      audio.currentTime = 0;
    } catch (_) {}
    if (!this._audioUnlocked) {
      this.unlock();
    }

    this._startDelayTimer = setTimeout(() => {
      this._startDelayTimer = null;
      if (!this.isPlaying) return;
      this._speechStartedAtMs = performance.now();
      this._attemptPlay();
      this._startSyncLoop();
    }, ARES_ENTRANCE_LEAD_IN_MS);
  }

  stop({ silent = false } = {}) {
    const prevCallbacks = this._callbacks;
    this.isPlaying = false;
    this._entranceCompleteFired = false;
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;
    if (this._startDelayTimer) {
      clearTimeout(this._startDelayTimer);
      this._startDelayTimer = null;
    }
    if (this._rafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._removeUnlockListeners();

    if (this.audio) {
      if (!this.audio.paused) {
        this.audio.pause();
      }
      this.audio.muted = false;
      try {
        this.audio.currentTime = 0;
      } catch (_) {}
    }

    this._setSubtitle('');
    this._setVignette('none');
    this._setDuck(false);
    this._callbacks = null;
    if (!silent) {
      prevCallbacks?.onComplete?.();
    }
  }

  _setSubtitle(text) {
    const safeText = text || '';
    if (safeText === this._lastCueText) return;
    this._lastCueText = safeText;
    this._callbacks?.onSubtitleChange?.(safeText);
  }

  _setVignette(mode) {
    const safeMode = mode || 'none';
    if (safeMode === this._lastVignetteMode) return;
    this._lastVignetteMode = safeMode;
    this._callbacks?.onVignetteChange?.(safeMode);
  }

  _setDuck(active) {
    const safeActive = Boolean(active);
    if (safeActive === this._lastDuckState) return;
    this._lastDuckState = safeActive;
    this._callbacks?.onDuckChange?.(safeActive);
  }

  _getCurrentSpeechTimeSec() {
    const fallbackElapsed = this._speechStartedAtMs > 0
      ? Math.max(0, (performance.now() - this._speechStartedAtMs) / 1000)
      : 0;
    const audio = this.audio;
    if (audio && !audio.error && !audio.paused && !audio.ended) {
      const audioTime = audio.currentTime || 0;
      if (audioTime > 0 || fallbackElapsed < 0.75) {
        this._lastKnownTimeSec = audioTime;
        return audioTime;
      }
    }
    if (this._autoplayBlocked || !audio || audio.error || fallbackElapsed >= 0.75) {
      this._lastKnownTimeSec = Math.max(this._lastKnownTimeSec, fallbackElapsed);
      return this._lastKnownTimeSec;
    }
    return this._lastKnownTimeSec;
  }

  _startSyncLoop() {
    if (this._rafId || typeof requestAnimationFrame === 'undefined') return;
    const tick = () => {
      this._rafId = null;
      if (!this.isPlaying) return;

      const t = this._getCurrentSpeechTimeSec();
      let activeText = '';
      for (let i = 0; i < ARES_SPEECH_CUES.length; i++) {
        const cue = ARES_SPEECH_CUES[i];
        if (t >= cue.start && t <= cue.end) {
          activeText = cue.text;
          break;
        }
      }
      this._setSubtitle(activeText);

      if (t < ARES_ENTRANCE_SPEECH_END_SEC) {
        this._setVignette('strong');
        this._setDuck(true);
      } else {
        if (!this._entranceCompleteFired) {
          this._fireEntranceComplete();
        } else {
          this._setVignette('none');
          this._setDuck(false);
        }
        if (!this.audio || this.audio.paused || this.audio.ended || this._autoplayBlocked) {
          this.stop();
          return;
        }
      }

      if (this.isPlaying) {
        this._rafId = requestAnimationFrame(tick);
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _attemptPlay({ syncFromElapsed = false } = {}) {
    if (!this.audio || !this.isPlaying) return;
    try {
      this.audio.muted = false;
      if (syncFromElapsed && this._lastKnownTimeSec > 0.15) {
        const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : ARES_ENTRANCE_SPEECH_END_SEC;
        if (this._lastKnownTimeSec < Math.max(0.5, dur - 0.35)) {
          try {
            this.audio.currentTime = this._lastKnownTimeSec;
          } catch (_) {}
        }
      }
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          this._audioUnlocked = true;
          this._autoplayBlocked = false;
          this._removeUnlockListeners();
        }).catch(() => {
          this._autoplayBlocked = true;
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      this._autoplayBlocked = true;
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
    if (!this.isPlaying || !this.audio) {
      this._removeUnlockListeners();
      return;
    }
    if (this.audio.paused && !this.audio.ended) {
      this._attemptPlay({ syncFromElapsed: true });
    } else {
      this._removeUnlockListeners();
    }
  }
}
