export const ARES_BOSS_MUSIC_URL =
  '/assets/audio/NieR_Automata_-_Grandma__Destruction__EPIC_VERSION_371af82b.mp3';

export const DREADNOUGHT_BOSS_MUSIC_URL =
  '/assets/audio/Twilight_of_the_Gods_-_Fire_Emblem_Echoes_Shadows_of_Valentia_e4eb0ff6.mp3';

export const FALLEN_BOOSTER_BOSS_MUSIC_URL =
  '/assets/audio/Song_For_Wemmbu_DEADLOCK_e9e6f9f3.mp3';

export const HIVEMIND_BOSS_MUSIC_URL =
  '/assets/audio/library_of_ruina_inspired_sketch_0f6799e9.mp3';

export const MIRAGE_BOSS_MUSIC_URL =
  '/assets/audio/Liquid_Smooth_Luma_ddc21918.mp3';

export const FALLEN_OVERLORD_BOSS_MUSIC_URL =
  '/assets/audio/Limbus_Company_-_Canto_I_Battle_Theme_B2_b5cb906a.mp3';

export const GUARDIAN_BOSS_MUSIC_URL =
  '/assets/audio/core_to_myself_8721befe.mp3';

export const DEFENDER_BOSS_MUSIC_URL =
  '/assets/audio/ROOFTOP_DASH_b1af0f38.mp3';

export const BETA_BOSS_MUSIC_URL =
  '/assets/audio/Ivory_Under_Siege_418fbb9e.mp3';

export const ALPHA_BOSS_MUSIC_URL =
  '/assets/audio/VOIDSIDE_SWORDFIGHT_e2be9f0b.mp3';

export const SUMMONER_BOSS_MUSIC_URL =
  '/assets/audio/BATTLE_IN_AN_ICE_TEMPLE_THAT_I_TOTALLY_KNOW_HOW_TO_ESCAPE_9380808b.mp3';

export const BOSS_MUSIC_TRACKS = {
  ares: ARES_BOSS_MUSIC_URL,
  dreadnought: DREADNOUGHT_BOSS_MUSIC_URL,
  mirage: MIRAGE_BOSS_MUSIC_URL,
  hivemind: HIVEMIND_BOSS_MUSIC_URL,
  fallen_overlord: FALLEN_OVERLORD_BOSS_MUSIC_URL,
  fallen_booster: FALLEN_BOOSTER_BOSS_MUSIC_URL,
  alpha: ALPHA_BOSS_MUSIC_URL,
  beta: BETA_BOSS_MUSIC_URL,
  defender: DEFENDER_BOSS_MUSIC_URL,
  summoner: SUMMONER_BOSS_MUSIC_URL,
  guardian: GUARDIAN_BOSS_MUSIC_URL
};

export const BOSS_MUSIC_LOOP_CONFIG = {
  ares: {
    initialStartSec: 1.05,
    loopStartSec: 81.6,
    loopEndSec: 343.8,
    crossfadeSec: 1.4
  },
  dreadnought: {
    initialStartSec: 0.18,
    loopStartSec: 58.1,
    loopEndSec: 231.8,
    crossfadeSec: 1.2
  },
  mirage: {
    initialStartSec: 0.48,
    loopStartSec: 0.5,
    loopEndSec: 273.2,
    crossfadeSec: 1.4
  },
  hivemind: {
    initialStartSec: 1.2,
    loopStartSec: 26.0,
    loopEndSec: 128.5,
    crossfadeSec: 1.0
  },
  fallen_overlord: {
    initialStartSec: 0.0,
    loopStartSec: 24.5,
    loopEndSec: 98.4,
    crossfadeSec: 1.0
  },
  fallen_booster: {
    initialStartSec: 0.25,
    loopStartSec: 30.5,
    loopEndSec: 156.0,
    crossfadeSec: 1.0
  },
  alpha: {
    initialStartSec: 0.35,
    loopStartSec: 27.1,
    loopEndSec: 118.7,
    crossfadeSec: 1.0
  },
  beta: {
    initialStartSec: 0.05,
    loopStartSec: 39.7,
    loopEndSec: 165.6,
    crossfadeSec: 1.1
  },
  defender: {
    initialStartSec: 0.25,
    loopStartSec: 22.45,
    loopEndSec: 122.8,
    crossfadeSec: 1.0
  },
  summoner: {
    initialStartSec: 0.35,
    loopStartSec: 15.1,
    loopEndSec: 65.1,
    crossfadeSec: 0.85
  },
  guardian: {
    initialStartSec: 0.0,
    loopStartSec: 25.8,
    loopEndSec: 116.5,
    crossfadeSec: 0.9
  }
};

export const ARES_SPEECH_AUDIO_URL = '/assets/audio/Ares_s_Speech_1cbbaab1.mp3';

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

export const MIRAGE_SPEECH_AUDIO_URL = '/assets/audio/Springtrap__I_See_You__869eacf0.mp3';

export const MIRAGE_ENTRANCE_LEAD_IN_MS = 700;
export const MIRAGE_ENTRANCE_SPEECH_END_SEC = 5.95;
export const MIRAGE_ENTRANCE_TOTAL_DURATION_SEC = (MIRAGE_ENTRANCE_LEAD_IN_MS / 1000) + MIRAGE_ENTRANCE_SPEECH_END_SEC;

export const MIRAGE_SPEECH_CUES = [
  { start: 2.15, end: 4.25, text: 'I see you.' }
];

const BOSS_SPEECH_PROFILES = {
  ares: {
    audioUrl: ARES_SPEECH_AUDIO_URL,
    leadInMs: ARES_ENTRANCE_LEAD_IN_MS,
    endSec: ARES_ENTRANCE_SPEECH_END_SEC,
    cues: ARES_SPEECH_CUES,
    speaker: 'SOVEREIGN',
    vignetteMode: 'strong',
    volume: 0.95
  },
  mirage: {
    audioUrl: MIRAGE_SPEECH_AUDIO_URL,
    leadInMs: MIRAGE_ENTRANCE_LEAD_IN_MS,
    endSec: MIRAGE_ENTRANCE_SPEECH_END_SEC,
    cues: MIRAGE_SPEECH_CUES,
    speaker: 'MIRAGE',
    vignetteMode: 'mirage',
    volume: 0.95
  }
};

export const OVERWATCH_INTRO_AUDIO_URL = '/assets/audio/Overwatch_Start_54c11813.mp3';
export const OVERWATCH_INTRO_LEAD_IN_MS = 250;
export const OVERWATCH_INTRO_END_SEC = 64.25;

export const OVERWATCH_INTRO_CUES = [
  { start: 0.10, end: 2.35, speaker: 'INCOMING TRANSMISSION', text: '[Priority channel open]' },
  { start: 2.45, end: 4.55, speaker: 'OVERWATCH', text: 'Thirty-First, this is Overwatch.' },
  { start: 4.90, end: 7.75, speaker: 'OVERWATCH', text: "Listen to me carefully, because you're not going to like this." },
  { start: 8.05, end: 11.45, speaker: 'OVERWATCH', text: "I don't know what the hell is going on, so I'm giving it to you straight..." },
  { start: 11.55, end: 12.90, speaker: 'OVERWATCH', text: "You're boxed in." },
  { start: 13.10, end: 14.75, speaker: 'OVERWATCH', text: "You're completely cut off." },
  { start: 15.05, end: 19.75, speaker: 'OVERWATCH', text: 'Vastonian armored columns just closed the gap behind your flank about ninety seconds ago.' },
  { start: 20.10, end: 23.85, speaker: 'OVERWATCH', text: "We didn't really see the second spearhead move until it all happened." },
  { start: 24.45, end: 26.55, speaker: 'OVERWATCH', text: 'You are officially surrounded.' },
  { start: 27.40, end: 30.15, speaker: 'OVERWATCH', text: "Don't try to punch out on your own, you hear me?" },
  { start: 30.35, end: 32.30, speaker: 'OVERWATCH', text: "You'll run straight into a firing line." },
  { start: 32.50, end: 38.10, speaker: 'OVERWATCH', text: "I'm scraping together every rescue element we've got in the area, and routing them straight to your coordinates." },
  { start: 38.30, end: 40.65, speaker: 'OVERWATCH', text: "But it's going to take time for them to break that ring." },
  { start: 40.95, end: 45.00, speaker: 'OVERWATCH', text: "Until they get there, they're going to throw everything they have at you in waves." },
  { start: 45.25, end: 49.75, speaker: 'OVERWATCH', text: 'Dig in, save your heavy rounds for the armored push, and hold that line.' },
  { start: 50.10, end: 52.65, speaker: 'OVERWATCH', text: 'Do not let them crack your perimeter.' },
  { start: 52.90, end: 57.10, speaker: 'OVERWATCH', text: 'Help is on the way, Thirty-First—just stay alive long enough to see them.' },
  { start: 57.50, end: 59.15, speaker: 'OVERWATCH', text: 'Overwatch, out.' },
  { start: 59.25, end: 61.40, speaker: 'TRANSMISSION ENDED', text: '[Channel closed]' }
];

export const SQUAD_BANTER_AUDIO_URL = '/assets/audio/Complains_Start_860169ac.mp3';
export const SQUAD_BANTER_LEAD_IN_MS = 300;
export const SQUAD_BANTER_END_SEC = 82.35;

export const SQUAD_BANTER_CUES = [
  { start: 0.35, end: 3.15, speaker: 'MARCUS', text: 'Ninety seconds ago? Are you kidding me?' },
  { start: 3.25, end: 8.85, speaker: 'MARCUS', text: "They're sitting up there watching the whole board, and they wait until we're completely boxed in to pick up the radio?" },
  { start: 9.15, end: 11.00, speaker: 'RAMIEL', text: 'Brilliant timing, as always.' },
  { start: 11.05, end: 13.15, speaker: 'RAMIEL', text: "'We didn't see the second spearhead.' they say," },
  { start: 13.25, end: 16.25, speaker: 'RAMIEL', text: 'Honestly, what are we even paying command for?' },
  { start: 16.32, end: 18.85, speaker: 'RAMIEL', text: 'A decorative map and a cup of tea?' },
  { start: 19.05, end: 20.35, speaker: 'IVAN', text: 'Classic.' },
  { start: 20.45, end: 25.40, speaker: 'IVAN', text: 'First they send us blind, then they act surprised when the trap closes.' },
  { start: 25.50, end: 29.40, speaker: 'IVAN', text: "At least now we don't have to guess where the shooting is coming from..." },
  { start: 29.55, end: 31.75, speaker: 'IVAN', text: "it's coming from everywhere." },
  { start: 32.00, end: 34.35, speaker: 'MARCUS', text: 'Yeah, yeah... real comforting, Ivan.' },
  { start: 34.45, end: 37.30, speaker: 'MARCUS', text: "Good thing my loader's already sweating bullets back here." },
  { start: 37.45, end: 40.90, speaker: 'MARCUS', text: 'Hey, Ramiel, you got eyes on the north ridge?' },
  { start: 40.95, end: 42.90, speaker: 'MARCUS', text: 'I can hear engines warming up.' },
  { start: 43.25, end: 44.85, speaker: 'RAMIEL', text: 'I hear them, yeah.' },
  { start: 45.00, end: 47.80, speaker: 'RAMIEL', text: "Can't see a bloody thing through this dust yet, though." },
  { start: 47.95, end: 52.50, speaker: 'RAMIEL', text: "Just give it a minute—if they're smart, they'll push hard before we settle in." },
  { start: 52.75, end: 55.00, speaker: 'IVAN', text: "Then we don't let them push easy." },
  { start: 55.10, end: 57.40, speaker: 'IVAN', text: 'Save the heavy shells for the thick armor.' },
  { start: 57.48, end: 60.95, speaker: 'IVAN', text: "Don't waste them on the light scouts like last time." },
  { start: 61.25, end: 63.45, speaker: 'MARCUS', text: 'That was one time!' },
  { start: 63.60, end: 67.25, speaker: 'RAMIEL', text: 'Alright, alright... No sense whining about Overwatch now,' },
  { start: 67.35, end: 69.50, speaker: 'RAMIEL', text: "they're not the ones in the steel box." },
  { start: 69.60, end: 71.75, speaker: 'RAMIEL', text: 'Lieutenant looks ready to roll anyway.' },
  { start: 71.95, end: 74.75, speaker: 'IVAN', text: 'Engines are hot, guns are loaded.' },
  { start: 74.85, end: 77.15, speaker: 'IVAN', text: 'First wave is going to be ugly...' },
  { start: 77.25, end: 79.10, speaker: 'IVAN', text: "let's get to work." }
];

const PREWAVE_BRIEFING_STAGES = [
  {
    key: 'overwatch',
    audioUrl: OVERWATCH_INTRO_AUDIO_URL,
    leadInMs: OVERWATCH_INTRO_LEAD_IN_MS,
    endSec: OVERWATCH_INTRO_END_SEC,
    defaultSpeaker: 'OVERWATCH',
    initialSpeaker: 'INCOMING TRANSMISSION',
    cues: OVERWATCH_INTRO_CUES
  },
  {
    key: 'squad',
    audioUrl: SQUAD_BANTER_AUDIO_URL,
    leadInMs: SQUAD_BANTER_LEAD_IN_MS,
    endSec: SQUAD_BANTER_END_SEC,
    defaultSpeaker: 'MARCUS',
    initialSpeaker: '31ST SQUAD COMMS',
    cues: SQUAD_BANTER_CUES
  }
];

const BOSS_TRACK_BY_NAME = Object.freeze({
  ares: 'ares',
  sovereign: 'ares',
  dreadnought: 'dreadnought',
  mirage: 'mirage',
  hivemind: 'hivemind',
  fallen_overlord: 'fallen_overlord',
  'fallen overlord': 'fallen_overlord',
  fallen_booster: 'fallen_booster',
  'fallen booster': 'fallen_booster',
  guardian: 'guardian',
  'guardian of the pentagons': 'guardian',
  defender: 'defender',
  summoner: 'summoner',
  sorcerer: 'summoner',
  enchantress: 'summoner',
  exorcistor: 'summoner',
  alpha: 'alpha',
  beta: 'beta'
});

function resolveBossTrackKey(value) {
  if (!value || typeof value !== 'string') return null;
  return BOSS_TRACK_BY_NAME[value.trim().toLowerCase()] || null;
}

export function getBossMusicTrackForConfig(configOrKey) {
  if (!configOrKey) return null;
  if (typeof configOrKey === 'string') {
    return resolveBossTrackKey(configOrKey);
  }
  return (
    resolveBossTrackKey(configOrKey.key) ||
    resolveBossTrackKey(configOrKey.archetypeKey) ||
    resolveBossTrackKey(configOrKey.k) ||
    resolveBossTrackKey(configOrKey.name) ||
    resolveBossTrackKey(configOrKey.fullName)
  );
}

export function getBossMusicTrackForEntity(boss) {
  if (!boss) return null;
  return (
    resolveBossTrackKey(boss.archetypeKey) ||
    resolveBossTrackKey(boss.k) ||
    (boss.config ? getBossMusicTrackForConfig(boss.config) : null) ||
    resolveBossTrackKey(boss.name) ||
    resolveBossTrackKey(boss.fullName)
  );
}

export function isAresBossConfig(configOrKey) {
  return getBossMusicTrackForConfig(configOrKey) === 'ares';
}

export function isAresBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'ares';
}

export function isMirageBossConfig(configOrKey) {
  return getBossMusicTrackForConfig(configOrKey) === 'mirage';
}

export function isMirageBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'mirage';
}

