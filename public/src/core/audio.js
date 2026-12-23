export const ARES_BOSS_MUSIC_URL =
  '/assets/audio/NieR_Automata_-_Grandma__Destruction__EPIC_VERSION_371af82b.mp3';

export const DREADNOUGHT_BOSS_MUSIC_URL =
  '/assets/audio/Twilight_of_the_Gods_-_Fire_Emblem_Echoes_Shadows_of_Valentia_e4eb0ff6.mp3';

export const FALLEN_BOOSTER_BOSS_MUSIC_URL =
  '/assets/audio/Song_For_Wemmbu_DEADLOCK_e9e6f9f3.mp3';

export const HIVEMIND_BOSS_MUSIC_URL =
  '/assets/audio/library_of_ruina_inspired_sketch_0f6799e9.mp3';

export const MIRAGE_BOSS_MUSIC_URL =
  '/assets/aistudio/Liquid_Smooth_Luma_ddc21918.mp3';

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

export const MIRAGE_SPEECH_AUDIO_URL = '/assets/aistudio/Springtrap__I_See_You__869eacf0.mp3';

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
    speaker: 'ARES',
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

export const OVERWATCH_INTRO_AUDIO_URL = '/assets/aistudio/Overwatch_Start_54c11813.mp3';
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

export const SQUAD_BANTER_AUDIO_URL = '/assets/aistudio/Complains_Start_860169ac.mp3';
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

export function getBossMusicTrackForConfig(cfgOrKey) {
  if (!cfgOrKey) return null;
  if (typeof cfgOrKey === 'string') {
    const normalized = cfgOrKey.trim().toLowerCase();
    if (normalized === 'ares') return 'ares';
    if (normalized === 'dreadnought') return 'dreadnought';
    if (normalized === 'mirage') return 'mirage';
    if (normalized === 'hivemind') return 'hivemind';
    if (normalized === 'fallen_overlord' || normalized === 'fallen overlord') return 'fallen_overlord';
    if (normalized === 'fallen_booster' || normalized === 'fallen booster') return 'fallen_booster';
    if (normalized === 'guardian' || normalized === 'guardian of the pentagons') return 'guardian';
    if (normalized === 'defender') return 'defender';
    if (normalized === 'summoner') return 'summoner';
    if (normalized === 'alpha') return 'alpha';
    if (normalized === 'beta') return 'beta';
    return null;
  }
  const key = (cfgOrKey.key || cfgOrKey.archetypeKey || cfgOrKey.k || '').toLowerCase();
  const name = (cfgOrKey.name || '').toLowerCase();
  const fullName = (cfgOrKey.fullName || '').toLowerCase();
  if (key === 'ares' || name === 'ares' || fullName === 'ares') return 'ares';
  if (key === 'dreadnought' || name === 'dreadnought' || fullName === 'dreadnought') return 'dreadnought';
  if (key === 'mirage' || name === 'mirage' || fullName === 'mirage') return 'mirage';
  if (key === 'hivemind' || name === 'hivemind' || fullName === 'hivemind') return 'hivemind';
  if (
    key === 'fallen_overlord' ||
    name === 'fallen overlord' ||
    fullName === 'fallen overlord'
  ) {
    return 'fallen_overlord';
  }
  if (
    key === 'fallen_booster' ||
    name === 'fallen booster' ||
    fullName === 'fallen booster'
  ) {
    return 'fallen_booster';
  }
  if (
    key === 'guardian' ||
    name === 'guardian' ||
    fullName === 'guardian' ||
    fullName === 'guardian of the pentagons'
  ) {
    return 'guardian';
  }
  if (key === 'defender' || name === 'defender' || fullName === 'defender') return 'defender';
  if (key === 'summoner' || name === 'summoner' || fullName === 'summoner') return 'summoner';
  if (key === 'alpha' || name === 'alpha' || fullName === 'alpha') return 'alpha';
  if (key === 'beta' || name === 'beta' || fullName === 'beta') return 'beta';
  return null;
}