export class BossMusicManager {
  constructor() {
    this.audio = null;
    this.tracksByKey = new Map();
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

    this.isBackgroundMuted = false;
    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._primingPromise = null;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  _seekAudio(audio, targetSec) {
    if (!audio) return;
    const safeSec = Math.max(0, Number(targetSec) || 0);
    audio._pendingSeekSec = (audio.readyState < 1 && safeSec > 0.01) ? safeSec : null;
    try {
      audio.currentTime = safeSec;
    } catch (_) {
      audio._pendingSeekSec = safeSec;
    }
  }

  _createAudioElement(src, trackKey, deckIdx) {
    const audio = new Audio(src);
    audio.loop = false;
    audio.preload = deckIdx === 0 ? 'auto' : 'metadata';
    audio.volume = 0;
    audio._pendingSeekSec = null;
    audio._playInFlight = false;
    audio._errorRetryUsed = false;
    audio._preWarmed = false;
    audio.addEventListener('loadedmetadata', () => {
      if (audio._pendingSeekSec !== null) {
        const target = audio._pendingSeekSec;
        audio._pendingSeekSec = null;
        try { audio.currentTime = target; } catch (_) {}
      }
    });
    audio.addEventListener('playing', () => {
      audio._errorRetryUsed = false;
    });
    audio.addEventListener('error', () => {
      audio._playInFlight = false;
      audio._pendingSeekSec = null;
      if (
        this.shouldPlay &&
        this.activeTrackKey === trackKey &&
        !this.isBackgroundMuted &&
        this.musicVolume > 0 &&
        this.audio === audio &&
        !audio._errorRetryUsed
      ) {
        audio._errorRetryUsed = true;
        try { audio.load(); } catch (_) {}
        this._attemptPlay();
      }
    });
    audio.addEventListener('timeupdate', () => {
      if (this.shouldPlay && this.activeTrackKey === trackKey) {
        this._updateTrackLoop(trackKey, 0);
      }
    });
    audio.addEventListener('ended', () => {
      this._handleDeckEnded(trackKey, deckIdx);
    });
    return audio;
  }

  _ensureTrackState(trackKey = this.activeTrackKey || 'ares') {
    const safeKey = BOSS_MUSIC_TRACKS[trackKey] ? trackKey : 'ares';
    const existing = this.tracksByKey.get(safeKey);
    if (existing) {
      return existing;
    }
    if (typeof Audio === 'undefined') return null;

    const src = BOSS_MUSIC_TRACKS[safeKey];
    const state = {
      key: safeKey,
      decks: [
        this._createAudioElement(src, safeKey, 0),
        this._createAudioElement(src, safeKey, 1)
      ],
      activeDeckIdx: 0,
      gains: [1, 0],
      isCrossfading: false,
      crossfadeElapsed: 0
    };
    this.tracksByKey.set(safeKey, state);
    if (!this.audio) {
      this.audio = state.decks[0];
    }
    return state;
  }

  _getLoopConfig(trackKey) {
    const state = this.tracksByKey.get(trackKey);
    const activeAudio = state ? state.decks[state.activeDeckIdx] : null;
    const base = BOSS_MUSIC_LOOP_CONFIG[trackKey] || {
      initialStartSec: 0,
      loopStartSec: 0,
      loopEndSec: 0,
      crossfadeSec: 1.0
    };

    const dur = activeAudio && Number.isFinite(activeAudio.duration) ? activeAudio.duration : 0;
    let loopEndSec = base.loopEndSec;
    if (dur > 10) {
      loopEndSec = loopEndSec > 0 ? Math.min(loopEndSec, Math.max(4, dur - 0.5)) : Math.max(4, dur - 2.0);
    }
    const loopStartSec = Math.max(0, Math.min(base.loopStartSec || 0, Math.max(0, loopEndSec - 4)));
    const crossfadeSec = Math.max(0.25, Math.min(base.crossfadeSec || 1.0, Math.max(0.5, (loopEndSec - loopStartSec) * 0.25)));

    return {
      initialStartSec: Math.max(0, Math.min(base.initialStartSec || 0, Math.max(0, loopEndSec - 2))),
      loopStartSec,
      loopEndSec,
      crossfadeSec
    };
  }

  _handleDeckEnded(trackKey, deckIdx) {
    if (!this.shouldPlay || this.activeTrackKey !== trackKey) return;
    const state = this.tracksByKey.get(trackKey);
    if (!state || state.activeDeckIdx !== deckIdx) return;

    const loopCfg = this._getLoopConfig(trackKey);
    const audio = state.decks[deckIdx];
    const standbyIdx = 1 - deckIdx;
    const standby = state.decks[standbyIdx];

    if (state.isCrossfading && standby && !standby.paused) {
      this._finishCrossfade(state);
      return;
    }

    this._seekAudio(audio, loopCfg.loopStartSec);
    state.gains[deckIdx] = 1;
    state.gains[standbyIdx] = 0;
    state.isCrossfading = false;
    state.crossfadeElapsed = 0;
    this.applyAudioVolume();
    this._attemptPlay();
  }

  _finishCrossfade(state) {
    const oldIdx = state.activeDeckIdx;
    const newIdx = 1 - oldIdx;
    const oldDeck = state.decks[oldIdx];
    const newDeck = state.decks[newIdx];
    const loopCfg = this._getLoopConfig(state.key);

    if (oldDeck) {
      oldDeck.volume = 0;
      oldDeck._preWarmed = false;
      if (!oldDeck.paused) oldDeck.pause();
      this._seekAudio(oldDeck, loopCfg.loopStartSec);
    }

    state.activeDeckIdx = newIdx;
    state.gains[newIdx] = 1;
    state.gains[oldIdx] = 0;
    state.isCrossfading = false;
    state.crossfadeElapsed = 0;
    if (this.activeTrackKey === state.key && newDeck) {
      this.audio = newDeck;
    }
    this.applyAudioVolume();
  }

  _updateTrackLoop(trackKey, dt = 0) {
    if (!this.shouldPlay || this.activeTrackKey !== trackKey) return;
    const state = this.tracksByKey.get(trackKey);
    if (!state) return;

    const activeIdx = state.activeDeckIdx;
    const standbyIdx = 1 - activeIdx;
    const activeDeck = state.decks[activeIdx];
    const standbyDeck = state.decks[standbyIdx];
    if (!activeDeck || activeDeck.paused) return;

    const loopCfg = this._getLoopConfig(trackKey);
    if (loopCfg.loopEndSec <= loopCfg.loopStartSec + 1) return;

    const curTime = activeDeck.currentTime || 0;
    const crossfadeTriggerSec = loopCfg.loopEndSec - loopCfg.crossfadeSec;

    // Pre-warm and pre-seek the standby deck before the crossfade point so it buffers in advance
    if (!state.isCrossfading && curTime >= Math.max(0, crossfadeTriggerSec - 12) && standbyDeck && !standbyDeck._preWarmed) {
      standbyDeck._preWarmed = true;
      standbyDeck.preload = 'auto';
      this._seekAudio(standbyDeck, loopCfg.loopStartSec);
    }

    if (!state.isCrossfading) {
      if (curTime < crossfadeTriggerSec) return;

      // Prepare and start standby deck from loopStartSec before reaching loopEndSec
      state.isCrossfading = true;
      state.crossfadeElapsed = 0;
      if (standbyDeck && !this.isBackgroundMuted) {
        standbyDeck.preload = 'auto';
        if (Math.abs((standbyDeck.currentTime || 0) - loopCfg.loopStartSec) > 0.25) {
          this._seekAudio(standbyDeck, loopCfg.loopStartSec);
        }
        standbyDeck.muted = false;
        standbyDeck.volume = 0;
        if (!standbyDeck._playInFlight) {
          try {
            const p = standbyDeck.play();
            if (p && typeof p.then === 'function') {
              standbyDeck._playInFlight = true;
              p.then(() => {
                standbyDeck._playInFlight = false;
                if (this.isBackgroundMuted || !this.shouldPlay || this.activeTrackKey !== trackKey || state.activeDeckIdx !== activeIdx || !state.isCrossfading) {
                  if (state.activeDeckIdx !== standbyIdx && !standbyDeck.paused) {
                    try { standbyDeck.pause(); } catch (_) {}
                  }
                }
              }).catch(() => {
                standbyDeck._playInFlight = false;
                // If standby deck cannot start, let active deck seek cleanly at loopEndSec
              });
            }
          } catch (_) {
            standbyDeck._playInFlight = false;
          }
        }
      }
    }

    const standbyReady = Boolean(
      standbyDeck &&
      !standbyDeck.paused &&
      !standbyDeck.ended &&
      (standbyDeck.readyState === undefined || standbyDeck.readyState >= 2) &&
      (standbyDeck.currentTime || 0) >= Math.max(0, loopCfg.loopStartSec - 0.15)
    );
    if (!standbyReady) {
      // Wait for standby to buffer while keeping active deck audible; fall back at loopEndSec
      if (curTime >= loopCfg.loopEndSec) {
        if (standbyDeck && !standbyDeck.paused) {
          try { standbyDeck.pause(); } catch (_) {}
        }
        this._seekAudio(activeDeck, loopCfg.loopStartSec);
        state.isCrossfading = false;
        state.crossfadeElapsed = 0;
        state.gains[activeIdx] = 1;
        state.gains[standbyIdx] = 0;
        this.applyAudioVolume();
      }
      return;
    }

    state.crossfadeElapsed += dt;
    const rawProgress = Math.max(0, Math.min(1, state.crossfadeElapsed / loopCfg.crossfadeSec));
    if (rawProgress >= 1 || curTime >= loopCfg.loopEndSec) {
      this._finishCrossfade(state);
      return;
    }

    // Equal-power crossfade keeps total perceived loudness smooth across the splice
    state.gains[activeIdx] = Math.cos(rawProgress * Math.PI * 0.5);
    state.gains[standbyIdx] = Math.sin(rawProgress * Math.PI * 0.5);
    this.applyAudioVolume();
  }

  unlock() {
    if (this.isBackgroundMuted) return;
    const state = this._ensureTrackState(this.activeTrackKey || 'ares');
    const audio = state ? state.decks[state.activeDeckIdx] : null;
    if (!audio) return;
    if (this.shouldPlay) {
      if (!audio.paused) {
        this._audioUnlocked = true;
        this._removeUnlockListeners();
        audio.muted = false;
        this.applyAudioVolume();
        this._startFadeLoop();
      } else {
        this._attemptPlay();
      }
      return;
    }
    if (this._audioUnlocked || this._primingPromise) return;
    try {
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromise = p.then(() => {
          this._primingPromise = null;
          this._audioUnlocked = true;
          if (!this.shouldPlay || this.isBackgroundMuted) {
            if (!audio.paused) audio.pause();
            if (!this.shouldPlay) {
              try { audio.currentTime = 0; } catch (_) {}
            }
            audio.muted = this.isBackgroundMuted ? true : false;
          } else {
            audio.muted = false;
            this.applyAudioVolume();
            this._startFadeLoop();
          }
        }).catch(() => {
          this._primingPromise = null;
          audio.muted = this.isBackgroundMuted ? true : false;
        });
      } else {
        this._audioUnlocked = true;
        if (!this.shouldPlay || this.isBackgroundMuted) {
          if (!audio.paused) audio.pause();
          if (!this.shouldPlay) {
            try { audio.currentTime = 0; } catch (_) {}
          }
          audio.muted = this.isBackgroundMuted ? true : false;
        } else {
          audio.muted = false;
          this.applyAudioVolume();
          this._startFadeLoop();
        }
      }
    } catch (_) {
      this._primingPromise = null;
    }
  }

  ensureAudio(trackKey = this.activeTrackKey || 'ares') {
    const state = this._ensureTrackState(trackKey);
    return state ? state.decks[state.activeDeckIdx] : null;
  }

  setMusicVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.musicVolume = Math.max(0, Math.min(1, num));
    this.applyAudioVolume();
    if (!this.isBackgroundMuted && this.shouldPlay && this.musicVolume > 0 && this.audio && this.audio.paused) {
      this._attemptPlay();
    }
  }

  setSpeechDucking(active) {
    this.targetSpeechDuck = active ? 0.28 : 1.0;
    this._startFadeLoop();
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;

    if (nextMuted) {
      this._stopFadeLoop();
      this._removeUnlockListeners();
      for (const state of this.tracksByKey.values()) {
        if (!state) continue;
        for (let i = 0; i < state.decks.length; i++) {
          const deck = state.decks[i];
          if (!deck) continue;
          deck.muted = true;
          deck.volume = 0;
          if (!deck.paused) {
            try { deck.pause(); } catch (_) {}
          }
        }
      }
      if (this.audio) {
        this.audio.muted = true;
        this.audio.volume = 0;
        if (!this.audio.paused) {
          try { this.audio.pause(); } catch (_) {}
        }
      }
      return;
    }

    if (!this.shouldPlay) {
      if (this.targetFade === 0 && this.fadeFactor > 0) {
        this.fadeFactor = 0;
        this.activeTrackKey = null;
        this._fadingOutTrackKey = null;
        this._pauseOtherTracks(null);
      }
      this.applyAudioVolume();
      return;
    }

    const state = this.activeTrackKey ? this.tracksByKey.get(this.activeTrackKey) : null;
    if (state) {
      const activeDeck = state.decks[state.activeDeckIdx];
      if (activeDeck) this.audio = activeDeck;
      for (let i = 0; i < state.decks.length; i++) {
        const deck = state.decks[i];
        if (!deck) continue;
        deck.muted = false;
      }
      this.applyAudioVolume();
      if (this.musicVolume > 0 && activeDeck && activeDeck.paused) {
        this._attemptPlay();
      }
      if (state.isCrossfading) {
        const standby = state.decks[1 - state.activeDeckIdx];
        if (standby && standby.paused && this.musicVolume > 0) {
          try {
            const p = standby.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_) {}
        }
      }
    }
    this._startFadeLoop();
  }

  applyAudioVolume() {
    if (this.isBackgroundMuted) {
      for (const state of this.tracksByKey.values()) {
        if (!state) continue;
        for (let i = 0; i < state.decks.length; i++) {
          const deck = state.decks[i];
          if (!deck) continue;
          deck.muted = true;
          deck.volume = 0;
        }
      }
      if (this.audio) {
        this.audio.muted = true;
        this.audio.volume = 0;
      }
      return;
    }
    const curvedFade = (this.targetFade === 0 && !this.shouldPlay)
      ? Math.pow(Math.max(0, this.fadeFactor), 1.45)
      : this.fadeFactor;
    const baseEffective = Math.max(0, Math.min(1, this.musicVolume * curvedFade * this.speechDuckFactor));
    if (this.activeTrackKey) {
      const state = this.tracksByKey.get(this.activeTrackKey);
      if (state) {
        for (let i = 0; i < state.decks.length; i++) {
          const deck = state.decks[i];
          if (!deck) continue;
          const gain = state.gains[i] ?? 0;
          deck.muted = false;
          deck.volume = Math.max(0, Math.min(1, baseEffective * gain));
        }
        return;
      }
    }
    if (this.audio) {
      this.audio.muted = false;
      this.audio.volume = baseEffective;
    }
  }

  _pauseOtherTracks(exceptTrackKey) {
    for (const [key, state] of this.tracksByKey.entries()) {
      if (key === exceptTrackKey || !state) continue;
      state.isCrossfading = false;
      state.crossfadeElapsed = 0;
      state.activeDeckIdx = 0;
      state.gains[0] = 1;
      state.gains[1] = 0;
      for (let i = 0; i < state.decks.length; i++) {
        const deck = state.decks[i];
        if (!deck) continue;
        deck.volume = 0;
        if (!deck.paused) {
          deck.pause();
        }
        try {
          deck.currentTime = 0;
        } catch (_) {}
      }
    }
  }

  startBossMusic(trackKey = 'ares', { restart = false } = {}) {
    const safeKey = BOSS_MUSIC_TRACKS[trackKey] ? trackKey : 'ares';
    const state = this._ensureTrackState(safeKey);
    if (!state) return;

    const prevTrack = this.activeTrackKey;
    const wasShouldPlay = this.shouldPlay;
    const wasPlayingSameTrack = wasShouldPlay && prevTrack === safeKey;

    if (prevTrack !== safeKey) {
      this._pauseOtherTracks(safeKey);
    }

    this.activeTrackKey = safeKey;
    this.shouldPlay = true;

    let audio = state.decks[state.activeDeckIdx];
    const loopCfg = this._getLoopConfig(safeKey);

    if (restart || prevTrack !== safeKey || (!wasPlayingSameTrack && audio.paused)) {
      state.isCrossfading = false;
      state.crossfadeElapsed = 0;
      state.activeDeckIdx = 0;
      state.gains[0] = 1;
      state.gains[1] = 0;
      const standby = state.decks[1];
      if (standby) {
        standby.preload = 'auto';
        standby._preWarmed = false;
        standby.volume = 0;
        if (!standby.paused) standby.pause();
        this._seekAudio(standby, loopCfg.loopStartSec);
      }
      audio = state.decks[0];
      audio.preload = 'auto';
      this._seekAudio(audio, loopCfg.initialStartSec);
      this.fadeFactor = 0;
    } else if (!wasShouldPlay && this.targetFade === 0 && this.fadeFactor > 0) {
      this.fadeFactor = Math.pow(Math.max(0, this.fadeFactor), 1.45);
    }

    this.audio = audio;
    this.targetFade = 1;
    this.fadeDuration = 1.2;
    this.applyAudioVolume();
    if (!this.isBackgroundMuted) {
      this._startFadeLoop();
      if (audio.paused && this.musicVolume > 0) {
        this._attemptPlay();
      }
    }
  }

  stopBossMusic({ immediate = false } = {}) {
    this.shouldPlay = false;
    const prevTrackKey = this.activeTrackKey;
    this._removeUnlockListeners();

    if (!this.audio) {
      this.activeTrackKey = null;
      this.fadeFactor = 0;
      this.targetFade = 0;
      this._stopFadeLoop();
      this._pauseOtherTracks(null);
      return;
    }

    if (immediate || this.audio.paused || this.fadeFactor <= 0.005) {
      this.activeTrackKey = null;
      this.fadeFactor = 0;
      this.targetFade = 0;
      this._stopFadeLoop();
      this.applyAudioVolume();
      this._pauseOtherTracks(null);
      return;
    }

    // Keep activeTrackKey until fade-out completes so crossfading decks fade out cleanly together
    this._fadingOutTrackKey = prevTrackKey;
    this.targetFade = 0;
    this.fadeDuration = 4.2;
    this._startFadeLoop();
  }

  isTrackActive(trackKey) {
    return Boolean(this.shouldPlay && this.activeTrackKey === trackKey);
  }

  _attemptPlay() {
    const audio = this.audio;
    if (this.isBackgroundMuted || !audio || !this.shouldPlay || this.musicVolume <= 0) return;
    if (audio._playInFlight) return;
    try {
      if (audio.error) {
        try { audio.load(); } catch (_) {}
      }
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        audio._playInFlight = true;
        playPromise.then(() => {
          audio._playInFlight = false;
          if (this.isBackgroundMuted || !this.shouldPlay || this.audio !== audio) {
            if (!audio.paused) {
              try { audio.pause(); } catch (_) {}
            }
            if (this.isBackgroundMuted || !this.shouldPlay) {
              audio.muted = true;
              audio.volume = 0;
            }
            return;
          }
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          this.applyAudioVolume();
          this._startFadeLoop();
        }).catch((err) => {
          audio._playInFlight = false;
          if (err?.name === 'AbortError' && (this.audio !== audio || !this.shouldPlay || this.isBackgroundMuted)) {
            return;
          }
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      audio._playInFlight = false;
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
    if (this.isBackgroundMuted || this._rafId || typeof requestAnimationFrame === 'undefined') return;
    this._lastTickTime = performance.now();
    const tick = (now) => {
      this._rafId = null;
      if (this.isBackgroundMuted) return;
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

      if (this.shouldPlay && this.activeTrackKey) {
        this._updateTrackLoop(this.activeTrackKey, dt);
      }

      this.applyAudioVolume();

      if (this.targetFade === 0 && !this.shouldPlay && this.fadeFactor <= 0.001) {
        this.fadeFactor = 0;
        this.activeTrackKey = null;
        this._fadingOutTrackKey = null;
        this.applyAudioVolume();
        this._pauseOtherTracks(null);
        return;
      }

      if (
        this.shouldPlay ||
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
    this.audios = { ares: null, mirage: null };
    this.audio = null;
    this.sfxVolume = 0.75;
    this._activeProfileKey = 'ares';
    this.isPlaying = false;
    this._startDelayTimer = null;
    this._rafId = null;
    this._lastCueText = '';
    this._lastVignetteMode = 'none';
    this._lastDuckState = false;
    this._entranceCompleteFired = false;
    this._callbacks = null;
    this.isBackgroundMuted = false;
    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._unlockedProfiles = { ares: false, mirage: false };
    this._primingPromises = { ares: null, mirage: null };
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  get activeProfile() {
    return this._activeProfileKey;
  }

  _getProfile(profileKey = this._activeProfileKey) {
    return BOSS_SPEECH_PROFILES[profileKey] || BOSS_SPEECH_PROFILES.ares;
  }

  setSfxVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.sfxVolume = Math.max(0, Math.min(1, num));
    this.applyAudioVolume();
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;

    if (nextMuted) {
      this._removeUnlockListeners();
      const keys = Object.keys(this.audios);
      for (let i = 0; i < keys.length; i++) {
        const audio = this.audios[keys[i]];
        if (!audio) continue;
        audio.muted = true;
        audio.volume = 0;
        if (!audio.paused) {
          try { audio.pause(); } catch (_) {}
        }
      }
      return;
    }

    this.applyAudioVolume();
    if (this.isPlaying && !this._startDelayTimer && this.audio && this.audio.paused && !this.audio.ended) {
      this._attemptPlay({ syncFromElapsed: true });
    }
  }

  applyAudioVolume() {
    const keys = Object.keys(this.audios);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const audio = this.audios[key];
      if (!audio) continue;
      if (this.isBackgroundMuted) {
        audio.muted = true;
        audio.volume = 0;
        continue;
      }
      const profile = this._getProfile(key);
      const baseVol = profile.volume ?? 0.95;
      audio.muted = false;
      audio.volume = Math.max(0, Math.min(1, baseVol * this.sfxVolume));
    }
  }

  ensureAudio(profileKey = this._activeProfileKey) {
    const safeKey = BOSS_SPEECH_PROFILES[profileKey] ? profileKey : 'ares';
    if (this.audios[safeKey]) {
      if (safeKey === this._activeProfileKey) {
        this.audio = this.audios[safeKey];
      }
      return this.audios[safeKey];
    }
    if (typeof Audio === 'undefined') return null;
    const profile = this._getProfile(safeKey);
    const audio = new Audio(profile.audioUrl);
    audio.preload = 'auto';
    audio.volume = Math.max(0, Math.min(1, (profile.volume ?? 0.95) * this.sfxVolume));
    audio.addEventListener('ended', () => {
      if (!this.isPlaying || this._activeProfileKey !== safeKey) return;
      this._fireEntranceComplete();
      this.stop();
    });
    audio.addEventListener('error', () => {
      if (this.isPlaying && this._activeProfileKey === safeKey) {
        this._autoplayBlocked = true;
      }
    });
    this.audios[safeKey] = audio;
    if (safeKey === this._activeProfileKey) {
      this.audio = audio;
    }
    return audio;
  }

  _unlockProfile(profileKey) {
    if (this._unlockedProfiles[profileKey] || this.isBackgroundMuted) return;
    const audio = this.ensureAudio(profileKey);
    if (!audio || this._primingPromises[profileKey]) return;
    if (this.isPlaying && this._activeProfileKey === profileKey) {
      if (!audio.paused) this._unlockedProfiles[profileKey] = true;
      return;
    }
    try {
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromises[profileKey] = p.then(() => {
          this._primingPromises[profileKey] = null;
          this._unlockedProfiles[profileKey] = true;
          this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
          const isActiveNow = !this.isBackgroundMuted && this.isPlaying && this._activeProfileKey === profileKey;
          if (!isActiveNow) {
            if (!audio.paused) audio.pause();
            if (!this.isBackgroundMuted) {
              try { audio.currentTime = 0; } catch (_) {}
            }
          }
          audio.muted = this.isBackgroundMuted ? true : false;
        }).catch(() => {
          this._primingPromises[profileKey] = null;
          audio.muted = this.isBackgroundMuted ? true : false;
        });
      } else {
        this._unlockedProfiles[profileKey] = true;
        this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
        const isActiveNow = !this.isBackgroundMuted && this.isPlaying && this._activeProfileKey === profileKey;
        if (!isActiveNow) {
          if (!audio.paused) audio.pause();
          if (!this.isBackgroundMuted) {
            try { audio.currentTime = 0; } catch (_) {}
          }
        }
        audio.muted = this.isBackgroundMuted ? true : false;
      }
    } catch (_) {
      this._primingPromises[profileKey] = null;
    }
  }

  unlock() {
    this._unlockProfile('ares');
    this._unlockProfile('mirage');
    this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
  }

  _fireEntranceComplete() {
    if (this._entranceCompleteFired) return;
    this._entranceCompleteFired = true;
    this._setSubtitle('');
    this._setDuck(false);
    this._callbacks?.onEntranceComplete?.();
    this._setVignette('none');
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
    const profileKey = BOSS_SPEECH_PROFILES[callbacks.profile] ? callbacks.profile : 'ares';
    const profile = this._getProfile(profileKey);
    this._activeProfileKey = profileKey;
    this._callbacks = callbacks;
    this.isPlaying = true;
    this._entranceCompleteFired = false;
    this._lastCueText = '';
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;

    this._callbacks?.onSpeakerChange?.(profile.speaker);
    this._setVignette(profile.vignetteMode || 'strong');
    this._setDuck(true);

    const startAtElapsedSec = Math.max(0, Number(callbacks.startAtElapsedSec) || 0);
    const leadInSec = (profile.leadInMs || 0) / 1000;
    const remainingLeadMs = Math.max(0, Math.round((leadInSec - startAtElapsedSec) * 1000));
    const initialAudioSec = Math.max(0, startAtElapsedSec - leadInSec);

    if (initialAudioSec >= (profile.endSec || 0)) {
      this._lastKnownTimeSec = initialAudioSec;
      this._fireEntranceComplete();
      this.stop({ silent: true });
      return;
    }

    const audio = this.ensureAudio(profileKey);
    this.audio = audio;
    if (!audio) {
      const startFallback = () => {
        this._startDelayTimer = null;
        if (!this.isPlaying) return;
        this._speechStartedAtMs = performance.now() - initialAudioSec * 1000;
        this._lastKnownTimeSec = initialAudioSec;
        this._autoplayBlocked = true;
        this._startSyncLoop();
      };
      if (remainingLeadMs <= 0) startFallback();
      else this._startDelayTimer = setTimeout(startFallback, remainingLeadMs);
      return;
    }

    try {
      audio.muted = false;
      audio.currentTime = initialAudioSec;
    } catch (_) {}

    const startPlayback = () => {
      this._startDelayTimer = null;
      if (!this.isPlaying) return;
      this._speechStartedAtMs = performance.now() - initialAudioSec * 1000;
      this._lastKnownTimeSec = initialAudioSec;
      this._attemptPlay({ syncFromElapsed: initialAudioSec > 0.15 });
      this._startSyncLoop();
    };
    if (remainingLeadMs <= 0) startPlayback();
    else this._startDelayTimer = setTimeout(startPlayback, remainingLeadMs);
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

    const keys = Object.keys(this.audios);
    for (let i = 0; i < keys.length; i++) {
      const a = this.audios[keys[i]];
      if (!a) continue;
      if (!a.paused) {
        a.pause();
      }
      a.muted = false;
      try {
        a.currentTime = 0;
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

      const profile = this._getProfile(this._activeProfileKey);
      const cues = profile.cues || [];
      const t = this._getCurrentSpeechTimeSec();
      let activeText = '';
      for (let i = 0; i < cues.length; i++) {
        const cue = cues[i];
        if (t >= cue.start && t <= cue.end) {
          activeText = cue.text;
          break;
        }
      }
      this._setSubtitle(activeText);

      if (t < profile.endSec) {
        this._setVignette(profile.vignetteMode || 'strong');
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
    if (this.isBackgroundMuted || !this.audio || !this.isPlaying) return;
    const profile = this._getProfile(this._activeProfileKey);
    try {
      if (this.audio.error) {
        try { this.audio.load(); } catch (_) {}
      }
      this.applyAudioVolume();
      this.audio.muted = false;
      if (syncFromElapsed && this._lastKnownTimeSec > 0.15) {
        const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : profile.endSec;
        if (this._lastKnownTimeSec < Math.max(0.5, dur - 0.35)) {
          try {
            this.audio.currentTime = this._lastKnownTimeSec;
          } catch (_) {}
        }
      }
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          this._unlockedProfiles[this._activeProfileKey] = true;
          this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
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

export class OverwatchSpeechManager {
  constructor() {
    this.audios = { overwatch: null, squad: null };
    this.audio = null;
    this.sfxVolume = 0.75;
    this.baseVolume = 0.95;
    this._activeStageIdx = 0;
    this._activeStages = PREWAVE_BRIEFING_STAGES;
    this.isPlaying = false;
    this._startDelayTimer = null;
    this._rafId = null;
    this._lastCueText = '';
    this._lastSpeakerText = 'OVERWATCH';
    this._completeFired = false;
    this._callbacks = null;
    this.isBackgroundMuted = false;
    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._unlockedStages = { overwatch: false, squad: false };
    this._primingPromises = { overwatch: null, squad: null };
    this._autoplayBlocked = false;
    this._speechStartedAtMs = 0;
    this._lastKnownTimeSec = 0;
    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  get activeStageKey() {
    return this._getStage(this._activeStageIdx).key;
  }

  _getStage(stageIdx = this._activeStageIdx) {
    const stages = this._activeStages || PREWAVE_BRIEFING_STAGES;
    return stages[stageIdx] || stages[0] || PREWAVE_BRIEFING_STAGES[0];
  }

  setSfxVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.sfxVolume = Math.max(0, Math.min(1, num));
    this.applyAudioVolume();
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;

    if (nextMuted) {
      this._removeUnlockListeners();
      const keys = Object.keys(this.audios);
      for (let i = 0; i < keys.length; i++) {
        const a = this.audios[keys[i]];
        if (!a) continue;
        a.muted = true;
        a.volume = 0;
        if (!a.paused) {
          try { a.pause(); } catch (_) {}
        }
      }
      return;
    }

    this.applyAudioVolume();
    if (this.isPlaying && !this._startDelayTimer && this.audio && this.audio.paused && !this.audio.ended) {
      this._attemptPlay({ syncFromElapsed: true });
    }
  }

  applyAudioVolume() {
    const effective = Math.max(0, Math.min(1, this.baseVolume * this.sfxVolume));
    const keys = Object.keys(this.audios);
    for (let i = 0; i < keys.length; i++) {
      const a = this.audios[keys[i]];
      if (a) {
        if (this.isBackgroundMuted) {
          a.muted = true;
          a.volume = 0;
        } else {
          a.muted = false;
          a.volume = effective;
        }
      }
    }
  }

  ensureAudio(stageKey = this.activeStageKey) {
    const stage = PREWAVE_BRIEFING_STAGES.find(s => s.key === stageKey) || PREWAVE_BRIEFING_STAGES[0];
    const key = stage.key;
    if (this.audios[key]) {
      if (key === this.activeStageKey) {
        this.audio = this.audios[key];
      }
      return this.audios[key];
    }
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(stage.audioUrl);
    audio.preload = 'auto';
    audio.volume = Math.max(0, Math.min(1, this.baseVolume * this.sfxVolume));
    audio.addEventListener('ended', () => {
      if (!this.isPlaying || this.activeStageKey !== key) return;
      this._finishCurrentStage();
    });
    audio.addEventListener('error', () => {
      if (this.isPlaying && this.activeStageKey === key) {
        this._autoplayBlocked = true;
      }
    });
    this.audios[key] = audio;
    if (key === this.activeStageKey) {
      this.audio = audio;
    }
    return audio;
  }

  _unlockStage(stageKey) {
    if (this._unlockedStages[stageKey] || this.isBackgroundMuted) return;
    const audio = this.ensureAudio(stageKey);
    if (!audio || this._primingPromises[stageKey]) return;
    if (this.isPlaying && this.activeStageKey === stageKey) {
      if (!audio.paused) {
        this._unlockedStages[stageKey] = true;
        this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
      }
      return;
    }
    try {
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromises[stageKey] = p.then(() => {
          this._primingPromises[stageKey] = null;
          this._unlockedStages[stageKey] = true;
          this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
          const isActiveNow = !this.isBackgroundMuted && this.isPlaying && this.activeStageKey === stageKey;
          if (!isActiveNow) {
            if (!audio.paused) audio.pause();
            if (!this.isBackgroundMuted) {
              try { audio.currentTime = 0; } catch (_) {}
            }
          }
          audio.muted = this.isBackgroundMuted ? true : false;
        }).catch(() => {
          this._primingPromises[stageKey] = null;
          audio.muted = this.isBackgroundMuted ? true : false;
        });
      } else {
        this._unlockedStages[stageKey] = true;
        this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
        const isActiveNow = !this.isBackgroundMuted && this.isPlaying && this.activeStageKey === stageKey;
        if (!isActiveNow) {
          if (!audio.paused) audio.pause();
          if (!this.isBackgroundMuted) {
            try { audio.currentTime = 0; } catch (_) {}
          }
        }
        audio.muted = this.isBackgroundMuted ? true : false;
      }
    } catch (_) {
      this._primingPromises[stageKey] = null;
    }
  }

  unlock(includeSquad = true) {
    this._unlockStage('overwatch');
    if (includeSquad) {
      this._unlockStage('squad');
    }
  }

  startBriefing(callbacks = {}) {
    this.stop({ silent: true });
    const includeSquadBanter = callbacks.includeSquadBanter !== false;
    this._callbacks = callbacks;
    this.isPlaying = true;
    this._completeFired = false;
    this._activeStageIdx = 0;
    this._activeStages = includeSquadBanter ? PREWAVE_BRIEFING_STAGES : [PREWAVE_BRIEFING_STAGES[0]];

    this.ensureAudio('overwatch');
    if (includeSquadBanter) {
      this.ensureAudio('squad');
    }

    let remainingSec = Math.max(0, Number(callbacks.startAtElapsedSec) || 0);
    let targetStageIdx = 0;
    for (let i = 0; i < this._activeStages.length; i++) {
      const st = this._activeStages[i];
      const stageTotalSec = ((st.leadInMs || 0) / 1000) + (st.endSec || 0);
      if (remainingSec < stageTotalSec || i === this._activeStages.length - 1) {
        targetStageIdx = i;
        break;
      }
      remainingSec -= stageTotalSec;
    }

    this._beginStage(targetStageIdx, remainingSec);
  }

  _beginStage(stageIdx, startElapsedSec = 0) {
    const stage = this._getStage(stageIdx);
    this._activeStageIdx = stageIdx;
    this._lastCueText = '';
    this._lastSpeakerText = '';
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

    const leadInSec = (stage.leadInMs || 0) / 1000;
    const clampedElapsed = Math.max(0, startElapsedSec || 0);
    const remainingLeadMs = Math.max(0, Math.round((leadInSec - clampedElapsed) * 1000));
    const initialAudioSec = Math.max(0, clampedElapsed - leadInSec);

    if (initialAudioSec >= (stage.endSec || 0) - 0.15) {
      this._finishCurrentStage();
      return;
    }

    this._callbacks?.onStageChange?.(stage.key);
    this._setSpeaker(stage.initialSpeaker);
    this._setSubtitle('');

    const audio = this.ensureAudio(stage.key);
    this.audio = audio;

    if (!audio) {
      const startFallback = () => {
        this._startDelayTimer = null;
        if (!this.isPlaying || this._activeStageIdx !== stageIdx) return;
        this._speechStartedAtMs = performance.now() - initialAudioSec * 1000;
        this._lastKnownTimeSec = initialAudioSec;
        this._autoplayBlocked = true;
        this._startSyncLoop();
      };
      if (remainingLeadMs <= 0) startFallback();
      else this._startDelayTimer = setTimeout(startFallback, remainingLeadMs);
      return;
    }

    try {
      audio.muted = false;
      audio.currentTime = initialAudioSec;
    } catch (_) {}

    const startPlayback = () => {
      this._startDelayTimer = null;
      if (!this.isPlaying || this._activeStageIdx !== stageIdx) return;
      this._speechStartedAtMs = performance.now() - initialAudioSec * 1000;
      this._lastKnownTimeSec = initialAudioSec;
      this._attemptPlay({ syncFromElapsed: initialAudioSec > 0.15 });
      this._startSyncLoop();
    };
    if (remainingLeadMs <= 0) startPlayback();
    else this._startDelayTimer = setTimeout(startPlayback, remainingLeadMs);
  }

  _finishCurrentStage() {
    if (!this.isPlaying) return;
    if (this._rafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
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

    const nextIdx = this._activeStageIdx + 1;
    const stages = this._activeStages || PREWAVE_BRIEFING_STAGES;
    if (nextIdx < stages.length) {
      this._beginStage(nextIdx);
    } else {
      this.stop();
    }
  }

  skip() {
    if (!this.isPlaying) return;
    this.stop({ silent: false });
  }

  stop({ silent = false } = {}) {
    const prevCallbacks = this._callbacks;
    this.isPlaying = false;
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

    for (const key of ['overwatch', 'squad']) {
      const a = this.audios[key];
      if (!a) continue;
      if (!a.paused) {
        a.pause();
      }
      a.muted = false;
      try {
        a.currentTime = 0;
      } catch (_) {}
    }
    this._activeStageIdx = 0;
    this._activeStages = PREWAVE_BRIEFING_STAGES;
    this.audio = this.audios.overwatch;

    this._setSubtitle('');
    this._callbacks = null;
    if (!silent && !this._completeFired) {
      this._completeFired = true;
      prevCallbacks?.onComplete?.();
    } else if (silent) {
      this._completeFired = true;
    }
  }

  _setSpeaker(speaker) {
    const stage = this._getStage();
    const safeSpeaker = speaker || stage.defaultSpeaker;
    if (safeSpeaker === this._lastSpeakerText) return;
    this._lastSpeakerText = safeSpeaker;
    this._callbacks?.onSpeakerChange?.(safeSpeaker);
  }

  _setSubtitle(text) {
    const safeText = text || '';
    if (safeText === this._lastCueText) return;
    this._lastCueText = safeText;
    this._callbacks?.onSubtitleChange?.(safeText);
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

      const stage = this._getStage();
      const cues = stage.cues;
      const t = this._getCurrentSpeechTimeSec();
      let activeText = '';
      let activeSpeaker = stage.defaultSpeaker;
      for (let i = 0; i < cues.length; i++) {
        const cue = cues[i];
        if (t >= cue.start && t <= cue.end) {
          activeText = cue.text;
          activeSpeaker = cue.speaker || stage.defaultSpeaker;
          break;
        }
      }
      if (activeText) {
        this._setSpeaker(activeSpeaker);
      }
      this._setSubtitle(activeText);

      const usingFallbackTimer = Boolean(
        this._autoplayBlocked || !this.audio || this.audio.error || this.audio.paused
      );
      if (this.audio?.ended || (usingFallbackTimer && t >= stage.endSec)) {
        this._finishCurrentStage();
        return;
      }

      if (this.isPlaying) {
        this._rafId = requestAnimationFrame(tick);
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _attemptPlay({ syncFromElapsed = false } = {}) {
    if (this.isBackgroundMuted || !this.audio || !this.isPlaying) return;
    const stage = this._getStage();
    try {
      if (this.audio.error) {
        try { this.audio.load(); } catch (_) {}
      }
      this.applyAudioVolume();
      this.audio.muted = false;
      if (syncFromElapsed && this._lastKnownTimeSec > 0.15) {
        const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : stage.endSec;
        if (this._lastKnownTimeSec < Math.max(0.5, dur - 0.35)) {
          try {
            this.audio.currentTime = this._lastKnownTimeSec;
          } catch (_) {}
        }
      }
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          this._unlockedStages[stage.key] = true;
          this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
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

export const COMBAT_MUSIC_STEMS = {
  drums: '/assets/audio/1_BATTLE_UNDER_A_BROKEN_SKY__Drums__2f0f9aa0.wav',
  bass: '/assets/audio/1_BATTLE_UNDER_A_BROKEN_SKY__Bass__55075398.wav',
  other: '/assets/audio/1_BATTLE_UNDER_A_BROKEN_SKY__Other__85968749.wav'
};

export const COMBAT_MUSIC_LOOP_CONFIG = {
  introStartSec: 0.0,
  loopStartSec: 10.0,
  loopEndSec: 58.0,
  loopCrossfadeSec: 0.04
};

export const SHADOWS_COMBAT_MUSIC_MIN_WAVE = 31;

export const COMBAT_MUSIC_TRACKS = {
  broken_sky: {
    stems: COMBAT_MUSIC_STEMS,
    stemKeys: ['drums', 'bass', 'other'],
    loop: COMBAT_MUSIC_LOOP_CONFIG
  },
  shadows: {
    stems: {
      drums: '/assets/audio/1_Shadows_(Drums).wav',
      bass: '/assets/audio/1_Shadows_(Bass).wav',
      other: '/assets/audio/1_Shadows_(Other).wav',
      vocals: '/assets/audio/1_Shadows_(Vocals).wav'
    },
    stemKeys: ['drums', 'bass', 'other', 'vocals'],
    loop: {
      introStartSec: 0.0,
      loopStartSec: 53.0,
      loopEndSec: 145.0,
      loopCrossfadeSec: 1.5
    },
    keepFullDuringIntermission: true
  }
};

export const COMBAT_MUSIC_TRACK_KEYS = ['broken_sky', 'shadows'];

export const COMBAT_MUSIC_THRESHOLDS = {
  drumsMinEnemies: 1,
  bassMinEnemies: 6,
  otherMinEnemies: 11
};

export const COMBAT_MUSIC_IDLE_DRUMS_VOLUME = 0.4;

export class CombatMusicManager {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.trackStates = {};

    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const trackKey = COMBAT_MUSIC_TRACK_KEYS[i];
      const stemKeys = COMBAT_MUSIC_TRACKS[trackKey].stemKeys;
      const stemGains = {};
      const stemBuffers = {};
      const stemSources = {};
      const currentVolumes = {};
      const targetVolumes = {};
      for (let j = 0; j < stemKeys.length; j++) {
        const sk = stemKeys[j];
        stemGains[sk] = null;
        stemBuffers[sk] = null;
        stemSources[sk] = null;
        currentVolumes[sk] = 0;
        targetVolumes[sk] = 0;
      }
      this.trackStates[trackKey] = {
        key: trackKey,
        stemKeys,
        stemGains,
        stemBuffers,
        stemSources,
        currentVolumes,
        targetVolumes,
        isPlayingNodes: false,
        loadPromise: null,
        buffersReady: false,
        loadFailed: false,
        loadRetryCount: 0,
        nextLoadRetryAt: 0
      };
    }

    this.activeTrackKey = 'broken_sky';
    this.waveNumber = 1;
    this.musicVolume = 1.0;
    this.headroomScale = 1.0;
    this.bossDuckFactor = 1.0;

    this.isActive = false;
    this.isSuppressed = false;
    this.enemyCount = 0;
    this.isBackgroundMuted = false;
    this._audioUnlocked = false;
    this._pendingUnlock = false;
    this._resumePromise = null;
    this._rafId = null;
    this._lastTickTime = 0;

    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  get stemGains() {
    return this.trackStates[this.activeTrackKey]?.stemGains || {};
  }

  get stemBuffers() {
    return this.trackStates[this.activeTrackKey]?.stemBuffers || {};
  }

  get currentVolumes() {
    return this.trackStates[this.activeTrackKey]?.currentVolumes || {};
  }

  get targetVolumes() {
    return this.trackStates[this.activeTrackKey]?.targetVolumes || {};
  }

  get isPlayingNodes() {
    return COMBAT_MUSIC_TRACK_KEYS.some((tk) => this.trackStates[tk].isPlayingNodes);
  }

  _ensureContext() {
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === 'undefined') return null;
    const AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxCtor) return null;

    const ctx = new AudioCtxCtor();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    this.audioCtx = ctx;
    this.masterGain = masterGain;

    if (typeof ctx.addEventListener === 'function') {
      ctx.addEventListener('statechange', () => {
        if (ctx.state === 'running') {
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          if (this.isActive && !this.isBackgroundMuted && this.musicVolume > 0) {
            const cur = this.trackStates[this.activeTrackKey];
            if (cur?.buffersReady && !cur.isPlayingNodes) {
              this._ensureNodesStarted(this.activeTrackKey);
            }
            this._applyGains();
            this._startFadeLoop();
          }
        } else if (this.isActive && !this.isBackgroundMuted && this.musicVolume > 0) {
          this._attachUnlockListeners();
        }
      });
    }

    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const track = this.trackStates[COMBAT_MUSIC_TRACK_KEYS[i]];
      for (let j = 0; j < track.stemKeys.length; j++) {
        const key = track.stemKeys[j];
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0;
        gainNode.connect(masterGain);
        track.stemGains[key] = gainNode;
      }
    }
    return ctx;
  }

  _bakeLoopCrossfade(buffer, loopCfg = COMBAT_MUSIC_LOOP_CONFIG) {
    if (!buffer || !Number.isFinite(buffer.sampleRate)) return buffer;
    const sr = buffer.sampleRate;
    const startIdx = Math.floor(loopCfg.loopStartSec * sr);
    const endIdx = Math.min(buffer.length, Math.floor(loopCfg.loopEndSec * sr));
    const fadeSamples = Math.floor(loopCfg.loopCrossfadeSec * sr);
    if (fadeSamples <= 8 || endIdx <= startIdx + fadeSamples) {
      return buffer;
    }

    const canOverlapLead = startIdx >= fadeSamples;
    const leadInSamples = Math.min(Math.floor(0.008 * sr), Math.floor(fadeSamples * 0.5));

    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      if (canOverlapLead) {
        for (let k = 0; k < fadeSamples; k++) {
          const t = k / fadeSamples;
          const fadeOut = Math.cos(t * Math.PI * 0.5);
          const fadeIn = Math.sin(t * Math.PI * 0.5);
          const tailIdx = endIdx - fadeSamples + k;
          const leadIdx = startIdx - fadeSamples + k;
          data[tailIdx] = data[tailIdx] * fadeOut + data[leadIdx] * fadeIn;
        }
      } else {
        for (let k = 0; k < fadeSamples; k++) {
          const t = k / fadeSamples;
          const fadeOut = Math.cos(t * Math.PI * 0.5);
          const tailIdx = endIdx - fadeSamples + k;
          data[tailIdx] *= fadeOut;
        }
        for (let k = 0; k < leadInSamples; k++) {
          const t = k / leadInSamples;
          data[startIdx + k] *= Math.sin(t * Math.PI * 0.5);
        }
      }
    }
    return buffer;
  }

  _preloadTrack(trackKey = this.activeTrackKey) {
    const cfg = COMBAT_MUSIC_TRACKS[trackKey];
    const track = this.trackStates[trackKey];
    if (!cfg || !track) return null;
    if (track.buffersReady) return track.loadPromise;
    if (track.loadPromise) return track.loadPromise;
    if (track.loadFailed) {
      if (Date.now() < track.nextLoadRetryAt) {
        return null;
      }
      track.loadFailed = false;
    }

    const ctx = this._ensureContext();
    if (!ctx || typeof fetch === 'undefined') return null;

    track.loadPromise = (async () => {
      for (const key of cfg.stemKeys) {
        if (track.stemBuffers[key]) continue;
        const res = await fetch(cfg.stems[key]);
        if (!res.ok) {
          throw new Error(`Failed to load combat stem ${trackKey}/${key}: ${res.status}`);
        }
        const arrayBuf = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        track.stemBuffers[key] = this._bakeLoopCrossfade(decoded, cfg.loop);
      }
    })().then(() => {
      track.buffersReady = true;
      track.loadFailed = false;
      track.loadRetryCount = 0;
      track.nextLoadRetryAt = 0;
      if (this.isActive && !this.isBackgroundMuted && this.activeTrackKey === trackKey) {
        this._ensureNodesStarted(trackKey);
        this._startFadeLoop();
      }
    }).catch((err) => {
      console.warn(`[CombatMusic] Could not load combat music stems for ${trackKey}:`, err);
      const retryDelayMs = Math.min(30000, 3000 * Math.pow(2, Math.min(4, track.loadRetryCount)));
      track.loadRetryCount += 1;
      track.nextLoadRetryAt = Date.now() + retryDelayMs;
      track.loadFailed = true;
      track.loadPromise = null;
    });

    return track.loadPromise;
  }

  preload(trackKey = this.activeTrackKey) {
    return this._preloadTrack(trackKey);
  }

  unlock() {
    if (this.isBackgroundMuted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      this._audioUnlocked = true;
      this._removeUnlockListeners();
      const activeTrack = this.trackStates[this.activeTrackKey];
      if (this.isActive && activeTrack?.buffersReady && !activeTrack.isPlayingNodes) {
        this._ensureNodesStarted(this.activeTrackKey);
      }
      return;
    }
    if (this._resumePromise) return;
    try {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        this._resumePromise = p.then(() => {
          this._resumePromise = null;
          if (this.isBackgroundMuted) {
            try { ctx.suspend()?.catch?.(() => {}); } catch (_) {}
            return;
          }
          if (this.audioCtx && this.audioCtx.state === 'running') {
            this._audioUnlocked = true;
            this._removeUnlockListeners();
            if (this.isActive) {
              this._ensureNodesStarted(this.activeTrackKey);
              this._startFadeLoop();
            }
          } else {
            this._attachUnlockListeners();
          }
        }).catch(() => {
          this._resumePromise = null;
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      this._resumePromise = null;
      this._attachUnlockListeners();
    }
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;

    const ctx = this.audioCtx;
    if (nextMuted) {
      this._stopFadeLoop();
      this._removeUnlockListeners();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        try {
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0, now);
        } catch (_) {}
        this.masterGain.gain.value = 0;
      }
      if (ctx && ctx.state === 'running') {
        try {
          const p = ctx.suspend();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
      return;
    }

    const activeTrack = this.trackStates[this.activeTrackKey];
    if (ctx && (this.isActive || this._hasAudibleCurrent())) {
      if (ctx.state !== 'running') {
        this.unlock();
      } else if (this.isActive && activeTrack?.buffersReady && !activeTrack.isPlayingNodes) {
        this._ensureNodesStarted(this.activeTrackKey);
      }
    }
    this._applyGains();
    if (this._needsFadeStep() || (!this.isActive && (this.isPlayingNodes || this._hasAudibleCurrent()))) {
      this._startFadeLoop();
    }
  }

  setMusicVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.musicVolume = Math.max(0, Math.min(1, num));
    this._applyGains();
    if (!this.isBackgroundMuted && this.isActive && this.musicVolume > 0) {
      const activeTrack = this.trackStates[this.activeTrackKey];
      if (activeTrack && !activeTrack.buffersReady && !activeTrack.loadPromise) {
        this._preloadTrack(this.activeTrackKey);
      }
      if (this.audioCtx && this.audioCtx.state !== 'running') {
        this.unlock();
      } else if (activeTrack?.buffersReady && !activeTrack.isPlayingNodes) {
        this._ensureNodesStarted(this.activeTrackKey);
      }
      if (this._needsFadeStep()) {
        this._startFadeLoop();
      }
    }
  }

  _hasAudibleTrack(trackKey) {
    const track = this.trackStates[trackKey];
    if (!track) return false;
    for (let j = 0; j < track.stemKeys.length; j++) {
      if (track.currentVolumes[track.stemKeys[j]] > 0.001) return true;
    }
    return false;
  }

  _hasAudibleCurrent() {
    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      if (this._hasAudibleTrack(COMBAT_MUSIC_TRACK_KEYS[i])) return true;
    }
    return false;
  }

  _needsFadeStep() {
    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const track = this.trackStates[COMBAT_MUSIC_TRACK_KEYS[i]];
      for (let j = 0; j < track.stemKeys.length; j++) {
        const key = track.stemKeys[j];
        if (Math.abs(track.currentVolumes[key] - track.targetVolumes[key]) > 0.001) {
          return true;
        }
      }
    }
    return false;
  }

  setCombatState({ active = false, enemyCount = 0, waveNumber = this.waveNumber, suppressed = false, bossDuckFactor = 1.0 } = {}) {
    const safeCount = Math.max(0, Math.floor(Number(enemyCount) || 0));
    const safeWave = Math.max(1, Math.floor(Number(waveNumber) || 1));
    const safeDuck = Math.max(0, Math.min(1, Number.isFinite(bossDuckFactor) ? bossDuckFactor : 1.0));
    const duckChanged = Math.abs(safeDuck - this.bossDuckFactor) > 0.002;
    const desiredTrackKey = safeWave >= SHADOWS_COMBAT_MUSIC_MIN_WAVE ? 'shadows' : 'broken_sky';

    const wasActive = this.isActive;
    this.isActive = Boolean(active);
    this.isSuppressed = Boolean(suppressed);
    this.enemyCount = safeCount;
    this.waveNumber = safeWave;
    this.bossDuckFactor = safeDuck;
    this.activeTrackKey = desiredTrackKey;

    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const trackKey = COMBAT_MUSIC_TRACK_KEYS[i];
      const track = this.trackStates[trackKey];
      const isSelected = trackKey === desiredTrackKey;

      if (!this.isActive || this.isSuppressed || !isSelected) {
        for (let j = 0; j < track.stemKeys.length; j++) {
          track.targetVolumes[track.stemKeys[j]] = 0;
        }
      } else if (safeCount < COMBAT_MUSIC_THRESHOLDS.drumsMinEnemies) {
        const keepFull = Boolean(COMBAT_MUSIC_TRACKS[trackKey]?.keepFullDuringIntermission);
        for (let j = 0; j < track.stemKeys.length; j++) {
          const sk = track.stemKeys[j];
          track.targetVolumes[sk] = keepFull
            ? 1
            : (sk === 'drums' ? COMBAT_MUSIC_IDLE_DRUMS_VOLUME : 0);
        }
      } else {
        const highIntensity = safeCount >= COMBAT_MUSIC_THRESHOLDS.otherMinEnemies ? 1 : 0;
        track.targetVolumes.drums = 1;
        track.targetVolumes.bass = safeCount >= COMBAT_MUSIC_THRESHOLDS.bassMinEnemies ? 1 : 0;
        track.targetVolumes.other = highIntensity;
        if (Object.prototype.hasOwnProperty.call(track.targetVolumes, 'vocals')) {
          track.targetVolumes.vocals = highIntensity;
        }
      }
    }

    if (this.isActive) {
      const activeTrack = this.trackStates[desiredTrackKey];
      if (!wasActive && activeTrack.loadFailed) {
        activeTrack.loadFailed = false;
        activeTrack.nextLoadRetryAt = 0;
      }
      // Preload during active runs (including Overwatch briefing) when music is unmuted and audible
      if (!this.isBackgroundMuted && this.musicVolume > 0 && !activeTrack.buffersReady && !activeTrack.loadPromise) {
        this._preloadTrack(desiredTrackKey);
      }
      // Quietly pre-warm Shadows right before Wave 31 so the transition feels seamless
      if (
        !this.isSuppressed &&
        !this.isBackgroundMuted &&
        this.musicVolume > 0 &&
        safeWave === SHADOWS_COMBAT_MUSIC_MIN_WAVE - 1 &&
        this.trackStates.broken_sky.buffersReady &&
        !this.trackStates.shadows.buffersReady &&
        !this.trackStates.shadows.loadPromise
      ) {
        this._preloadTrack('shadows');
      }
      if (!this.isBackgroundMuted && !this.isSuppressed && this.musicVolume > 0 && activeTrack.buffersReady && !activeTrack.isPlayingNodes) {
        this._ensureNodesStarted(desiredTrackKey);
      }
    }

    if (duckChanged) {
      this._applyGains();
    }

    if (!this.isBackgroundMuted && (this._needsFadeStep() || (!this.isActive && (this.isPlayingNodes || this._hasAudibleCurrent())))) {
      this._startFadeLoop();
    }
  }

  stop({ immediate = false } = {}) {
    this.isActive = false;
    this.isSuppressed = false;
    this.enemyCount = 0;
    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const track = this.trackStates[COMBAT_MUSIC_TRACK_KEYS[i]];
      for (let j = 0; j < track.stemKeys.length; j++) {
        track.targetVolumes[track.stemKeys[j]] = 0;
      }
    }
    this._removeUnlockListeners();

    if (immediate || !this.isPlayingNodes) {
      for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
        const trackKey = COMBAT_MUSIC_TRACK_KEYS[i];
        const track = this.trackStates[trackKey];
        for (let j = 0; j < track.stemKeys.length; j++) {
          track.currentVolumes[track.stemKeys[j]] = 0;
        }
        this._stopNodes(trackKey);
      }
      this._applyGains();
      this._stopFadeLoop();
      return;
    }

    if (!this.isBackgroundMuted) {
      this._startFadeLoop();
    }
  }

  _ensureNodesStarted(trackKey = this.activeTrackKey) {
    const cfg = COMBAT_MUSIC_TRACKS[trackKey];
    const track = this.trackStates[trackKey];
    if (!cfg || !track || this.isBackgroundMuted || this.isSuppressed || this.musicVolume <= 0 || track.isPlayingNodes || !track.buffersReady) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      this._attachUnlockListeners();
      if (!this._resumePromise) {
        this.unlock();
      }
      // Wait until AudioContext is actually running before starting buffer nodes on a live clock
      return;
    }
    this._audioUnlocked = true;
    this._removeUnlockListeners();

    const startOffset = cfg.loop.introStartSec;
    const startAt = ctx.currentTime + 0.04;

    for (let i = 0; i < cfg.stemKeys.length; i++) {
      const key = cfg.stemKeys[i];
      const buffer = track.stemBuffers[key];
      const gainNode = track.stemGains[key];
      if (!buffer || !gainNode) continue;

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.loopStart = Math.min(cfg.loop.loopStartSec, Math.max(0, buffer.duration - 0.1));
      src.loopEnd = Math.min(cfg.loop.loopEndSec, buffer.duration);
      src.connect(gainNode);
      try {
        src.start(startAt, Math.min(startOffset, Math.max(0, buffer.duration - 0.1)));
      } catch (_) {
        src.start(startAt);
      }
      track.stemSources[key] = src;
    }

    track.isPlayingNodes = true;
    this._applyGains();
  }

  _stopNodes(trackKey = null) {
    const keys = trackKey ? [trackKey] : COMBAT_MUSIC_TRACK_KEYS;
    for (let i = 0; i < keys.length; i++) {
      const track = this.trackStates[keys[i]];
      if (!track) continue;
      for (let j = 0; j < track.stemKeys.length; j++) {
        const key = track.stemKeys[j];
        const src = track.stemSources[key];
        track.stemSources[key] = null;
        if (!src) continue;
        try {
          src.stop();
        } catch (_) {}
        try {
          src.disconnect();
        } catch (_) {}
      }
      track.isPlayingNodes = false;
    }
  }

  _applyGains() {
    const ctx = this.audioCtx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const masterLevel = this.isBackgroundMuted
      ? 0
      : Math.max(0, Math.min(1, this.musicVolume * this.headroomScale * this.bossDuckFactor));
    try {
      if (this.isBackgroundMuted) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0, now);
      } else {
        this.masterGain.gain.setTargetAtTime(masterLevel, now, 0.035);
      }
    } catch (_) {
      this.masterGain.gain.value = masterLevel;
    }

    for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
      const track = this.trackStates[COMBAT_MUSIC_TRACK_KEYS[i]];
      for (let j = 0; j < track.stemKeys.length; j++) {
        const key = track.stemKeys[j];
        const gainNode = track.stemGains[key];
        if (!gainNode) continue;
        const linear = Math.max(0, Math.min(1, track.currentVolumes[key] || 0));
        const shaped = linear <= 0.0005 ? 0 : Math.pow(linear, 1.35);
        try {
          gainNode.gain.setTargetAtTime(shaped, now, 0.035);
        } catch (_) {
          gainNode.gain.value = shaped;
        }
      }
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
    this.unlock();
  }

  _startFadeLoop() {
    if (this.isBackgroundMuted || this._rafId || typeof requestAnimationFrame === 'undefined') return;
    this._lastTickTime = performance.now();
    const tick = (now) => {
      this._rafId = null;
      if (this.isBackgroundMuted) return;
      const dt = Math.min(0.1, Math.max(0.001, (now - this._lastTickTime) / 1000));
      this._lastTickTime = now;

      const activeTrack = this.trackStates[this.activeTrackKey];
      if (this.isActive && activeTrack?.buffersReady && !activeTrack.isPlayingNodes) {
        this._ensureNodesStarted(this.activeTrackKey);
      }

      const fadeInSec = 1.15;
      const fadeOutSec = this.isSuppressed ? 1.45 : 2.35;
      let anyChanging = false;

      for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
        const track = this.trackStates[COMBAT_MUSIC_TRACK_KEYS[i]];
        for (let j = 0; j < track.stemKeys.length; j++) {
          const key = track.stemKeys[j];
          const cur = track.currentVolumes[key];
          const target = track.targetVolumes[key];
          if (cur < target) {
            const next = Math.min(target, cur + dt / fadeInSec);
            track.currentVolumes[key] = next;
            if (Math.abs(next - target) > 0.001) anyChanging = true;
          } else if (cur > target) {
            const next = Math.max(target, cur - dt / fadeOutSec);
            track.currentVolumes[key] = next;
            if (Math.abs(next - target) > 0.001) anyChanging = true;
          }
        }
      }

      this._applyGains();

      // Stop inactive tracks once fully faded out so we don't keep unused stems decoding/mixing
      for (let i = 0; i < COMBAT_MUSIC_TRACK_KEYS.length; i++) {
        const tk = COMBAT_MUSIC_TRACK_KEYS[i];
        const track = this.trackStates[tk];
        const shouldStopTrack = (!this.isActive || tk !== this.activeTrackKey) && !this._hasAudibleTrack(tk);
        if (shouldStopTrack && track.isPlayingNodes) {
          this._stopNodes(tk);
        }
      }

      const hasAudible = this._hasAudibleCurrent();
      if (!this.isActive && !hasAudible) {
        return;
      }

      if (anyChanging || (!this.isActive && hasAudible)) {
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

export const MAIN_MENU_MUSIC_URL = '/assets/audio/The_Last_Pale_Light_a169aaad.mp3';

export class MenuMusicManager {
  constructor() {
    this.decks = [];
    this.audio = null;
    this.activeDeckIdx = 0;
    this.gains = [1, 0];
    this.isCrossfading = false;
    this.crossfadeElapsed = 0;

    this.musicVolume = 1.0;
    this.headroomScale = 1.0;
    this.shouldPlay = false;

    this.fadeFactor = 0;
    this.targetFade = 0;
    this.fadeDuration = 0.35;

    this.isBackgroundMuted = false;
    this._rafId = null;
    this._lastTickTime = 0;
    this._pendingUnlock = false;
    this._audioUnlocked = false;
    this._primingPromise = null;

    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  _seekAudio(audio, targetSec) {
    if (!audio) return;
    const safeSec = Math.max(0, Number(targetSec) || 0);
    audio._pendingSeekSec = (audio.readyState < 1 && safeSec > 0.01) ? safeSec : null;
    try {
      audio.currentTime = safeSec;
    } catch (_) {
      audio._pendingSeekSec = safeSec;
    }
  }

  _createDeck(deckIdx) {
    const audio = new Audio(MAIN_MENU_MUSIC_URL);
    audio.loop = false;
    audio.preload = deckIdx === 0 ? 'auto' : 'none';
    audio.volume = 0;
    audio._pendingSeekSec = null;
    audio._playInFlight = false;
    audio._errorRetryUsed = false;
    audio._preWarmed = false;
    audio.addEventListener('loadedmetadata', () => {
      if (audio._pendingSeekSec !== null) {
        const target = audio._pendingSeekSec;
        audio._pendingSeekSec = null;
        try { audio.currentTime = target; } catch (_) {}
      }
    });
    audio.addEventListener('playing', () => {
      audio._errorRetryUsed = false;
    });
    audio.addEventListener('error', () => {
      audio._playInFlight = false;
      audio._pendingSeekSec = null;
      if (
        this.shouldPlay &&
        !this.isBackgroundMuted &&
        this.musicVolume > 0 &&
        this.audio === audio &&
        !audio._errorRetryUsed
      ) {
        audio._errorRetryUsed = true;
        try { audio.load(); } catch (_) {}
        this._attemptPlay();
      }
    });
    audio.addEventListener('timeupdate', () => {
      if (this.shouldPlay) {
        this._updateLoop(0);
      }
    });
    audio.addEventListener('ended', () => {
      this._handleDeckEnded(deckIdx);
    });
    return audio;
  }

  _ensureDecks() {
    if (this.decks.length === 2) return this.decks;
    if (typeof Audio === 'undefined') return null;
    this.decks = [this._createDeck(0), this._createDeck(1)];
    this.audio = this.decks[this.activeDeckIdx] || this.decks[0];
    return this.decks;
  }

  _getLoopConfig() {
    const activeAudio = this.decks[this.activeDeckIdx] || null;
    const dur = activeAudio && Number.isFinite(activeAudio.duration) ? activeAudio.duration : 0;
    const baseLoopStart = 16.08;
    const baseLoopEnd = 145.28;
    const baseCrossfade = 1.2;

    if (dur <= 12) {
      return {
        initialStartSec: 0.16,
        loopStartSec: baseLoopStart,
        loopEndSec: baseLoopEnd,
        crossfadeSec: baseCrossfade
      };
    }

    const loopEndSec = Math.min(baseLoopEnd, Math.max(20, dur - 0.5));
    const loopStartSec = Math.max(0, Math.min(baseLoopStart, Math.max(0, loopEndSec - 4)));
    const crossfadeSec = Math.max(0.25, Math.min(baseCrossfade, Math.max(0.5, (loopEndSec - loopStartSec) * 0.25)));
    return {
      initialStartSec: 0.16,
      loopStartSec,
      loopEndSec,
      crossfadeSec
    };
  }

  _handleDeckEnded(deckIdx) {
    if (!this.shouldPlay || this.activeDeckIdx !== deckIdx) return;
    const decks = this.decks;
    if (decks.length < 2) return;

    const loopCfg = this._getLoopConfig();
    const audio = decks[deckIdx];
    const standbyIdx = 1 - deckIdx;
    const standby = decks[standbyIdx];

    if (this.isCrossfading && standby && !standby.paused) {
      this._finishCrossfade();
      return;
    }

    this._seekAudio(audio, loopCfg.loopStartSec);
    this.gains[deckIdx] = 1;
    this.gains[standbyIdx] = 0;
    this.isCrossfading = false;
    this.crossfadeElapsed = 0;
    this.applyAudioVolume();
    this._attemptPlay();
  }

  _finishCrossfade() {
    const oldIdx = this.activeDeckIdx;
    const newIdx = 1 - oldIdx;
    const oldDeck = this.decks[oldIdx];
    const newDeck = this.decks[newIdx];
    const loopCfg = this._getLoopConfig();

    if (oldDeck) {
      oldDeck.volume = 0;
      oldDeck._preWarmed = false;
      if (!oldDeck.paused) oldDeck.pause();
      this._seekAudio(oldDeck, loopCfg.loopStartSec);
    }

    this.activeDeckIdx = newIdx;
    this.gains[newIdx] = 1;
    this.gains[oldIdx] = 0;
    this.isCrossfading = false;
    this.crossfadeElapsed = 0;
    if (newDeck) {
      this.audio = newDeck;
    }
    this.applyAudioVolume();
  }

  _updateLoop(dt = 0) {
    if (!this.shouldPlay || this.decks.length < 2) return;
    const activeIdx = this.activeDeckIdx;
    const standbyIdx = 1 - activeIdx;
    const activeDeck = this.decks[activeIdx];
    const standbyDeck = this.decks[standbyIdx];
    if (!activeDeck || activeDeck.paused) return;

    const loopCfg = this._getLoopConfig();
    if (loopCfg.loopEndSec <= loopCfg.loopStartSec + 1) return;

    const curTime = activeDeck.currentTime || 0;
    const crossfadeTriggerSec = loopCfg.loopEndSec - loopCfg.crossfadeSec;

    if (!this.isCrossfading && curTime >= Math.max(0, crossfadeTriggerSec - 12) && standbyDeck && !standbyDeck._preWarmed) {
      standbyDeck._preWarmed = true;
      standbyDeck.preload = 'auto';
      this._seekAudio(standbyDeck, loopCfg.loopStartSec);
    }

    if (!this.isCrossfading) {
      if (curTime < crossfadeTriggerSec) return;

      this.isCrossfading = true;
      this.crossfadeElapsed = 0;
      if (standbyDeck && !this.isBackgroundMuted) {
        if (Math.abs((standbyDeck.currentTime || 0) - loopCfg.loopStartSec) > 0.25) {
          this._seekAudio(standbyDeck, loopCfg.loopStartSec);
        }
        standbyDeck.muted = false;
        standbyDeck.volume = 0;
        if (!standbyDeck._playInFlight) {
          try {
            const p = standbyDeck.play();
            if (p && typeof p.then === 'function') {
              standbyDeck._playInFlight = true;
              p.then(() => {
                standbyDeck._playInFlight = false;
                if (this.isBackgroundMuted || !this.shouldPlay || this.activeDeckIdx !== activeIdx || !this.isCrossfading) {
                  if (this.activeDeckIdx !== standbyIdx && !standbyDeck.paused) {
                    try { standbyDeck.pause(); } catch (_) {}
                  }
                }
              }).catch(() => {
                standbyDeck._playInFlight = false;
              });
            }
          } catch (_) {
            standbyDeck._playInFlight = false;
          }
        }
      }
    }

    const standbyReady = Boolean(
      standbyDeck &&
      !standbyDeck.paused &&
      !standbyDeck.ended &&
      (standbyDeck.readyState === undefined || standbyDeck.readyState >= 2) &&
      (standbyDeck.currentTime || 0) >= Math.max(0, loopCfg.loopStartSec - 0.15)
    );
    if (!standbyReady) {
      if (curTime >= loopCfg.loopEndSec) {
        if (standbyDeck && !standbyDeck.paused) {
          try { standbyDeck.pause(); } catch (_) {}
        }
        this._seekAudio(activeDeck, loopCfg.loopStartSec);
        this.isCrossfading = false;
        this.crossfadeElapsed = 0;
        this.gains[activeIdx] = 1;
        this.gains[standbyIdx] = 0;
        this.applyAudioVolume();
      }
      return;
    }

    this.crossfadeElapsed += dt;
    const rawProgress = Math.max(0, Math.min(1, this.crossfadeElapsed / loopCfg.crossfadeSec));
    if (rawProgress >= 1 || curTime >= loopCfg.loopEndSec) {
      this._finishCrossfade();
      return;
    }

    this.gains[activeIdx] = Math.cos(rawProgress * Math.PI * 0.5);
    this.gains[standbyIdx] = Math.sin(rawProgress * Math.PI * 0.5);
    this.applyAudioVolume();
  }

  unlock() {
    if (this.isBackgroundMuted) return;
    const decks = this._ensureDecks();
    const audio = decks ? decks[this.activeDeckIdx] : null;
    if (!audio) return;

    if (this.shouldPlay) {
      if (!audio.paused) {
        this._audioUnlocked = true;
        this._removeUnlockListeners();
        audio.muted = false;
        this.applyAudioVolume();
        this._startFadeLoop();
      } else {
        this._attemptPlay();
      }
      return;
    }

    if (this._audioUnlocked || this._primingPromise) return;
    try {
      const wasMuted = audio.muted;
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromise = p.then(() => {
          this._primingPromise = null;
          this._audioUnlocked = true;
          if (!this.shouldPlay || this.isBackgroundMuted) {
            if (!audio.paused) audio.pause();
            if (!this.shouldPlay) {
              try { audio.currentTime = 0; } catch (_) {}
            }
            audio.muted = this.isBackgroundMuted ? true : wasMuted;
          } else {
            audio.muted = false;
            this.applyAudioVolume();
            this._startFadeLoop();
          }
        }).catch(() => {
          this._primingPromise = null;
          audio.muted = this.isBackgroundMuted ? true : (this.shouldPlay ? false : wasMuted);
        });
      } else {
        this._audioUnlocked = true;
        if (!this.shouldPlay || this.isBackgroundMuted) {
          if (!audio.paused) audio.pause();
          if (!this.shouldPlay) {
            try { audio.currentTime = 0; } catch (_) {}
          }
          audio.muted = this.isBackgroundMuted ? true : wasMuted;
        } else {
          audio.muted = false;
          this.applyAudioVolume();
          this._startFadeLoop();
        }
      }
    } catch (_) {
      this._primingPromise = null;
    }
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;

    if (nextMuted) {
      this._stopFadeLoop();
      this._removeUnlockListeners();
      for (let i = 0; i < this.decks.length; i++) {
        const deck = this.decks[i];
        if (!deck) continue;
        deck.muted = true;
        deck.volume = 0;
        if (!deck.paused) {
          try { deck.pause(); } catch (_) {}
        }
      }
      return;
    }

    if (!this.shouldPlay) {
      if (this.targetFade === 0 && this.fadeFactor > 0) {
        this.fadeFactor = 0;
        this._pauseAllDecks();
      }
      this.applyAudioVolume();
      return;
    }

    for (let i = 0; i < this.decks.length; i++) {
      const deck = this.decks[i];
      if (!deck) continue;
      deck.muted = false;
    }
    this.applyAudioVolume();
    const activeDeck = this.decks[this.activeDeckIdx] || this.audio;
    if (activeDeck) {
      this.audio = activeDeck;
      if (this.musicVolume > 0 && activeDeck.paused) {
        this._attemptPlay();
      }
    }
    if (this.isCrossfading) {
      const standby = this.decks[1 - this.activeDeckIdx];
      if (standby && standby.paused && this.musicVolume > 0) {
        try {
          const p = standby.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
    }
    this._startFadeLoop();
  }

  setMusicVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.musicVolume = Math.max(0, Math.min(1, num));
    this.applyAudioVolume();
    if (!this.isBackgroundMuted && this.shouldPlay && this.musicVolume > 0 && this.audio && this.audio.paused) {
      this._attemptPlay();
    }
  }

  applyAudioVolume() {
    if (this.isBackgroundMuted) {
      for (let i = 0; i < this.decks.length; i++) {
        const deck = this.decks[i];
        if (!deck) continue;
        deck.muted = true;
        deck.volume = 0;
      }
      return;
    }
    const curvedFade = (this.targetFade === 0 && !this.shouldPlay)
      ? Math.pow(Math.max(0, this.fadeFactor), 1.45)
      : this.fadeFactor;
    const baseEffective = Math.max(0, Math.min(1, this.musicVolume * this.headroomScale * curvedFade));
    for (let i = 0; i < this.decks.length; i++) {
      const deck = this.decks[i];
      if (!deck) continue;
      const gain = this.gains[i] ?? 0;
      deck.muted = false;
      deck.volume = Math.max(0, Math.min(1, baseEffective * gain));
    }
  }

  startMenuMusic({ restart = false, fadeDuration = 0.35 } = {}) {
    const decks = this._ensureDecks();
    if (!decks) return;

    const wasPlaying = this.shouldPlay;
    this.shouldPlay = true;

    let audio = decks[this.activeDeckIdx] || decks[0];
    const loopCfg = this._getLoopConfig();
    if (restart || (!wasPlaying && audio.paused && this.fadeFactor <= 0.005)) {
      this.isCrossfading = false;
      this.crossfadeElapsed = 0;
      this.activeDeckIdx = 0;
      this.gains[0] = 1;
      this.gains[1] = 0;
      const standby = decks[1];
      if (standby) {
        standby._preWarmed = false;
        standby.volume = 0;
        if (!standby.paused) standby.pause();
        this._seekAudio(standby, loopCfg.loopStartSec);
      }
      audio = decks[0];
      this._seekAudio(audio, loopCfg.initialStartSec);
      this.fadeFactor = 0;
    }

    this.audio = audio;
    this.targetFade = 1;
    this.fadeDuration = Math.max(0.15, Number(fadeDuration) || 0.35);
    this.applyAudioVolume();
    if (!this.isBackgroundMuted) {
      this._startFadeLoop();
      if (this.musicVolume > 0 && audio.paused) {
        this._attemptPlay();
      }
    }
  }

  stopMenuMusic({ immediate = false, fadeDuration = 1.0 } = {}) {
    this.shouldPlay = false;
    this._removeUnlockListeners();

    if (!this.audio || immediate || this.fadeFactor <= 0.005) {
      this.fadeFactor = 0;
      this.targetFade = 0;
      this._stopFadeLoop();
      this._pauseAllDecks();
      return;
    }

    this.targetFade = 0;
    this.fadeDuration = Math.max(0.15, Number(fadeDuration) || 1.0);
    this._startFadeLoop();
  }

  _pauseAllDecks() {
    this.isCrossfading = false;
    this.crossfadeElapsed = 0;
    this.activeDeckIdx = 0;
    this.gains[0] = 1;
    this.gains[1] = 0;
    for (let i = 0; i < this.decks.length; i++) {
      const deck = this.decks[i];
      if (!deck) continue;
      deck.volume = 0;
      if (!deck.paused) deck.pause();
      try {
        deck.currentTime = 0;
      } catch (_) {}
    }
    if (this.decks[0]) {
      this.audio = this.decks[0];
    }
  }

  _attemptPlay() {
    const audio = this.audio;
    if (this.isBackgroundMuted || !audio || !this.shouldPlay || this.musicVolume <= 0) return;
    if (audio._playInFlight) return;
    try {
      if (audio.error) {
        try { audio.load(); } catch (_) {}
      }
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        audio._playInFlight = true;
        playPromise.then(() => {
          audio._playInFlight = false;
          if (this.isBackgroundMuted || !this.shouldPlay || this.audio !== audio) {
            if (!audio.paused) {
              try { audio.pause(); } catch (_) {}
            }
            if (this.isBackgroundMuted || !this.shouldPlay) {
              audio.muted = true;
              audio.volume = 0;
            }
            return;
          }
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          this.applyAudioVolume();
          this._startFadeLoop();
        }).catch((err) => {
          audio._playInFlight = false;
          if (err?.name === 'AbortError' && (this.audio !== audio || !this.shouldPlay || this.isBackgroundMuted)) {
            return;
          }
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      audio._playInFlight = false;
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
    if (this.audio.paused && this.musicVolume > 0) {
      this._attemptPlay();
    } else {
      this._removeUnlockListeners();
    }
  }

  _startFadeLoop() {
    if (this.isBackgroundMuted || this._rafId || typeof requestAnimationFrame === 'undefined') return;
    this._lastTickTime = performance.now();
    const tick = (now) => {
      this._rafId = null;
      if (this.isBackgroundMuted) return;
      const dt = Math.min(0.1, Math.max(0.001, (now - this._lastTickTime) / 1000));
      this._lastTickTime = now;

      const step = dt / Math.max(0.1, this.fadeDuration);
      if (this.fadeFactor < this.targetFade) {
        this.fadeFactor = Math.min(this.targetFade, this.fadeFactor + step);
      } else if (this.fadeFactor > this.targetFade) {
        this.fadeFactor = Math.max(this.targetFade, this.fadeFactor - step);
      }

      if (this.shouldPlay) {
        this._updateLoop(dt);
      }

      this.applyAudioVolume();

      if (this.targetFade === 0 && !this.shouldPlay && this.fadeFactor <= 0.001) {
        this.fadeFactor = 0;
        this._pauseAllDecks();
        return;
      }

      if (this.shouldPlay || Math.abs(this.fadeFactor - this.targetFade) > 0.001) {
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

export const TANK_BURNING_VOICE_URLS = [
  '/assets/audio/Tank_Burning_1_c3036090.mp3',
  '/assets/audio/Tank_Burning_2_1495ed6b.mp3',
  '/assets/audio/Tank_Burning_3_b2ceaf41.mp3',
  '/assets/audio/Tank_Burning_4_d2b286e1.mp3',
  '/assets/audio/Tank_Burning_5_4d58bb6d.mp3',
  '/assets/audio/Tank_Burning_6_c0c8675d.mp3',
  '/assets/audio/Tank_Burning_7_f64bfadb.mp3',
  '/assets/audio/Tank_Burning_8_a8f9a9b5.mp3'
];

export const TANK_BURNING_VOICE_DURATIONS = [
  8.16,
  5.57,
  5.35,
  5.69,
  5.26,
  5.02,
  6.65,
  6.26
];

export const TANK_BURNING_FIRE_URL = '/assets/audio/Burning_Fire_52e783b9.mp3';

export class TankBurningAudioManager {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.sfxVolume = 0.75;
    this.isBackgroundMuted = false;
    this._audioUnlocked = false;
    this._bufferCache = new Map();
    this._bufferPromises = new Map();
    this._activeInstances = new Set();
    this.maxConcurrent = 3;
    this.baseVoiceVolume = 0.8;
    this.baseFireVolume = 0.28; // Reduced fire volume so it blends cleanly under the voice clip
    this.fireFadeInSec = 0.7;
    this.fireFadeOutSec = 1.8;
    this.attenNearDist = 200;
    this.attenFarDist = 1000;
    this._lastListenerX = null;
    this._lastListenerY = null;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.audioCtx = new AudioCtx();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = this.isBackgroundMuted ? 0 : this.sfxVolume;
        this.masterGain.connect(this.audioCtx.destination);
      } catch (_err) {
        return null;
      }
    }
    return this.audioCtx;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        this._audioUnlocked = true;
      }).catch(() => {});
    } else if (ctx.state === 'running') {
      this._audioUnlocked = true;
    }
  }

  preload() {
    if (this._preloadPromise) return this._preloadPromise;
    const ctx = this._ensureContext();
    if (!ctx) return null;
    this._preloadPromise = (async () => {
      await this._loadBuffer(TANK_BURNING_FIRE_URL);
      for (let i = 0; i < TANK_BURNING_VOICE_URLS.length; i++) {
        await this._loadBuffer(TANK_BURNING_VOICE_URLS[i]);
      }
    })().finally(() => {
      this._preloadPromise = null;
    });
    return this._preloadPromise;
  }

  _loadBuffer(url) {
    if (!url) return Promise.resolve(null);
    if (this._bufferCache.has(url)) {
      return Promise.resolve(this._bufferCache.get(url));
    }
    if (this._bufferPromises.has(url)) {
      return this._bufferPromises.get(url);
    }
    const ctx = this._ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this._bufferCache.set(url, decoded);
        this._bufferPromises.delete(url);
        return decoded;
      })
      .catch(() => {
        this._bufferPromises.delete(url);
        return null;
      });

    this._bufferPromises.set(url, promise);
    return promise;
  }

  setSfxVolume(vol) {
    const num = Number(vol);
    if (!Number.isFinite(num)) return;
    this.sfxVolume = Math.max(0, Math.min(1, num));
    this._syncMasterGain();
  }

  setBackgroundMuted(muted) {
    const next = Boolean(muted);
    if (this.isBackgroundMuted === next) return;
    this.isBackgroundMuted = next;
    this._syncMasterGain();
  }

  _syncMasterGain() {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;
    const target = this.isBackgroundMuted ? 0 : this.sfxVolume;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.06);
    } catch (_err) {
      this.masterGain.gain.value = target;
    }
  }

  _computeDistanceAttenuation(x, y, listenerX, listenerY) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(listenerX) || !Number.isFinite(listenerY)) {
      return 1.0;
    }
    const dist = Math.hypot(x - listenerX, y - listenerY);
    if (dist <= this.attenNearDist) return 1.0;
    if (dist >= this.attenFarDist) return 0;
    const t = (dist - this.attenNearDist) / (this.attenFarDist - this.attenNearDist);
    return Math.max(0, Math.pow(1 - t, 1.8));
  }

  _getInstancePosition(inst) {
    if (inst && typeof inst.getPosition === 'function') {
      const pos = inst.getPosition();
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
        inst.x = pos.x;
        inst.y = pos.y;
      }
    }
    return { x: inst?.x, y: inst?.y };
  }

  updateListenerPosition(listenerX, listenerY) {
    if (!Number.isFinite(listenerX) || !Number.isFinite(listenerY)) return;
    this._lastListenerX = listenerX;
    this._lastListenerY = listenerY;
    if (!this.audioCtx || this._activeInstances.size === 0) return;

    const now = this.audioCtx.currentTime;
    for (const inst of this._activeInstances) {
      if (!inst || inst.stopped) continue;
      const pos = this._getInstancePosition(inst);
      const targetAtten = this._computeDistanceAttenuation(pos.x, pos.y, listenerX, listenerY);
      inst.currentAtten = targetAtten;
      if (inst.attenGain) {
        try {
          inst.attenGain.gain.setTargetAtTime(targetAtten, now, 0.08);
        } catch (_e) {
          inst.attenGain.gain.value = targetAtten;
        }
      }
    }
  }

  _fadeOutInstance(inst, fadeSec = 0.22) {
    if (!inst || inst.stopped) return;
    inst.stopped = true;
    this._activeInstances.delete(inst);
    const ctx = this.audioCtx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const safeFade = Math.max(0.02, fadeSec);

    const stopPair = (src, gainNode) => {
      if (gainNode) {
        try {
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), now);
          gainNode.gain.linearRampToValueAtTime(0.0001, now + safeFade);
        } catch (_e) {}
      }
      if (src) {
        try {
          src.stop(now + safeFade + 0.03);
        } catch (_e) {}
      }
    };

    stopPair(inst.voiceSource, inst.voiceGain);
    stopPair(inst.fireSource, inst.fireGain);
  }

  playTankBurning({ clipIndex = 0, duration = null, x = null, y = null, listenerX = null, listenerY = null, getPosition = null } = {}) {
    if (this.isBackgroundMuted || this.sfxVolume <= 0.001) return;

    if (Number.isFinite(listenerX) && Number.isFinite(listenerY)) {
      this._lastListenerX = listenerX;
      this._lastListenerY = listenerY;
    }

    const effListenerX = Number.isFinite(this._lastListenerX) ? this._lastListenerX : listenerX;
    const effListenerY = Number.isFinite(this._lastListenerY) ? this._lastListenerY : listenerY;
    const initialAtten = this._computeDistanceAttenuation(x, y, effListenerX, effListenerY);

    const ctx = this._ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const safeIdx = ((Math.floor(Number(clipIndex) || 0) % TANK_BURNING_VOICE_URLS.length) + TANK_BURNING_VOICE_URLS.length) % TANK_BURNING_VOICE_URLS.length;
    const voiceUrl = TANK_BURNING_VOICE_URLS[safeIdx];
    const fallbackDur = TANK_BURNING_VOICE_DURATIONS[safeIdx] || 5.6;

    // Trim quietest (farthest) burning instance if at concurrency cap
    while (this._activeInstances.size >= this.maxConcurrent) {
      let victim = null;
      let lowestAtten = Infinity;
      for (const active of this._activeInstances) {
        const a = Number.isFinite(active.currentAtten) ? active.currentAtten : 1.0;
        if (a < lowestAtten) {
          lowestAtten = a;
          victim = active;
        }
      }
      if (!victim) break;
      this._fadeOutInstance(victim, 0.25);
    }

    const inst = {
      stopped: false,
      x,
      y,
      getPosition: typeof getPosition === 'function' ? getPosition : null,
      currentAtten: initialAtten,
      attenGain: null,
      voiceSource: null,
      voiceGain: null,
      fireSource: null,
      fireGain: null
    };
    this._activeInstances.add(inst);

    Promise.all([
      this._loadBuffer(voiceUrl),
      this._loadBuffer(TANK_BURNING_FIRE_URL)
    ]).then(([voiceBuf, fireBuf]) => {
      if (inst.stopped || !this.audioCtx || !this.masterGain) {
        this._activeInstances.delete(inst);
        return;
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      const now = this.audioCtx.currentTime;
      const pos = this._getInstancePosition(inst);
      const liveAtten = this._computeDistanceAttenuation(pos.x, pos.y, this._lastListenerX, this._lastListenerY);
      inst.currentAtten = liveAtten;

      const attenGain = this.audioCtx.createGain();
      attenGain.gain.setValueAtTime(liveAtten, now);
      attenGain.connect(this.masterGain);
      inst.attenGain = attenGain;

      const voiceDur = voiceBuf ? voiceBuf.duration : fallbackDur;
      const totalBurnDur = Math.max(
        voiceDur + 0.35,
        Number.isFinite(duration) && duration > 1 ? duration : (voiceDur + 0.45)
      );

      let pendingNodes = 0;
      const markDone = () => {
        pendingNodes--;
        if (pendingNodes <= 0) {
          inst.stopped = true;
          this._activeInstances.delete(inst);
          if (inst.attenGain) {
            try { inst.attenGain.disconnect(); } catch (_e) {}
            inst.attenGain = null;
          }
        }
      };

      if (voiceBuf) {
        const vSrc = this.audioCtx.createBufferSource();
        const vGain = this.audioCtx.createGain();
        const vPeak = Math.max(0.01, this.baseVoiceVolume);

        vSrc.buffer = voiceBuf;
        vGain.gain.setValueAtTime(vPeak, now);
        vSrc.connect(vGain);
        vGain.connect(attenGain);
        inst.voiceSource = vSrc;
        inst.voiceGain = vGain;
        pendingNodes++;
        vSrc.onended = () => {
          try { vSrc.disconnect(); vGain.disconnect(); } catch (_e) {}
          markDone();
        };
        try {
          vSrc.start(now);
        } catch (_e) {
          markDone();
        }
      }

      if (fireBuf) {
        const fSrc = this.audioCtx.createBufferSource();
        const fGain = this.audioCtx.createGain();
        const fPeak = Math.max(0.005, this.baseFireVolume);
        const fadeIn = Math.min(this.fireFadeInSec, totalBurnDur * 0.25);
        const fadeOut = Math.min(this.fireFadeOutSec, totalBurnDur * 0.35);
        const fadeOutStart = now + Math.max(fadeIn + 0.2, totalBurnDur - fadeOut);

        fSrc.buffer = fireBuf;
        fSrc.loop = fireBuf.duration < totalBurnDur + 0.5;
        const maxOffset = Math.max(0, fireBuf.duration - totalBurnDur - 0.5);
        const randomOffset = maxOffset > 0.2 ? Math.random() * maxOffset : 0;

        fGain.gain.setValueAtTime(0.0001, now);
        fGain.gain.linearRampToValueAtTime(fPeak, now + fadeIn);
        fGain.gain.setValueAtTime(fPeak, fadeOutStart);
        fGain.gain.linearRampToValueAtTime(0.0001, now + totalBurnDur);

        fSrc.connect(fGain);
        fGain.connect(attenGain);
        inst.fireSource = fSrc;
        inst.fireGain = fGain;
        pendingNodes++;
        fSrc.onended = () => {
          try { fSrc.disconnect(); fGain.disconnect(); } catch (_e) {}
          markDone();
        };
        try {
          fSrc.start(now, randomOffset);
          fSrc.stop(now + totalBurnDur + 0.05);
        } catch (_e) {
          markDone();
        }
      }

      if (pendingNodes === 0) {
        inst.stopped = true;
        this._activeInstances.delete(inst);
        try { attenGain.disconnect(); } catch (_e) {}
        inst.attenGain = null;
      }
    }).catch(() => {
      inst.stopped = true;
      this._activeInstances.delete(inst);
      if (inst.attenGain) {
        try { inst.attenGain.disconnect(); } catch (_e) {}
        inst.attenGain = null;
      }
    });
  }

  stopAll({ immediate = false } = {}) {
    const fadeSec = immediate ? 0.02 : 0.22;
    const snapshot = Array.from(this._activeInstances);
    for (let i = 0; i < snapshot.length; i++) {
      this._fadeOutInstance(snapshot[i], fadeSec);
    }
    this._activeInstances.clear();
  }
}