export function getBossMusicTrackForEntity(boss) {
  if (!boss) return null;
  const directKey = (boss.archetypeKey || boss.k || '').toLowerCase();
  if (directKey === 'ares') return 'ares';
  if (directKey === 'dreadnought') return 'dreadnought';
  if (directKey === 'mirage') return 'mirage';
  if (directKey === 'hivemind') return 'hivemind';
  if (directKey === 'fallen_overlord') return 'fallen_overlord';
  if (directKey === 'fallen_booster') return 'fallen_booster';
  if (directKey === 'guardian') return 'guardian';
  if (directKey === 'defender') return 'defender';
  if (directKey === 'summoner') return 'summoner';
  if (directKey === 'alpha') return 'alpha';
  if (directKey === 'beta') return 'beta';
  if (boss.config) {
    const cfgTrack = getBossMusicTrackForConfig(boss.config);
    if (cfgTrack) return cfgTrack;
  }
  const name = (boss.name || '').toLowerCase();
  const fullName = (boss.fullName || '').toLowerCase();
  if (name === 'ares' || fullName === 'ares') return 'ares';
  if (name === 'dreadnought' || fullName === 'dreadnought') return 'dreadnought';
  if (name === 'mirage' || fullName === 'mirage') return 'mirage';
  if (name === 'hivemind' || fullName === 'hivemind') return 'hivemind';
  if (name === 'fallen overlord' || fullName === 'fallen overlord') return 'fallen_overlord';
  if (name === 'fallen booster' || fullName === 'fallen booster') return 'fallen_booster';
  if (name === 'guardian' || fullName === 'guardian' || fullName === 'guardian of the pentagons') return 'guardian';
  if (name === 'defender' || fullName === 'defender') return 'defender';
  if (name === 'summoner' || fullName === 'summoner') return 'summoner';
  if (name === 'alpha' || fullName === 'alpha') return 'alpha';
  if (name === 'beta' || fullName === 'beta') return 'beta';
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

export function isMirageBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'mirage';
}

export function isMirageBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'mirage';
}

export function isHivemindBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'hivemind';
}

export function isHivemindBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'hivemind';
}

export function isFallenOverlordBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'fallen_overlord';
}

export function isFallenOverlordBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'fallen_overlord';
}

export function isFallenBoosterBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'fallen_booster';
}

export function isFallenBoosterBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'fallen_booster';
}

export function isGuardianBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'guardian';
}

export function isGuardianBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'guardian';
}

export function isDefenderBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'defender';
}

export function isDefenderBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'defender';
}

export function isSummonerBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'summoner';
}

export function isSummonerBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'summoner';
}

export function isAlphaBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'alpha';
}

export function isAlphaBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'alpha';
}

export function isBetaBossConfig(cfgOrKey) {
  return getBossMusicTrackForConfig(cfgOrKey) === 'beta';
}