export const RAIN_AMBIENCE_AUDIO_URL = '/assets/aistudio/Rain_b31ead7a.mp3';

export const THUNDER_SFX_URLS = [
  '/assets/aistudio/Thunder_1_f9d69208.mp3',
  '/assets/aistudio/Thunder_2_3f97c7ca.mp3',
  '/assets/aistudio/Thunder_3_15450e79.mp3',
  '/assets/aistudio/Thunder_4_e11c88a1.mp3',
  '/assets/aistudio/Thunder_5_2b5e30ec.mp3',
  '/assets/aistudio/Thunder_6_1b97b41d.mp3'
];

export class RainWeatherAudioManager {
  constructor() {
    this.rainAudio = null;
    this.audioCtx = null;
    this.thunderMasterGain = null;
    this.sfxVolume = 0.75;
    this.isBackgroundMuted = false;
    this._audioUnlocked = false;
    this._pendingUnlock = false;
    this._rainPlayingWanted = false;
    this._rainRetryAtMs = 0;
    this._rainPreloadTriggered = false;
    this._thunderPreloadStarted = false;
    this._thunderPreloadPromise = null;
    this._bufferCache = new Map();
    this._bufferPromises = new Map();
    this._activeThunderInstances = new Set();
    this._pendingThunderTimers = new Set();
    this._lastThunderIndex = -1;

    this.baseRainVolume = 0.42;
    this.baseThunderVolume = 0.72;
    this.maxConcurrentThunder = 2;
    this.rainThreshold = 0.14;
    this.rainPreloadThreshold = 0.08;
    this.thunderPreloadThreshold = 0.36;

    this.isActive = false;
    this.isPaused = false;
    this.rainFactor = 0;
    this.targetRainFactor = 0;
    this.pauseDuckFactor = 1.0;
    this.targetPauseDuck = 1.0;
    this._rainFadeOutRate = 1 / 1.6;
    this._rainFadeInRate = 1 / 2.2;
    this._lastAppliedRainVolume = -1;

    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.audioCtx = new AudioCtx();
        this.thunderMasterGain = this.audioCtx.createGain();
        this.thunderMasterGain.gain.value = this.isBackgroundMuted ? 0 : this.sfxVolume;
        this.thunderMasterGain.connect(this.audioCtx.destination);
      } catch (_err) {
        return null;
      }
    }
    return this.audioCtx;
  }

  _ensureRainAudio() {
    if (this.rainAudio) return this.rainAudio;
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(RAIN_AMBIENCE_AUDIO_URL);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    audio.muted = this.isBackgroundMuted;
    audio.addEventListener('error', () => {
      this._rainRetryAtMs = Date.now() + 8000;
    });
    this.rainAudio = audio;
    return audio;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          this._audioUnlocked = true;
        }).catch(() => {});
      } else if (ctx.state === 'running') {
        this._audioUnlocked = true;
      }
    }
    if (this._rainPlayingWanted && !this.isBackgroundMuted && this.sfxVolume > 0.001) {
      this._attemptRainPlay();
    }
  }

  preloadThunder() {
    if (this._thunderPreloadStarted || this._thunderPreloadPromise) return this._thunderPreloadPromise;
    const ctx = this._ensureContext();
    if (!ctx) return null;
    this._thunderPreloadStarted = true;
    this._thunderPreloadPromise = (async () => {
      for (let i = 0; i < THUNDER_SFX_URLS.length; i++) {
        await this._loadThunderBuffer(THUNDER_SFX_URLS[i]);
      }
    })().finally(() => {
      this._thunderPreloadPromise = null;
    });
    return this._thunderPreloadPromise;
  }

  _loadThunderBuffer(url) {
    if (!url) return Promise.resolve(null);
    if (this._bufferCache.has(url)) {
      return Promise.resolve(this._bufferCache.get(url));
    }
    if (this._bufferPromises.has(url)) {
      return this._bufferPromises.get(url);
    }
    const ctx = this._ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this._bufferCache.set(url, decoded);
        this._bufferPromises.delete(url);
        return decoded;
      })
      .catch(() => {
        this._bufferPromises.delete(url);
        return null;
      });

    this._bufferPromises.set(url, promise);
    return promise;
  }

  setSfxVolume(vol) {
    const num = Number(vol);
    if (!Number.isFinite(num)) return;
    this.sfxVolume = Math.max(0, Math.min(1, num));
    this._syncThunderMasterGain();
    this._applyRainVolume(true);
    if (this._rainPlayingWanted && !this.isBackgroundMuted && this.sfxVolume > 0.001 && this.rainAudio?.paused) {
      this._attemptRainPlay();
    }
  }

  setBackgroundMuted(muted) {
    const next = Boolean(muted);
    if (this.isBackgroundMuted === next) return;
    this.isBackgroundMuted = next;
    this._syncThunderMasterGain();

    if (next) {
      this._clearPendingThunderTimers();
      this._removeUnlockListeners();
      if (this.rainAudio) {
        this.rainAudio.muted = true;
        this.rainAudio.volume = 0;
        this._lastAppliedRainVolume = 0;
        if (!this.rainAudio.paused) {
          try { this.rainAudio.pause(); } catch (_) {}
        }
      }
      return;
    }

    this._applyRainVolume(true);
    if (this._rainPlayingWanted && this.sfxVolume > 0.001 && this.targetRainFactor > 0.005) {
      this._attemptRainPlay();
    }
  }

  _syncThunderMasterGain() {
    if (!this.audioCtx || !this.thunderMasterGain) return;
    const now = this.audioCtx.currentTime;
    const target = this.isBackgroundMuted ? 0 : this.sfxVolume;
    try {
      this.thunderMasterGain.gain.cancelScheduledValues(now);
      this.thunderMasterGain.gain.setValueAtTime(this.thunderMasterGain.gain.value, now);
      this.thunderMasterGain.gain.linearRampToValueAtTime(target, now + 0.08);
    } catch (_err) {
      this.thunderMasterGain.gain.value = target;
    }
  }

  _applyRainVolume(force = false) {
    if (!this.rainAudio) return;
    if (this.isBackgroundMuted) {
      if (force || this._lastAppliedRainVolume !== 0 || !this.rainAudio.muted) {
        this.rainAudio.muted = true;
        this.rainAudio.volume = 0;
        this._lastAppliedRainVolume = 0;
      }
      return;
    }
    const target = Math.max(
      0,
      Math.min(1, this.baseRainVolume * this.sfxVolume * this.rainFactor * this.pauseDuckFactor)
    );
    if (force || Math.abs(target - this._lastAppliedRainVolume) > 0.002) {
      this.rainAudio.muted = false;
      this.rainAudio.volume = target;
      this._lastAppliedRainVolume = target;
    }
  }

  _attemptRainPlay() {
    if (
      this.isBackgroundMuted ||
      !this._rainPlayingWanted ||
      this.sfxVolume <= 0.001 ||
      this.targetRainFactor <= 0.005
    ) {
      return;
    }
    const nowMs = Date.now();
    if (nowMs < this._rainRetryAtMs) return;

    const audio = this._ensureRainAudio();
    if (!audio || !audio.paused) return;

    if (audio.error) {
      try { audio.load(); } catch (_) {}
    }
    if (audio.preload === 'none') {
      audio.preload = 'auto';
    }
    audio.muted = false;
    this._applyRainVolume(true);

    try {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this.isBackgroundMuted || !this._rainPlayingWanted || this.targetRainFactor <= 0.005) {
            if (this.rainFactor <= 0.005 && !audio.paused) {
              try { audio.pause(); } catch (_) {}
            }
            return;
          }
          this._removeUnlockListeners();
        }).catch(() => {
          this._rainRetryAtMs = Date.now() + 1200;
          this._attachUnlockListeners();
        });
      }
    } catch (_) {
      this._rainRetryAtMs = Date.now() + 1200;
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
    if (!this._rainPlayingWanted || this.isBackgroundMuted || this.sfxVolume <= 0.001) {
      this._removeUnlockListeners();
      return;
    }
    this._rainRetryAtMs = 0;
    if (this.rainAudio && this.rainAudio.paused) {
      this._attemptRainPlay();
    } else {
      this._removeUnlockListeners();
    }
  }

  _clearPendingThunderTimers() {
    for (const timerId of this._pendingThunderTimers) {
      clearTimeout(timerId);
    }
    this._pendingThunderTimers.clear();
  }

  _fadeOutThunderInstance(inst, fadeSec = 0.35) {
    if (!inst || inst.stopped) return;
    inst.stopped = true;
    this._activeThunderInstances.delete(inst);
    const ctx = this.audioCtx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const safeFade = Math.max(0.03, fadeSec);
    if (inst.gain) {
      try {
        inst.gain.gain.cancelScheduledValues(now);
        inst.gain.gain.setValueAtTime(Math.max(0.0001, inst.gain.gain.value), now);
        inst.gain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
      } catch (_e) {}
    }
    if (inst.source) {
      try {
        inst.source.stop(now + safeFade + 0.03);
      } catch (_e) {}
    }
  }

  _pickThunderIndex() {
    const count = THUNDER_SFX_URLS.length;
    if (count <= 1) return 0;
    let idx = Math.floor(Math.random() * count);
    if (idx === this._lastThunderIndex) {
      idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
    }
    this._lastThunderIndex = idx;
    return idx;
  }

  update(dt, { atmosphere = 0, active = false, paused = false } = {}) {
    const safeDt = Math.max(0.001, Math.min(0.1, Number(dt) || 0.016));
    const p = Math.max(0, Math.min(1, Number(atmosphere) || 0));
    const nextActive = Boolean(active);
    const nextPaused = Boolean(paused);

    if (nextPaused && !this.isPaused) {
      this._clearPendingThunderTimers();
    }
    this.isActive = nextActive;
    this.isPaused = nextPaused;

    // Lazy pre-warm rain stream just before raindrops appear (no 16MB download in menu at wave 1)
    if (nextActive && p >= this.rainPreloadThreshold && !this._rainPreloadTriggered) {
      this._rainPreloadTriggered = true;
      const audio = this._ensureRainAudio();
      if (audio && audio.preload === 'none') {
        audio.preload = 'auto';
      }
    }

    // Lazy preload thunder buffers as waves approach storm threshold
    if (nextActive && p >= this.thunderPreloadThreshold && !this._thunderPreloadStarted) {
      this.preloadThunder();
    }

    if (nextActive && p > this.rainThreshold) {
      const rainP = Math.min(1, (p - this.rainThreshold) / (1 - this.rainThreshold));
      this.targetRainFactor = Math.min(1, 0.22 + Math.pow(rainP, 0.78) * 0.78);
      this._rainPlayingWanted = true;
    } else {
      this.targetRainFactor = 0;
      this._rainPlayingWanted = false;
    }

    this.targetPauseDuck = nextPaused ? 0.42 : 1.0;

    if (this.rainFactor < this.targetRainFactor) {
      this.rainFactor = Math.min(this.targetRainFactor, this.rainFactor + safeDt * this._rainFadeInRate);
    } else if (this.rainFactor > this.targetRainFactor) {
      this.rainFactor = Math.max(this.targetRainFactor, this.rainFactor - safeDt * this._rainFadeOutRate);
    }

    const duckStep = safeDt / 0.35;
    if (this.pauseDuckFactor < this.targetPauseDuck) {
      this.pauseDuckFactor = Math.min(this.targetPauseDuck, this.pauseDuckFactor + duckStep);
    } else if (this.pauseDuckFactor > this.targetPauseDuck) {
      this.pauseDuckFactor = Math.max(this.targetPauseDuck, this.pauseDuckFactor - duckStep);
    }

    if (this._rainPlayingWanted && this.targetRainFactor > 0.005) {
      if (!this.isBackgroundMuted && this.sfxVolume > 0.001 && (!this.rainAudio || this.rainAudio.paused)) {
        this._attemptRainPlay();
      }
    } else if (this.rainFactor <= 0.002) {
      this.rainFactor = 0;
      this._removeUnlockListeners();
      if (this.rainAudio && !this.rainAudio.paused) {
        try { this.rainAudio.pause(); } catch (_) {}
      }
    }

    this._applyRainVolume(false);
  }

  playThunder({ strength = 1.0, stormProgress = 0.5, angleX = 0.5 } = {}) {
    if (
      this.isBackgroundMuted ||
      !this.isActive ||
      this.isPaused ||
      this.sfxVolume <= 0.001
    ) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx || !this.thunderMasterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const safeStrength = Math.max(0.55, Math.min(1.2, Number(strength) || 0.9));
    const safeStorm = Math.max(0, Math.min(1, Number(stormProgress) || 0.5));
    const safeAngleX = Math.max(0, Math.min(1, Number(angleX) || 0.5));
    const clipIdx = this._pickThunderIndex();
    const url = THUNDER_SFX_URLS[clipIdx];

    // Stronger/closer lightning flashes produce thunder sooner after the flash
    const closeness = Math.max(0, Math.min(1, (safeStrength - 0.55) / 0.65));
    const delayMs = Math.round((0.52 - closeness * 0.40 + Math.random() * 0.14) * 1000);

    const timerId = setTimeout(() => {
      this._pendingThunderTimers.delete(timerId);
      if (
        this.isBackgroundMuted ||
        !this.isActive ||
        this.isPaused ||
        this.sfxVolume <= 0.001
      ) {
        return;
      }

      this._loadThunderBuffer(url).then((buf) => {
        if (
          !buf ||
          !this.audioCtx ||
          !this.thunderMasterGain ||
          this.isBackgroundMuted ||
          !this.isActive ||
          this.isPaused
        ) {
          return;
        }
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }

        // Trim oldest thunder voice if hitting concurrency cap
        while (this._activeThunderInstances.size >= this.maxConcurrentThunder) {
          const oldest = this._activeThunderInstances.values().next().value;
          if (!oldest) break;
          this._fadeOutThunderInstance(oldest, 0.45);
        }

        const now = this.audioCtx.currentTime;
        const src = this.audioCtx.createBufferSource();
        const gain = this.audioCtx.createGain();
        const peak = Math.max(
          0.08,
          Math.min(1.0, this.baseThunderVolume * safeStrength * (0.62 + safeStorm * 0.38))
        );

        src.buffer = buf;
        src.playbackRate.value = 0.94 + Math.random() * 0.10;
        gain.gain.setValueAtTime(peak, now);

        let panner = null;
        if (typeof this.audioCtx.createStereoPanner === 'function') {
          panner = this.audioCtx.createStereoPanner();
          panner.pan.setValueAtTime((safeAngleX - 0.5) * 0.62, now);
          src.connect(gain);
          gain.connect(panner);
          panner.connect(this.thunderMasterGain);
        } else {
          src.connect(gain);
          gain.connect(this.thunderMasterGain);
        }

        const inst = { stopped: false, source: src, gain, panner };
        this._activeThunderInstances.add(inst);

        src.onended = () => {
          inst.stopped = true;
          this._activeThunderInstances.delete(inst);
          try {
            src.disconnect();
            gain.disconnect();
            if (panner) panner.disconnect();
          } catch (_e) {}
        };

        try {
          src.start(now);
        } catch (_e) {
          inst.stopped = true;
          this._activeThunderInstances.delete(inst);
        }
      });
    }, delayMs);

    this._pendingThunderTimers.add(timerId);
  }

  stop({ immediate = false } = {}) {
    this.isActive = false;
    this.isPaused = false;
    this._rainPlayingWanted = false;
    this.targetRainFactor = 0;
    this._removeUnlockListeners();
    this._clearPendingThunderTimers();

    const fadeSec = immediate ? 0.04 : 0.65;
    const thunderSnapshot = Array.from(this._activeThunderInstances);
    for (let i = 0; i < thunderSnapshot.length; i++) {
      this._fadeOutThunderInstance(thunderSnapshot[i], fadeSec);
    }
    this._activeThunderInstances.clear();

    if (immediate) {
      this.rainFactor = 0;
      this.pauseDuckFactor = 1.0;
      this.targetPauseDuck = 1.0;
      this._applyRainVolume(true);
      if (this.rainAudio && !this.rainAudio.paused) {
        try { this.rainAudio.pause(); } catch (_) {}
      }
    }
  }
}

export function installAudioFocusMuteHandlers(managers = []) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const list = Array.isArray(managers) ? managers.filter(Boolean) : [];
  let pageHidden = Boolean(document.hidden || document.visibilityState === 'hidden');
  let lastMuted = null;

  const syncMuteState = () => {
    const docHidden = Boolean(document.hidden || document.visibilityState === 'hidden');
    // Only mute when the page is actually hidden; embedded preview iframes often report
    // document.hasFocus() === false while visible and active, which would silence all audio.
    const isMuted = Boolean(pageHidden || docHidden);
    if (isMuted === lastMuted) return;
    lastMuted = isMuted;
    for (let i = 0; i < list.length; i++) {
      list[i]?.setBackgroundMuted?.(isMuted);
    }
  };

  const handleVisibilityChange = () => {
    pageHidden = Boolean(document.hidden || document.visibilityState === 'hidden');
    syncMuteState();
  };

  const handlePageHide = () => {
    pageHidden = true;
    syncMuteState();
  };

  const handlePageShow = () => {
    pageHidden = Boolean(document.hidden || document.visibilityState === 'hidden');
    syncMuteState();
  };

  const handleFreeze = () => {
    pageHidden = true;
    syncMuteState();
  };

  const handleResume = () => {
    pageHidden = Boolean(document.hidden || document.visibilityState === 'hidden');
    syncMuteState();
  };

  const handleActiveInteraction = () => {
    if (!document.hidden && document.visibilityState !== 'hidden') {
      pageHidden = false;
      syncMuteState();
    }
  };

  const handleBeforeUnload = () => {
    pageHidden = true;
    syncMuteState();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('freeze', handleFreeze);
  document.addEventListener('resume', handleResume);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('pointerdown', handleActiveInteraction, { passive: true, capture: true });
  window.addEventListener('keydown', handleActiveInteraction, { passive: true, capture: true });
  window.addEventListener('touchstart', handleActiveInteraction, { passive: true, capture: true });

  syncMuteState();

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    document.removeEventListener('freeze', handleFreeze);
    document.removeEventListener('resume', handleResume);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('pageshow', handlePageShow);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    window.removeEventListener('pointerdown', handleActiveInteraction, true);
    window.removeEventListener('keydown', handleActiveInteraction, true);
    window.removeEventListener('touchstart', handleActiveInteraction, true);
  };
}