export function isBetaBossEntity(boss) {
  return getBossMusicTrackForEntity(boss) === 'beta';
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
    audio.preload = 'auto';
    audio.volume = 0;
    audio._pendingSeekSec = null;
    audio.addEventListener('loadedmetadata', () => {
      if (audio._pendingSeekSec !== null) {
        const target = audio._pendingSeekSec;
        audio._pendingSeekSec = null;
        try { audio.currentTime = target; } catch (_) {}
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

    if (!state.isCrossfading) {
      if (curTime < crossfadeTriggerSec) return;

      // Prepare and start standby deck from loopStartSec before reaching loopEndSec
      state.isCrossfading = true;
      state.crossfadeElapsed = Math.max(0, curTime - crossfadeTriggerSec);
      if (standbyDeck && !this.isBackgroundMuted) {
        this._seekAudio(standbyDeck, loopCfg.loopStartSec);
        standbyDeck.muted = false;
        standbyDeck.volume = 0;
        try {
          const p = standbyDeck.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              // If standby deck cannot start, let active deck seek cleanly at loopEndSec
            });
          }
        } catch (_) {}
      }
    } else {
      state.crossfadeElapsed = Math.max(state.crossfadeElapsed + dt, Math.max(0, curTime - crossfadeTriggerSec));
    }

    const standbyPlaying = Boolean(standbyDeck && !standbyDeck.paused && !standbyDeck.ended);
    if (!standbyPlaying) {
      // Single-deck fallback if standby deck couldn't play
      if (curTime >= loopCfg.loopEndSec) {
        this._seekAudio(activeDeck, loopCfg.loopStartSec);
        state.isCrossfading = false;
        state.crossfadeElapsed = 0;
        state.gains[activeIdx] = 1;
        state.gains[standbyIdx] = 0;
        this.applyAudioVolume();
      }
      return;
    }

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
    const wasPlayingSameTrack = this.shouldPlay && prevTrack === safeKey;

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
        standby.volume = 0;
        if (!standby.paused) standby.pause();
        this._seekAudio(standby, loopCfg.loopStartSec);
      }
      audio = state.decks[0];
      this._seekAudio(audio, loopCfg.initialStartSec);
      this.fadeFactor = 0;
    } else if (!this.shouldPlay && this.targetFade === 0 && this.fadeFactor > 0) {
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

  startAresBossMusic(opts = {}) {
    this.startBossMusic('ares', opts);
  }

  startDreadnoughtBossMusic(opts = {}) {
    this.startBossMusic('dreadnought', opts);
  }

  startMirageBossMusic(opts = {}) {
    this.startBossMusic('mirage', opts);
  }

  startHivemindBossMusic(opts = {}) {
    this.startBossMusic('hivemind', opts);
  }

  startFallenOverlordBossMusic(opts = {}) {
    this.startBossMusic('fallen_overlord', opts);
  }

  startFallenBoosterBossMusic(opts = {}) {
    this.startBossMusic('fallen_booster', opts);
  }

  startGuardianBossMusic(opts = {}) {
    this.startBossMusic('guardian', opts);
  }

  startDefenderBossMusic(opts = {}) {
    this.startBossMusic('defender', opts);
  }

  startSummonerBossMusic(opts = {}) {
    this.startBossMusic('summoner', opts);
  }

  startAlphaBossMusic(opts = {}) {
    this.startBossMusic('alpha', opts);
  }

  startBetaBossMusic(opts = {}) {
    this.startBossMusic('beta', opts);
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

  isAresMusicActive() {
    return this.isTrackActive('ares');
  }

  isDreadnoughtMusicActive() {
    return this.isTrackActive('dreadnought');
  }

  isMirageMusicActive() {
    return this.isTrackActive('mirage');
  }

  isHivemindMusicActive() {
    return this.isTrackActive('hivemind');
  }

  isFallenOverlordMusicActive() {
    return this.isTrackActive('fallen_overlord');
  }

  isFallenBoosterMusicActive() {
    return this.isTrackActive('fallen_booster');
  }

  isGuardianMusicActive() {
    return this.isTrackActive('guardian');
  }

  isDefenderMusicActive() {
    return this.isTrackActive('defender');
  }

  isSummonerMusicActive() {
    return this.isTrackActive('summoner');
  }

  isAlphaMusicActive() {
    return this.isTrackActive('alpha');
  }

  isBetaMusicActive() {
    return this.isTrackActive('beta');
  }

  _attemptPlay() {
    if (this.isBackgroundMuted || !this.audio || !this.shouldPlay || this.musicVolume <= 0) return;
    try {
      this.audio.muted = false;
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          if (this.isBackgroundMuted || !this.shouldPlay) {
            if (!this.audio.paused) this.audio.pause();
            this.audio.muted = true;
            this.audio.volume = 0;
            return;
          }
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          this._startFadeLoop();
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
    if (this.isPlaying && this._activeProfileKey === profileKey && !audio.paused) {
      this._unlockedProfiles[profileKey] = true;
      return;
    }
    try {
      const wasMuted = audio.muted;
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromises[profileKey] = p.then(() => {
          this._primingPromises[profileKey] = null;
          this._unlockedProfiles[profileKey] = true;
          this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
          if (this.isBackgroundMuted || !this.isPlaying || this._activeProfileKey !== profileKey || this._startDelayTimer) {
            if (!audio.paused) audio.pause();
            if (!this.isBackgroundMuted) {
              try { audio.currentTime = 0; } catch (_) {}
            }
          }
          audio.muted = this.isBackgroundMuted ? true : wasMuted;
        }).catch(() => {
          this._primingPromises[profileKey] = null;
          audio.muted = this.isBackgroundMuted ? true : wasMuted;
        });
      } else {
        this._unlockedProfiles[profileKey] = true;
        this._audioUnlocked = Boolean(this._unlockedProfiles.ares && this._unlockedProfiles.mirage);
        if (this.isBackgroundMuted || !this.isPlaying || this._activeProfileKey !== profileKey || this._startDelayTimer) {
          if (!audio.paused) audio.pause();
          if (!this.isBackgroundMuted) {
            try { audio.currentTime = 0; } catch (_) {}
          }
        }
        audio.muted = this.isBackgroundMuted ? true : wasMuted;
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
    if (!this._unlockedProfiles[profileKey]) {
      this._unlockProfile(profileKey);
    }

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
    if (this.isPlaying && this.activeStageKey === stageKey && !audio.paused) {
      this._unlockedStages[stageKey] = true;
      this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
      return;
    }
    try {
      const wasMuted = audio.muted;
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        this._primingPromises[stageKey] = p.then(() => {
          this._primingPromises[stageKey] = null;
          this._unlockedStages[stageKey] = true;
          this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
          if (this.isBackgroundMuted || !this.isPlaying || this.activeStageKey !== stageKey || this._startDelayTimer) {
            if (!audio.paused) audio.pause();
            if (!this.isBackgroundMuted) {
              try { audio.currentTime = 0; } catch (_) {}
            }
          }
          audio.muted = this.isBackgroundMuted ? true : wasMuted;
        }).catch(() => {
          this._primingPromises[stageKey] = null;
          audio.muted = this.isBackgroundMuted ? true : wasMuted;
        });
      } else {
        this._unlockedStages[stageKey] = true;
        this._audioUnlocked = Boolean(this._unlockedStages.overwatch && this._unlockedStages.squad);
        if (this.isBackgroundMuted || !this.isPlaying || this.activeStageKey !== stageKey || this._startDelayTimer) {
          if (!audio.paused) audio.pause();
          if (!this.isBackgroundMuted) {
            try { audio.currentTime = 0; } catch (_) {}
          }
        }
        audio.muted = this.isBackgroundMuted ? true : wasMuted;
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
    if (!this._unlockedStages.overwatch || (includeSquadBanter && !this._unlockedStages.squad)) {
      this.unlock(includeSquadBanter);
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
  drums: '/assets/aistudio/1_BATTLE_UNDER_A_BROKEN_SKY__Drums__2f0f9aa0.wav',
  bass: '/assets/aistudio/1_BATTLE_UNDER_A_BROKEN_SKY__Bass__55075398.wav',
  other: '/assets/aistudio/1_BATTLE_UNDER_A_BROKEN_SKY__Other__85968749.wav'
};

export const COMBAT_MUSIC_STEM_KEYS = ['drums', 'bass', 'other'];

export const COMBAT_MUSIC_LOOP_CONFIG = {
  introStartSec: 0.0,
  loopStartSec: 10.0,
  loopEndSec: 58.0,
  loopCrossfadeSec: 0.04
};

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
    this.stemGains = { drums: null, bass: null, other: null };
    this.stemBuffers = { drums: null, bass: null, other: null };
    this.stemSources = { drums: null, bass: null, other: null };

    this.musicVolume = 1.0;
    this.headroomScale = 1.0;
    this.bossDuckFactor = 1.0;

    this.currentVolumes = { drums: 0, bass: 0, other: 0 };
    this.targetVolumes = { drums: 0, bass: 0, other: 0 };

    this.isActive = false;
    this.isSuppressed = false;
    this.enemyCount = 0;
    this.isPlayingNodes = false;

    this._loadPromise = null;
    this._buffersReady = false;
    this._loadFailed = false;
    this._loadRetryCount = 0;
    this._nextLoadRetryAt = 0;
    this.isBackgroundMuted = false;
    this._audioUnlocked = false;
    this._pendingUnlock = false;
    this._rafId = null;
    this._lastTickTime = 0;

    this._boundUnlockHandler = () => {
      this._handleUserGestureUnlock();
    };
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

    for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
      const key = COMBAT_MUSIC_STEM_KEYS[i];
      const gainNode = ctx.createGain();
      gainNode.gain.value = 0;
      gainNode.connect(masterGain);
      this.stemGains[key] = gainNode;
    }
    return ctx;
  }

  _bakeLoopCrossfade(buffer) {
    if (!buffer || !Number.isFinite(buffer.sampleRate)) return buffer;
    const sr = buffer.sampleRate;
    const startIdx = Math.floor(COMBAT_MUSIC_LOOP_CONFIG.loopStartSec * sr);
    const endIdx = Math.min(buffer.length, Math.floor(COMBAT_MUSIC_LOOP_CONFIG.loopEndSec * sr));
    const fadeSamples = Math.floor(COMBAT_MUSIC_LOOP_CONFIG.loopCrossfadeSec * sr);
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
        // Loop wraps back to 0:00 — smoothly taper tail to zero at loopEndSec and soften start sample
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

  preload() {
    if (this._buffersReady) return this._loadPromise;
    if (this._loadPromise) return this._loadPromise;
    if (this._loadFailed) {
      if (this._loadRetryCount >= 2 || Date.now() < this._nextLoadRetryAt) {
        return null;
      }
      this._loadFailed = false;
    }

    const ctx = this._ensureContext();
    if (!ctx || typeof fetch === 'undefined') return null;

    this._loadPromise = Promise.all(
      COMBAT_MUSIC_STEM_KEYS.map(async (key) => {
        if (this.stemBuffers[key]) return;
        const res = await fetch(COMBAT_MUSIC_STEMS[key]);
        if (!res.ok) {
          throw new Error(`Failed to load combat stem ${key}: ${res.status}`);
        }
        const arrayBuf = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        this.stemBuffers[key] = this._bakeLoopCrossfade(decoded);
      })
    ).then(() => {
      this._buffersReady = true;
      this._loadFailed = false;
      if (this.isActive && !this.isBackgroundMuted) {
        this._ensureNodesStarted();
        this._startFadeLoop();
      }
    }).catch((err) => {
      console.warn('[CombatMusic] Could not load combat music stems:', err);
      this._loadRetryCount += 1;
      this._nextLoadRetryAt = Date.now() + 8000;
      this._loadFailed = true;
      this._loadPromise = null;
    });

    return this._loadPromise;
  }

  unlock() {
    if (this.isBackgroundMuted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      this._audioUnlocked = true;
      this._removeUnlockListeners();
      if (this.isActive && this._buffersReady && !this.isPlayingNodes) {
        this._ensureNodesStarted();
      }
      return;
    }
    try {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this.isBackgroundMuted) {
            try { ctx.suspend()?.catch?.(() => {}); } catch (_) {}
            return;
          }
          if (this.audioCtx && this.audioCtx.state === 'running') {
            this._audioUnlocked = true;
            this._removeUnlockListeners();
            if (this.isActive) {
              this._ensureNodesStarted();
              this._startFadeLoop();
            }
          }
        }).catch(() => {});
      }
    } catch (_) {}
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

    if (ctx && (this.isActive || this._hasAudibleCurrent())) {
      if (ctx.state === 'suspended') {
        try {
          const p = ctx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (!this.isBackgroundMuted && this.isActive) {
                if (this._buffersReady && !this.isPlayingNodes) {
                  this._ensureNodesStarted();
                }
                this._applyGains();
                if (this._needsFadeStep()) this._startFadeLoop();
              }
            }).catch(() => {
              this._attachUnlockListeners();
            });
          }
        } catch (_) {
          this._attachUnlockListeners();
        }
      }
      if (this.isActive && this._buffersReady && !this.isPlayingNodes) {
        this._ensureNodesStarted();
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
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.unlock();
      }
      if (this._buffersReady && !this.isPlayingNodes) {
        this._ensureNodesStarted();
      }
      if (this._needsFadeStep()) {
        this._startFadeLoop();
      }
    }
  }

  _hasPositiveTarget() {
    return (
      this.targetVolumes.drums > 0.001 ||
      this.targetVolumes.bass > 0.001 ||
      this.targetVolumes.other > 0.001
    );
  }

  _hasAudibleCurrent() {
    return (
      this.currentVolumes.drums > 0.001 ||
      this.currentVolumes.bass > 0.001 ||
      this.currentVolumes.other > 0.001
    );
  }

  _needsFadeStep() {
    for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
      const key = COMBAT_MUSIC_STEM_KEYS[i];
      if (Math.abs(this.currentVolumes[key] - this.targetVolumes[key]) > 0.001) {
        return true;
      }
    }
    return false;
  }

  setCombatState({ active = false, enemyCount = 0, suppressed = false, bossDuckFactor = 1.0 } = {}) {
    const safeCount = Math.max(0, Math.floor(Number(enemyCount) || 0));
    const safeDuck = Math.max(0, Math.min(1, Number.isFinite(bossDuckFactor) ? bossDuckFactor : 1.0));
    const duckChanged = Math.abs(safeDuck - this.bossDuckFactor) > 0.002;

    this.isActive = Boolean(active);
    this.isSuppressed = Boolean(suppressed);
    this.enemyCount = safeCount;
    this.bossDuckFactor = safeDuck;

    if (!this.isActive || this.isSuppressed) {
      this.targetVolumes.drums = 0;
      this.targetVolumes.bass = 0;
      this.targetVolumes.other = 0;
    } else if (safeCount < COMBAT_MUSIC_THRESHOLDS.drumsMinEnemies) {
      this.targetVolumes.drums = COMBAT_MUSIC_IDLE_DRUMS_VOLUME;
      this.targetVolumes.bass = 0;
      this.targetVolumes.other = 0;
    } else {
      this.targetVolumes.drums = 1;
      this.targetVolumes.bass = safeCount >= COMBAT_MUSIC_THRESHOLDS.bassMinEnemies ? 1 : 0;
      this.targetVolumes.other = safeCount >= COMBAT_MUSIC_THRESHOLDS.otherMinEnemies ? 1 : 0;
    }

    if (this.isActive) {
      if (!this._buffersReady && !this._loadPromise) {
        this.preload();
      }
      if (!this.isBackgroundMuted && this._buffersReady && !this.isPlayingNodes) {
        this._ensureNodesStarted();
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
    this.targetVolumes.drums = 0;
    this.targetVolumes.bass = 0;
    this.targetVolumes.other = 0;
    this._removeUnlockListeners();

    if (immediate || !this.isPlayingNodes) {
      this.currentVolumes.drums = 0;
      this.currentVolumes.bass = 0;
      this.currentVolumes.other = 0;
      this._stopNodes();
      this._applyGains();
      this._stopFadeLoop();
      return;
    }

    if (!this.isBackgroundMuted) {
      this._startFadeLoop();
    }
  }

  _ensureNodesStarted() {
    if (this.isBackgroundMuted || this.isPlayingNodes || !this._buffersReady) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        const p = ctx.resume();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (this.audioCtx && this.audioCtx.state === 'running') {
              this._audioUnlocked = true;
              this._removeUnlockListeners();
            }
          }).catch(() => {
            this._attachUnlockListeners();
          });
        }
      } catch (_) {
        this._attachUnlockListeners();
      }
      if (ctx.state === 'suspended') {
        this._attachUnlockListeners();
      }
    } else {
      this._audioUnlocked = true;
    }

    const startOffset = COMBAT_MUSIC_LOOP_CONFIG.introStartSec;
    const startAt = ctx.currentTime + 0.04;

    for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
      const key = COMBAT_MUSIC_STEM_KEYS[i];
      const buffer = this.stemBuffers[key];
      const gainNode = this.stemGains[key];
      if (!buffer || !gainNode) continue;

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.loopStart = COMBAT_MUSIC_LOOP_CONFIG.loopStartSec;
      src.loopEnd = Math.min(COMBAT_MUSIC_LOOP_CONFIG.loopEndSec, buffer.duration);
      src.connect(gainNode);
      try {
        src.start(startAt, Math.min(startOffset, Math.max(0, buffer.duration - 0.1)));
      } catch (_) {
        src.start(startAt);
      }
      this.stemSources[key] = src;
    }

    this.isPlayingNodes = true;
    this._applyGains();
  }

  _stopNodes() {
    for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
      const key = COMBAT_MUSIC_STEM_KEYS[i];
      const src = this.stemSources[key];
      this.stemSources[key] = null;
      if (!src) continue;
      try {
        src.stop();
      } catch (_) {}
      try {
        src.disconnect();
      } catch (_) {}
    }
    this.isPlayingNodes = false;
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

    for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
      const key = COMBAT_MUSIC_STEM_KEYS[i];
      const gainNode = this.stemGains[key];
      if (!gainNode) continue;
      const linear = Math.max(0, Math.min(1, this.currentVolumes[key] || 0));
      const shaped = linear <= 0.0005 ? 0 : Math.pow(linear, 1.35);
      try {
        gainNode.gain.setTargetAtTime(shaped, now, 0.035);
      } catch (_) {
        gainNode.gain.value = shaped;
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

      if (this.isActive && this._buffersReady && !this.isPlayingNodes) {
        this._ensureNodesStarted();
      }

      const fadeInSec = 1.15;
      const fadeOutSec = this.isSuppressed ? 1.45 : 2.35;
      let anyChanging = false;

      for (let i = 0; i < COMBAT_MUSIC_STEM_KEYS.length; i++) {
        const key = COMBAT_MUSIC_STEM_KEYS[i];
        const cur = this.currentVolumes[key];
        const target = this.targetVolumes[key];
        if (cur < target) {
          const next = Math.min(target, cur + dt / fadeInSec);
          this.currentVolumes[key] = next;
          if (Math.abs(next - target) > 0.001) anyChanging = true;
        } else if (cur > target) {
          const next = Math.max(target, cur - dt / fadeOutSec);
          this.currentVolumes[key] = next;
          if (Math.abs(next - target) > 0.001) anyChanging = true;
        }
      }

      this._applyGains();

      const hasAudible = this._hasAudibleCurrent();

      // Only stop nodes after leaving an active run (menu / game over); during runs keep all stems playing silently
      if (!this.isActive && !hasAudible) {
        if (this.isPlayingNodes) {
          this._stopNodes();
        }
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

export const MAIN_MENU_MUSIC_URL = '/assets/aistudio/The_Last_Pale_Light_a169aaad.mp3';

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
    this.fadeDuration = 1.6;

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
    audio.preload = 'auto';
    audio.volume = 0;
    audio._pendingSeekSec = null;
    audio.addEventListener('loadedmetadata', () => {
      if (audio._pendingSeekSec !== null) {
        const target = audio._pendingSeekSec;
        audio._pendingSeekSec = null;
        try { audio.currentTime = target; } catch (_) {}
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
        initialStartSec: 0.0,
        loopStartSec: baseLoopStart,
        loopEndSec: baseLoopEnd,
        crossfadeSec: baseCrossfade
      };
    }

    const loopEndSec = Math.min(baseLoopEnd, Math.max(20, dur - 0.5));
    const loopStartSec = Math.max(0, Math.min(baseLoopStart, Math.max(0, loopEndSec - 4)));
    const crossfadeSec = Math.max(0.25, Math.min(baseCrossfade, Math.max(0.5, (loopEndSec - loopStartSec) * 0.25)));
    return {
      initialStartSec: 0.0,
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

    if (!this.isCrossfading) {
      if (curTime < crossfadeTriggerSec) return;

      this.isCrossfading = true;
      this.crossfadeElapsed = Math.max(0, curTime - crossfadeTriggerSec);
      if (standbyDeck && !this.isBackgroundMuted) {
        if (Math.abs((standbyDeck.currentTime || 0) - loopCfg.loopStartSec) > 0.08) {
          this._seekAudio(standbyDeck, loopCfg.loopStartSec);
        }
        standbyDeck.muted = false;
        standbyDeck.volume = 0;
        try {
          const p = standbyDeck.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {});
          }
        } catch (_) {}
      }
    } else {
      this.crossfadeElapsed = Math.max(this.crossfadeElapsed + dt, Math.max(0, curTime - crossfadeTriggerSec));
    }

    const standbyPlaying = Boolean(standbyDeck && !standbyDeck.paused && !standbyDeck.ended);
    if (!standbyPlaying) {
      if (curTime >= loopCfg.loopEndSec) {
        this._seekAudio(activeDeck, loopCfg.loopStartSec);
        this.isCrossfading = false;
        this.crossfadeElapsed = 0;
        this.gains[activeIdx] = 1;
        this.gains[standbyIdx] = 0;
        this.applyAudioVolume();
      }
      return;
    }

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

  startMenuMusic({ restart = false, fadeDuration = 1.6 } = {}) {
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
    this.fadeDuration = Math.max(0.2, Number(fadeDuration) || 1.6);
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
    if (this.isBackgroundMuted || !this.audio || !this.shouldPlay || this.musicVolume <= 0) return;
    try {
      this.audio.muted = false;
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          if (this.isBackgroundMuted || !this.shouldPlay) {
            if (!this.audio.paused) this.audio.pause();
            this.audio.muted = true;
            this.audio.volume = 0;
            return;
          }
          this._audioUnlocked = true;
          this._removeUnlockListeners();
          this._startFadeLoop();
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