export const CLOSE_EXPLOSION_AUDIO_URLS = [
  '/assets/aistudio/Explosion_1_2a3a40b4.wav',
  '/assets/aistudio/Explosion_2_1a116689.wav',
  '/assets/aistudio/Explosion_3_511c3f6f.mp3'
];

export const MEDIUM_EXPLOSION_AUDIO_URLS = [
  '/assets/aistudio/Explosion_Medium_1_78e8f817.mp3'
];

export const DISTANT_EXPLOSION_AUDIO_URLS = [
  '/assets/aistudio/Distant_Explosion_1_0e2f853c.wav',
  '/assets/aistudio/Distant_Explosion_2_fe4d954b.wav',
  '/assets/aistudio/Distant_Explosion_3_c401b42f.mp3'
];

export class ExplosionAudioManager {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.sfxVolume = 0.75;
    this.isBackgroundMuted = false;
    this._audioUnlocked = false;
    this._bufferCache = new Map();
    this._bufferPromises = new Map();
    this._activeInstances = new Set();
    this._preloadPromise = null;
    this.maxConcurrent = 8;
    this.baseVolume = 0.9;
    this.closeMaxDist = 450;
    this.mediumMaxDist = 1050;
    this.distantMaxDist = 2800;
    this._lastListenerX = null;
    this._lastListenerY = null;
    this._lastCloseIdx = -1;
    this._lastDistantIdx = -1;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.audioCtx = new AudioCtx();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = this.isBackgroundMuted ? 0 : this.sfxVolume;
        this.masterGain.connect(this.audioCtx.destination);
      } catch (_err) {
        return null;
      }
    }
    return this.audioCtx;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        this._audioUnlocked = true;
      }).catch(() => {});
    } else if (ctx.state === 'running') {
      this._audioUnlocked = true;
    }
  }

  preload() {
    if (this._preloadPromise) return this._preloadPromise;
    const ctx = this._ensureContext();
    if (!ctx) return null;
    const allUrls = [
      ...CLOSE_EXPLOSION_AUDIO_URLS,
      ...MEDIUM_EXPLOSION_AUDIO_URLS,
      ...DISTANT_EXPLOSION_AUDIO_URLS
    ];
    this._preloadPromise = (async () => {
      for (const url of allUrls) {
        await this._loadBuffer(url);
      }
    })().finally(() => {
      this._preloadPromise = null;
    });
    return this._preloadPromise;
  }

  _loadBuffer(url) {
    if (!url) return Promise.resolve(null);
    if (this._bufferCache.has(url)) {
      return Promise.resolve(this._bufferCache.get(url));
    }
    if (this._bufferPromises.has(url)) {
      return this._bufferPromises.get(url);
    }
    const ctx = this._ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this._bufferCache.set(url, decoded);
        this._bufferPromises.delete(url);
        return decoded;
      })
      .catch(() => {
        this._bufferPromises.delete(url);
        return null;
      });

    this._bufferPromises.set(url, promise);
    return promise;
  }

  setSfxVolume(vol) {
    const num = Number(vol);
    if (!Number.isFinite(num)) return;
    this.sfxVolume = Math.max(0, Math.min(1, num));
    this._syncMasterGain();
  }

  setBackgroundMuted(muted) {
    const next = Boolean(muted);
    if (this.isBackgroundMuted === next) return;
    this.isBackgroundMuted = next;
    this._syncMasterGain();
  }

  _syncMasterGain() {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;
    const target = this.isBackgroundMuted ? 0 : this.sfxVolume;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.05);
    } catch (_err) {
      this.masterGain.gain.value = target;
    }
  }

  updateListenerPosition(listenerX, listenerY) {
    if (!Number.isFinite(listenerX) || !Number.isFinite(listenerY)) return;
    this._lastListenerX = listenerX;
    this._lastListenerY = listenerY;
  }

  _pickNonRepeating(urls, lastIdx) {
    if (!Array.isArray(urls) || urls.length === 0) return { url: null, idx: -1 };
    if (urls.length === 1) return { url: urls[0], idx: 0 };
    let idx = Math.floor(Math.random() * urls.length);
    if (idx === lastIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (urls.length - 1))) % urls.length;
    }
    return { url: urls[idx], idx };
  }

  selectClipAndVolume({ distance = 0 } = {}) {
    const dist = Math.max(0, Number.isFinite(distance) ? distance : 0);

    if (dist <= this.closeMaxDist) {
      const picked = this._pickNonRepeating(CLOSE_EXPLOSION_AUDIO_URLS, this._lastCloseIdx);
      this._lastCloseIdx = picked.idx;
      const t = Math.max(0, Math.min(1, (dist - 180) / Math.max(1, this.closeMaxDist - 180)));
      const volume = 1.0 - t * 0.22;
      return { url: picked.url, band: 'close', volume };
    }

    if (dist <= this.mediumMaxDist) {
      const t = Math.max(0, Math.min(1, (dist - this.closeMaxDist) / Math.max(1, this.mediumMaxDist - this.closeMaxDist)));
      const volume = 0.88 - t * 0.28;
      return { url: MEDIUM_EXPLOSION_AUDIO_URLS[0], band: 'medium', volume };
    }

    const picked = this._pickNonRepeating(DISTANT_EXPLOSION_AUDIO_URLS, this._lastDistantIdx);
    this._lastDistantIdx = picked.idx;
    let volume;
    if (dist <= this.distantMaxDist) {
      const t = Math.max(0, Math.min(1, (dist - this.mediumMaxDist) / Math.max(1, this.distantMaxDist - this.mediumMaxDist)));
      volume = 0.72 - t * 0.46; // 0.72 -> 0.26
    } else {
      const farT = Math.max(0, Math.min(1, (dist - this.distantMaxDist) / 3600));
      volume = 0.26 - farT * 0.12; // 0.26 -> 0.14 audible floor at extreme range
    }
    return { url: picked.url, band: 'distant', volume: Math.max(0.14, volume) };
  }

  playExplosion({ x = null, y = null, listenerX = null, listenerY = null } = {}) {
    if (this.isBackgroundMuted || this.sfxVolume <= 0.001) return null;

    if (Number.isFinite(listenerX) && Number.isFinite(listenerY)) {
      this._lastListenerX = listenerX;
      this._lastListenerY = listenerY;
    }

    const effLX = Number.isFinite(this._lastListenerX) ? this._lastListenerX : listenerX;
    const effLY = Number.isFinite(this._lastListenerY) ? this._lastListenerY : listenerY;
    const dist = (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(effLX) && Number.isFinite(effLY))
      ? Math.hypot(x - effLX, y - effLY)
      : 0;

    const { url, band, volume } = this.selectClipAndVolume({ distance: dist });
    if (!url || volume <= 0.01) return null;

    const ctx = this._ensureContext();
    if (!ctx || !this.masterGain) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    while (this._activeInstances.size >= this.maxConcurrent) {
      const oldest = this._activeInstances.values().next().value;
      if (!oldest) break;
      this._stopInstance(oldest);
    }

    const inst = { stopped: false, source: null, gain: null, volume, band, url };
    this._activeInstances.add(inst);

    const playBuffer = (buffer) => {
      if (inst.stopped || !buffer || this.isBackgroundMuted) {
        this._activeInstances.delete(inst);
        return;
      }
      try {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = 0.96 + Math.random() * 0.08;
        const gainNode = ctx.createGain();
        gainNode.gain.value = Math.max(0, Math.min(1, this.baseVolume * volume));
        src.connect(gainNode);
        gainNode.connect(this.masterGain);
        inst.source = src;
        inst.gain = gainNode;
        src.onended = () => {
          inst.stopped = true;
          this._activeInstances.delete(inst);
        };
        src.start(0);
      } catch (_err) {
        inst.stopped = true;
        this._activeInstances.delete(inst);
      }
    };

    const cached = this._bufferCache.get(url);
    if (cached) {
      playBuffer(cached);
    } else {
      this._loadBuffer(url).then((buf) => playBuffer(buf));
    }
    return { url, band, distance: dist, volume };
  }

  _stopInstance(inst) {
    if (!inst || inst.stopped) return;
    inst.stopped = true;
    this._activeInstances.delete(inst);
    if (inst.source) {
      try { inst.source.stop(0); } catch (_e) {}
    }
  }

  stopAll() {
    for (const inst of Array.from(this._activeInstances)) {
      this._stopInstance(inst);
    }
    this._activeInstances.clear();
  }
}

export const POST_ARES_MUSIC_URL = '/assets/aistudio/She_461dcc3d.mp3';

export class PostAresMusicManager {
  constructor() {
    this.audio = null;
    this.musicVolume = 1.0;
    this.bossDuckFactor = 1.0;
    this.shouldPlay = false;
    this.fadeFactor = 0;
    this.targetFade = 0;
    this.fadeDuration = 1.6;
    this.isBackgroundMuted = false;
    this._rafId = null;
    this._lastTickTime = 0;
    this._audioUnlocked = false;
    this._pendingUnlock = false;
    this._boundUnlockHandler = () => {
      if (this.shouldPlay && !this.isBackgroundMuted && this.musicVolume > 0) {
        this._attemptPlay();
      }
    };
  }

  _ensureAudio() {
    if (this.audio) return this.audio;
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(POST_ARES_MUSIC_URL);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    audio._playInFlight = false;
    audio.addEventListener('playing', () => {
      this._audioUnlocked = true;
    });
    audio.addEventListener('error', () => {
      audio._playInFlight = false;
    });
    this.audio = audio;
    return audio;
  }

  _applyVolume() {
    const audio = this.audio;
    if (!audio) return;
    if (this.isBackgroundMuted) {
      audio.muted = true;
      audio.volume = 0;
      return;
    }
    audio.muted = false;
    const curvedFade = (this.targetFade === 0 && !this.shouldPlay)
      ? Math.pow(Math.max(0, this.fadeFactor), 1.4)
      : this.fadeFactor;
    const vol = Math.max(0, Math.min(1, this.musicVolume * curvedFade * this.bossDuckFactor));
    audio.volume = vol;
  }

  _attemptPlay() {
    if (!this.shouldPlay || this.isBackgroundMuted || this.musicVolume <= 0) return;
    const audio = this._ensureAudio();
    if (!audio || audio._playInFlight) return;
    if (!audio.paused) {
      this._audioUnlocked = true;
      this._removeUnlockListeners();
      this._applyVolume();
      return;
    }
    audio._playInFlight = true;
    this._applyVolume();
    try {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audio._playInFlight = false;
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          if (!this.shouldPlay || this.isBackgroundMuted) {
            try { audio.pause(); } catch (_) {}
          } else {
            this._applyVolume();
          }
        }).catch(() => {
          audio._playInFlight = false;
          if (this.shouldPlay && !this.isBackgroundMuted) {
            this._attachUnlockListeners();
          }
        });
      } else {
        audio._playInFlight = false;
        this._audioUnlocked = true;
      }
    } catch (_) {
      audio._playInFlight = false;
    }
  }

  _attachUnlockListeners() {
    if (this._pendingUnlock || typeof window === 'undefined') return;
    this._pendingUnlock = true;
    window.addEventListener('pointerdown', this._boundUnlockHandler, { passive: true, capture: true });
    window.addEventListener('keydown', this._boundUnlockHandler, { passive: true, capture: true });
    window.addEventListener('touchstart', this._boundUnlockHandler, { passive: true, capture: true });
  }

  _removeUnlockListeners() {
    if (!this._pendingUnlock || typeof window === 'undefined') return;
    this._pendingUnlock = false;
    window.removeEventListener('pointerdown', this._boundUnlockHandler, true);
    window.removeEventListener('keydown', this._boundUnlockHandler, true);
    window.removeEventListener('touchstart', this._boundUnlockHandler, true);
  }

  _startFadeLoop() {
    if (this._rafId !== null || typeof requestAnimationFrame === 'undefined') return;
    this._lastTickTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      this._rafId = null;
      const curNow = Number.isFinite(now) ? now : Date.now();
      const dt = Math.max(0, Math.min(0.1, (curNow - this._lastTickTime) / 1000));
      this._lastTickTime = curNow;

      const dur = Math.max(0.05, this.fadeDuration);
      const step = dt / dur;
      if (this.fadeFactor < this.targetFade) {
        this.fadeFactor = Math.min(this.targetFade, this.fadeFactor + step);
      } else if (this.fadeFactor > this.targetFade) {
        this.fadeFactor = Math.max(this.targetFade, this.fadeFactor - step);
      }
      this._applyVolume();

      if (Math.abs(this.fadeFactor - this.targetFade) > 0.001) {
        this._rafId = requestAnimationFrame(tick);
      } else {
        this.fadeFactor = this.targetFade;
        this._applyVolume();
        if (this.targetFade === 0 && !this.shouldPlay && this.audio && !this.audio.paused) {
          try { this.audio.pause(); } catch (_) {}
        }
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopFadeLoop() {
    if (this._rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  start({ restart = false, fadeDuration = 1.6 } = {}) {
    const audio = this._ensureAudio();
    this.fadeDuration = Math.max(0.05, Number(fadeDuration) || 1.6);
    if (restart && audio) {
      try { audio.currentTime = 0; } catch (_) {}
    }
    this.shouldPlay = true;
    this.targetFade = 1;
    if (!this.isBackgroundMuted) {
      this._attemptPlay();
      this._startFadeLoop();
    }
  }

  stop({ immediate = false, resetTime = false, fadeDuration = 1.2 } = {}) {
    this.shouldPlay = false;
    this.targetFade = 0;
    this._removeUnlockListeners();
    if (immediate) {
      this._stopFadeLoop();
      this.fadeFactor = 0;
      this._applyVolume();
      if (this.audio) {
        if (!this.audio.paused) {
          try { this.audio.pause(); } catch (_) {}
        }
        if (resetTime) {
          try { this.audio.currentTime = 0; } catch (_) {}
        }
      }
      return;
    }
    this.fadeDuration = Math.max(0.05, Number(fadeDuration) || 1.2);
    if (resetTime && this.audio && this.fadeFactor <= 0.001) {
      try { this.audio.currentTime = 0; } catch (_) {}
    }
    if (!this.isBackgroundMuted) {
      this._startFadeLoop();
    }
  }

  setBossDuckFactor(factor = 1.0) {
    const next = Math.max(0, Math.min(1, Number.isFinite(factor) ? factor : 1.0));
    if (Math.abs(next - this.bossDuckFactor) <= 0.002) return;
    this.bossDuckFactor = next;
    this._applyVolume();
  }

  setMusicVolume(volume) {
    const num = Number(volume);
    if (!Number.isFinite(num)) return;
    this.musicVolume = Math.max(0, Math.min(1, num));
    this._applyVolume();
    if (!this.isBackgroundMuted && this.shouldPlay && this.musicVolume > 0 && this.audio && this.audio.paused) {
      this._attemptPlay();
    }
  }

  setBackgroundMuted(muted) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.isBackgroundMuted) return;
    this.isBackgroundMuted = nextMuted;
    if (nextMuted) {
      this._stopFadeLoop();
      this._removeUnlockListeners();
      if (this.audio) {
        this.audio.muted = true;
        this.audio.volume = 0;
        if (!this.audio.paused) {
          try { this.audio.pause(); } catch (_) {}
        }
      }
      return;
    }
    this._applyVolume();
    if (this.shouldPlay && this.musicVolume > 0) {
      this._attemptPlay();
      this._startFadeLoop();
    }
  }

  unlock() {
    if (this.shouldPlay && !this.isBackgroundMuted && this.musicVolume > 0) {
      this._attemptPlay();
    }
  }
}

