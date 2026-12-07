export type RegionalMusicId = 'ayse_antakya' | 'gel_canim';

export type VoiceCueId =
  | 'naber_kardesim'
  | 'mehmet_amca'
  | 'iyidir_senden'
  | 'iyi_iste_takiliyoruz'
  | 'antakya_trafigi'
  | 'hayirli_isler'
  | 'hatice_abla_sohbet'
  | 'nasilsin_mert'
  | 'antakya_tarihi_guzellik';

export interface MusicTrackDef {
  id: RegionalMusicId;
  title: string;
  artist: string;
  src: string;
  format: 'm4a' | 'mp3' | 'wav' | 'ogg';
}

export interface VoiceCueDef {
  id: VoiceCueId;
  src: string;
  transcript: string;
  scene:
    | 'street_chat'
    | 'mehmet_manav'
    | 'traffic'
    | 'shop_greeting'
    | 'neighborhood_greeting'
    | 'friendly_greeting'
    | 'historic_landmark';
  cooldownSec: number;
}

export const DEFAULT_GAME_MUSIC_LABEL = 'Antakya Sokakları · Oyun Müziği';
export const REGIONAL_INTERLUDE_DURATION_SEC = 20;
export const REGIONAL_INTERLUDE_COOLDOWN_SEC = 44;
export const MOSQUE_ADHAN_RADIUS = 78;
export const MOSQUE_ADHAN_SRC =
  '/assets/aistudio/Y_zy_llar_sonra_Granada__spanya_da_ezan_okunuyor..__zhEp42WA03A___4c34f3e8.m4a';

export const REGIONAL_MUSIC_TRACKS: Record<RegionalMusicId, MusicTrackDef> = {
  ayse_antakya: {
    id: 'ayse_antakya',
    title: 'Ayşane',
    artist: 'Madettin Subaşı',
    src: '/assets/aistudio/MADETT_N_SUBA_I-AY_ANE__BUBjA0Dai1k___28848ec6.m4a',
    format: 'm4a',
  },
  gel_canim: {
    id: 'gel_canim',
    title: 'Gel Canım Gel Canım',
    artist: 'Yusuf Johar',
    src: '/assets/aistudio/YUSUF_JOHAR_2016_GEL_CANIM_GEL_CANIM__YEN___ie7rqBiwSDc___4a8b803b.m4a',
    format: 'm4a',
  },
};

export const SCENE_VOICE_CUES: Record<VoiceCueId, VoiceCueDef> = {
  naber_kardesim: {
    id: 'naber_kardesim',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_37AM__1__ce53ea4e.wav',
    transcript: 'O! Naber kardeşim?',
    scene: 'street_chat',
    cooldownSec: 20,
  },
  mehmet_amca: {
    id: 'mehmet_amca',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_37AM_acd41d05.wav',
    transcript: 'Mehmet amca kolay gelsin.',
    scene: 'mehmet_manav',
    cooldownSec: 26,
  },
  iyidir_senden: {
    id: 'iyidir_senden',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_38AM_80093f27.wav',
    transcript: 'İyidir, senden naber?',
    scene: 'street_chat',
    cooldownSec: 20,
  },
  iyi_iste_takiliyoruz: {
    id: 'iyi_iste_takiliyoruz',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_39AM_d1ff7615.wav',
    transcript: 'İyi işte, ne olsun. Takılıyoruz öyle.',
    scene: 'street_chat',
    cooldownSec: 22,
  },
  antakya_trafigi: {
    id: 'antakya_trafigi',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_40AM__1__6bd16602.wav',
    transcript: 'Yahu kardeşim şu Antakya’nın çilesi bir bitmedi gitti. Şu trafiğe bir baksana!',
    scene: 'traffic',
    cooldownSec: 36,
  },
  hayirli_isler: {
    id: 'hayirli_isler',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_11_40AM_4481ba79.wav',
    transcript: 'Hayırlı işler usta!',
    scene: 'shop_greeting',
    cooldownSec: 24,
  },
  hatice_abla_sohbet: {
    id: 'hatice_abla_sohbet',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_12_18PM_2329ed21.wav',
    transcript: 'Ah, nasılsın Mert? — İyiyim Hatice ablacığım, sen?',
    scene: 'neighborhood_greeting',
    cooldownSec: 34,
  },
  nasilsin_mert: {
    id: 'nasilsin_mert',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_12_17PM_40936f5e.wav',
    transcript: 'Hıh, nasılsın Mert?',
    scene: 'friendly_greeting',
    cooldownSec: 24,
  },
  antakya_tarihi_guzellik: {
    id: 'antakya_tarihi_guzellik',
    src: '/assets/aistudio/Generated_Audio_December_06__2026_-_12_10PM_db391d3c.wav',
    transcript: 'Antakya ne kadar sarsıcı depremlerle yıkılsa da o tarihi güzelliğini asla kaybetmiyor.',
    scene: 'historic_landmark',
    cooldownSec: 46,
  },
};

export function getMusicTrackForDistrict(districtName: string): RegionalMusicId {
  const lower = districtName.toLowerCase();
  if (
    lower.includes('harbiye') ||
    lower.includes('defne') ||
    lower.includes('kurtuluş') ||
    lower.includes('saraykent') ||
    lower.includes('hürriyet') ||
    lower.includes('kışlasaray') ||
    lower.includes('sümerler') ||
    lower.includes('akasya') ||
    lower.includes('esentepe') ||
    lower.includes('aksaray') ||
    lower.includes('çekmece') ||
    lower.includes('subaşı') ||
    lower.includes('migros') ||
    lower.includes('şok')
  ) {
    return 'gel_canim';
  }
  return 'ayse_antakya';
}

export function isVibrantInterludeDistrict(districtName: string): boolean {
  const lower = districtName.toLowerCase();
  return (
    lower.includes('uzun çarşı') ||
    lower.includes('köprübaşı') ||
    lower.includes('harbiye') ||
    lower.includes('kurtuluş') ||
    lower.includes('hürriyet') ||
    lower.includes('künefe') ||
    lower.includes('otogar') ||
    lower.includes('migros') ||
    lower.includes('bi\u0307m') ||
    lower.includes('bim') ||
    lower.includes('a101') ||
    lower.includes('şok') ||
    lower.includes('kışlasaray') ||
    lower.includes('defne')
  );
}

interface MusicDeck {
  trackId: RegionalMusicId | null;
  audio: HTMLAudioElement | null;
  volume: number;
  targetVolume: number;
  failed: boolean;
}

interface QueuedVoiceItem {
  cueId?: VoiceCueId;
  customSrc?: string;
  transcript: string;
  onSubtitle?: (line: string) => void;
}

export class HatayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPhase = 0;
  private sirenActiveStrength = 0;
  private muted = false;
  private musicEnabled = false;
  private radioStation = 1;
  private radioStep = 0;
  private radioTimer = 0;

  // Game's own gentle Mediterranean/Anatolian ambient soundtrack
  private ambientTimer = 0;
  private ambientStep = 0;
  private ambientLevel = 0;

  // Dual-deck intermittent regional music crossfader (short interludes, not constant looping)
  private decks: [MusicDeck, MusicDeck] = [
    { trackId: null, audio: null, volume: 0, targetVolume: 0, failed: false },
    { trackId: null, audio: null, volume: 0, targetVolume: 0, failed: false },
  ];
  private activeDeckIdx: 0 | 1 = 0;
  private desiredTrackId: RegionalMusicId | null = null;
  private currentMusicLabel = DEFAULT_GAME_MUSIC_LABEL;
  private musicBaseVolume = 0.28;
  private interludeActive = false;
  private interludeRemainingSec = 0;
  private interludeCooldownUntil = -1;
  private lastInterludeDistrict = '';

  // Scene-based voiceover queue & cooldowns
  private voiceCache = new Map<string, HTMLAudioElement>();
  private failedUrls = new Set<string>();
  private voiceCooldowns = new Map<string, number>();
  private voiceQueue: QueuedVoiceItem[] = [];
  private activeVoiceEl: HTMLAudioElement | null = null;
  private voiceSpeakingTimer = 0;
  private voiceSilenceTail = 0;

  // Proximity Mosque Ezan audio (authentic Adhan .m4a recording + WebAudio fallback)
  private adhanAudio: HTMLAudioElement | null = null;
  private adhanFailed = false;
  private adhanPlayPending = false;
  private adhanGain: GainNode | null = null;
  private adhanDelay: DelayNode | null = null;
  private adhanFeedback: GainNode | null = null;
  private adhanLevel = 0;
  private adhanTargetLevel = 0;
  private adhanPhraseIdx = 0;
  private adhanNoteTimer = 0;
  private adhanWasActive = false;

  public init() {
    if (typeof window === 'undefined') return;
    this.ensureAdhanAudio();
    this.resumeAdhanIfPending();
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.resumeActiveMusicIfUnlocked();
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.56;
    this.masterGain.connect(this.ctx.destination);

    // Game's own procedural soundtrack sub-mix
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0;
    this.ambientGain.connect(this.masterGain);

    // Mosque Ezan sub-mix with subtle courtyard reverb tail
    this.adhanGain = this.ctx.createGain();
    this.adhanGain.gain.value = 0;
    this.adhanGain.connect(this.masterGain);
    this.adhanDelay = this.ctx.createDelay(0.6);
    this.adhanDelay.delayTime.value = 0.19;
    this.adhanFeedback = this.ctx.createGain();
    this.adhanFeedback.gain.value = 0.28;
    const adhanWet = this.ctx.createGain();
    adhanWet.gain.value = 0.34;
    this.adhanGain.connect(this.adhanDelay);
    this.adhanDelay.connect(this.adhanFeedback);
    this.adhanFeedback.connect(this.adhanDelay);
    this.adhanDelay.connect(adhanWet);
    adhanWet.connect(this.masterGain);

    // Continuous subtle engine hum (quiet unless driving)
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;
    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 240;
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineOsc.connect(engineFilter);
    engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);
    this.engineOsc.start();

    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'triangle';
    this.sirenOsc.frequency.value = 620;
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;
    this.sirenOsc.connect(this.sirenGain);
    this.sirenGain.connect(this.masterGain);
    this.sirenOsc.start();

    this.resumeActiveMusicIfUnlocked();
    this.resumeAdhanIfPending();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      for (const deck of this.decks) {
        deck.targetVolume = 0;
        if (deck.audio && !deck.audio.paused) {
          deck.audio.pause();
        }
      }
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
    } else {
      this.resumeActiveMusicIfUnlocked();
    }
  }

  private resumeActiveMusicIfUnlocked() {
    if (this.muted || !this.musicEnabled || this.isVoiceBlockingMusic()) return;
    if (!this.interludeActive || this.interludeRemainingSec <= 0) return;
    const deck = this.decks[this.activeDeckIdx];
    if (deck.audio && deck.trackId && deck.audio.paused && !deck.failed) {
      void deck.audio.play().catch(() => {
        // Ignore browser autoplay block until next user gesture
      });
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.56, this.ctx.currentTime, 0.04);
    }
    if (muted) {
      for (const deck of this.decks) {
        if (deck.audio) {
          deck.audio.volume = 0;
          deck.audio.pause();
        }
      }
      if (this.adhanAudio) {
        this.adhanAudio.volume = 0;
        if (!this.adhanAudio.paused) {
          this.adhanAudio.pause();
        }
      }
      this.adhanLevel = 0;
      this.adhanTargetLevel = 0;
      this.adhanWasActive = false;
      this.adhanPlayPending = false;
      this.stopActiveVoice();
    } else {
      this.resumeActiveMusicIfUnlocked();
      this.resumeAdhanIfPending();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getMosqueAdhanLevel(): number {
    return this.adhanLevel;
  }

  public isMosqueAdhanAudioPlaying(): boolean {
    return Boolean(this.adhanAudio && !this.adhanFailed && !this.adhanAudio.paused);
  }

  private ensureAdhanAudio(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined' || this.adhanFailed || this.failedUrls.has(MOSQUE_ADHAN_SRC)) {
      return null;
    }
    if (!this.adhanAudio) {
      try {
        const el = new Audio(MOSQUE_ADHAN_SRC);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0;
        el.addEventListener('error', () => {
          this.adhanFailed = true;
          this.failedUrls.add(MOSQUE_ADHAN_SRC);
        });
        this.adhanAudio = el;
      } catch {
        this.adhanFailed = true;
        return null;
      }
    }
    return this.adhanAudio;
  }

  private tryPlayAdhanAudio() {
    const el = this.ensureAdhanAudio();
    if (!el || this.muted || this.adhanTargetLevel <= 0) return;
    el.volume = Math.max(0.12, Math.min(1, this.adhanLevel * 0.94));
    if (el.paused) {
      this.adhanPlayPending = false;
      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          void p.catch(() => {
            this.adhanPlayPending = true;
          });
        }
      } catch {
        this.adhanPlayPending = true;
      }
    }
  }

  private resumeAdhanIfPending() {
    if (this.muted || this.adhanTargetLevel <= 0) return;
    if (this.adhanPlayPending || (this.adhanWasActive && (!this.adhanAudio || this.adhanAudio.paused))) {
      this.adhanPlayPending = false;
      this.tryPlayAdhanAudio();
    }
  }

  public updateMosqueAdhan(nearestDistMeters: number, isPlaying: boolean, dt = 0.05) {
    const active = !this.muted && isPlaying && nearestDistMeters < MOSQUE_ADHAN_RADIUS;
    this.adhanTargetLevel = active
      ? Math.max(0.24, Math.min(1.0, (MOSQUE_ADHAN_RADIUS - nearestDistMeters) / 48))
      : 0;

    const fadeRate = active ? 6.0 : 10.5;
    this.adhanLevel += (this.adhanTargetLevel - this.adhanLevel) * Math.min(1, Math.max(0.02, dt) * fadeRate);
    if (!active && this.adhanLevel < 0.015) {
      this.adhanLevel = 0;
    }

    if (active && !this.adhanWasActive) {
      this.adhanNoteTimer = 0;
      this.adhanPlayPending = false;
    }
    this.adhanWasActive = active;

    // 1. Real Adhan .m4a audio recording (works regardless of AudioContext unlock state)
    const adhanEl = !this.adhanFailed ? this.ensureAdhanAudio() : null;
    if (adhanEl) {
      if (!active) {
        this.adhanPlayPending = false;
        adhanEl.volume = Math.max(0, Math.min(1, this.adhanLevel * 0.94));
        if (this.adhanLevel === 0 && !adhanEl.paused) {
          adhanEl.pause();
          try {
            adhanEl.currentTime = 0;
          } catch {
            // Ignore seek before metadata loaded
          }
        }
      } else {
        adhanEl.volume = Math.max(0.12, Math.min(1, this.adhanLevel * 0.94));
        if (adhanEl.paused && !this.adhanPlayPending) {
          this.tryPlayAdhanAudio();
        }
      }
      if (this.ctx && this.adhanGain) {
        this.adhanGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
      return;
    }

    // 2. Fallback WebAudio synth only if HTMLAudio is unavailable or failed
    if (!this.ctx || !this.adhanGain) return;
    const now = this.ctx.currentTime;
    if (!active) {
      this.adhanGain.gain.setTargetAtTime(0, now, 0.045);
      this.adhanNoteTimer = 0;
      return;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
      return;
    }
    this.adhanGain.gain.setTargetAtTime(this.adhanLevel * 0.90, now, 0.05);
    this.adhanNoteTimer -= Math.max(0.001, dt);
    if (this.adhanNoteTimer <= 0) {
      this.adhanNoteTimer = this.triggerEzanSynthPhrase();
    }
  }

  private triggerEzanSynthPhrase(): number {
    if (!this.ctx || !this.adhanGain || this.muted) return 0.7;
    const now = this.ctx.currentTime;
    // Soulful Hicaz Makam Ezan cadences (freqs in Hz, durations in sec)
    const hicazPhrases: { notes: [number, number][]; pause: number }[] = [
      { notes: [[293.66, 0.65], [311.13, 0.55], [369.99, 0.95], [392.0, 0.85], [369.99, 0.7]], pause: 0.65 }, // Allahu Ekber
      { notes: [[369.99, 0.5], [392.0, 0.65], [440.0, 1.05], [392.0, 0.6], [369.99, 0.75], [311.13, 0.6]], pause: 0.7 }, // Eşhedü en lâ...
      { notes: [[311.13, 0.55], [369.99, 0.75], [440.0, 0.95], [466.16, 0.75], [440.0, 0.8], [392.0, 0.7]], pause: 0.68 }, // Hayya ale's-salâh
      { notes: [[369.99, 0.55], [311.13, 0.65], [293.66, 1.15], [277.18, 0.45], [293.66, 0.95]], pause: 0.9 }, // Lâ ilâhe illallah
    ];
    const phrase = hicazPhrases[this.adhanPhraseIdx % hicazPhrases.length];
    this.adhanPhraseIdx = (this.adhanPhraseIdx + 1) % hicazPhrases.length;

    let offset = 0;
    for (const [freq, dur] of phrase.notes) {
      const startT = now + offset;
      const oscMain = this.ctx.createOscillator();
      const oscChorus = this.ctx.createOscillator();
      const oscSub = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      const formant1 = this.ctx.createBiquadFilter();
      const formant2 = this.ctx.createBiquadFilter();
      const lp = this.ctx.createBiquadFilter();
      const nGain = this.ctx.createGain();

      oscMain.type = 'sawtooth';
      oscChorus.type = 'triangle';
      oscSub.type = 'sine';
      oscMain.frequency.setValueAtTime(freq * 0.985, startT);
      oscMain.frequency.linearRampToValueAtTime(freq, startT + 0.08);
      oscChorus.frequency.setValueAtTime(freq * 2.003, startT);
      oscSub.frequency.setValueAtTime(freq * 0.5, startT);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.1, startT);
      vibGain.gain.setValueAtTime(freq * 0.011, startT);
      vib.connect(vibGain);
      vibGain.connect(oscMain.frequency);

      formant1.type = 'bandpass';
      formant1.frequency.setValueAtTime(680, startT);
      formant1.Q.setValueAtTime(1.1, startT);

      formant2.type = 'peaking';
      formant2.frequency.setValueAtTime(1180, startT);
      formant2.gain.setValueAtTime(6.0, startT);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, startT);

      nGain.gain.setValueAtTime(0.001, startT);
      nGain.gain.linearRampToValueAtTime(0.72, startT + 0.12);
      nGain.gain.setValueAtTime(0.66, startT + dur * 0.72);
      nGain.gain.exponentialRampToValueAtTime(0.001, startT + dur);

      oscMain.connect(formant1);
      formant1.connect(formant2);
      formant2.connect(lp);
      oscChorus.connect(lp);
      oscSub.connect(lp);
      lp.connect(nGain);
      nGain.connect(this.adhanGain);

      oscMain.start(startT);
      oscChorus.start(startT);
      oscSub.start(startT);
      vib.start(startT);
      oscMain.stop(startT + dur + 0.04);
      oscChorus.stop(startT + dur + 0.04);
      oscSub.stop(startT + dur + 0.04);
      vib.stop(startT + dur + 0.04);

      offset += dur * 0.92;
    }

    return offset + phrase.pause;
  }

  public isVoiceBlockingMusic(): boolean {
    return (
      Boolean(this.activeVoiceEl) ||
      this.voiceSpeakingTimer > 0 ||
      this.voiceQueue.length > 0 ||
      this.voiceSilenceTail > 0
    );
  }

  public isRegionalInterludeActive(): boolean {
    return this.interludeActive && this.interludeRemainingSec > 0;
  }

  public getAmbientMusicLevel(): number {
    return this.ambientLevel;
  }

  public getCurrentMusicLabel(): string {
    return this.currentMusicLabel;
  }

  public setRadioStation(stationId: number) {
    this.radioStation = stationId;
    this.radioStep = 0;
  }

  /**
   * Triggers a brief regional song interlude (18–20s) when visiting vibrant Antakya districts/spots.
   * Outside these short interludes, the game's own procedural exploration score plays seamlessly.
   */
  public setRegionalMusicForDistrict(
    districtName: string,
    nowSec = 0,
    forceInterlude = false
  ): { changed: boolean; label: string; startedInterlude: boolean } {
    this.musicEnabled = true;
    const nextTrackId = getMusicTrackForDistrict(districtName);
    const track = REGIONAL_MUSIC_TRACKS[nextTrackId];
    const interludeLabel = `${track.artist} — ${track.title}`;

    const shouldStart =
      forceInterlude ||
      (this.lastInterludeDistrict !== districtName &&
        !this.interludeActive &&
        nowSec >= this.interludeCooldownUntil &&
        isVibrantInterludeDistrict(districtName));

    if (!shouldStart) {
      if (!this.interludeActive) {
        this.currentMusicLabel = DEFAULT_GAME_MUSIC_LABEL;
      }
      return {
        changed: false,
        label: this.currentMusicLabel,
        startedInterlude: false,
      };
    }

    const trackChanged = this.desiredTrackId !== nextTrackId || !this.interludeActive;
    this.desiredTrackId = nextTrackId;
    this.lastInterludeDistrict = districtName;
    this.interludeActive = true;
    this.interludeRemainingSec = REGIONAL_INTERLUDE_DURATION_SEC;
    this.interludeCooldownUntil =
      nowSec + REGIONAL_INTERLUDE_DURATION_SEC + REGIONAL_INTERLUDE_COOLDOWN_SEC;
    this.currentMusicLabel = interludeLabel;

    if (typeof Audio === 'undefined') {
      return { changed: trackChanged, label: interludeLabel, startedInterlude: true };
    }

    const oldDeck = this.decks[this.activeDeckIdx];
    if (oldDeck.trackId !== nextTrackId) {
      oldDeck.targetVolume = 0;
      const nextIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
      this.activeDeckIdx = nextIdx;
    }

    const newDeck = this.decks[this.activeDeckIdx];
    if (newDeck.audio && newDeck.trackId !== nextTrackId) {
      newDeck.audio.pause();
      newDeck.audio.src = '';
      newDeck.audio = null;
    }

    if (!newDeck.audio) {
      try {
        const el = new Audio(track.src);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0;
        el.addEventListener('error', () => {
          newDeck.failed = true;
          this.failedUrls.add(track.src);
        });
        newDeck.audio = el;
        newDeck.failed = false;
      } catch {
        newDeck.failed = true;
      }
    }

    newDeck.trackId = nextTrackId;
    newDeck.volume = newDeck.audio ? newDeck.audio.volume : 0;
    newDeck.targetVolume = this.isVoiceBlockingMusic() ? 0 : this.musicBaseVolume;

    if (!this.muted && !this.isVoiceBlockingMusic() && newDeck.audio && !newDeck.failed) {
      void newDeck.audio.play().catch(() => {
        // Autoplay will resume cleanly on the next pointer/key gesture via init()
      });
    }

    return { changed: trackChanged, label: interludeLabel, startedInterlude: true };
  }

  public canPlayVoiceCue(cueId: VoiceCueId, nowSec: number): boolean {
    const def = SCENE_VOICE_CUES[cueId];
    if (!def) return false;
    const readyAt = this.voiceCooldowns.get(cueId) ?? 0;
    return nowSec >= readyAt;
  }

  public triggerVoiceCue(
    cueId: VoiceCueId,
    nowSec: number,
    onSubtitle?: (line: string) => void,
    bypassCooldown = false
  ): boolean {
    const def = SCENE_VOICE_CUES[cueId];
    if (!def) return false;
    if (!bypassCooldown && !this.canPlayVoiceCue(cueId, nowSec)) {
      return false;
    }
    this.voiceCooldowns.set(cueId, nowSec + def.cooldownSec);
    this.enqueueVoice({
      cueId,
      customSrc: def.src,
      transcript: def.transcript,
      onSubtitle,
    });
    return true;
  }

  public triggerConversationSequence(
    cueIds: VoiceCueId[],
    nowSec: number,
    _gapMs = 2100,
    onSubtitle?: (line: string) => void
  ): boolean {
    if (cueIds.length === 0) return false;
    if (!this.canPlayVoiceCue(cueIds[0], nowSec)) return false;

    for (const id of cueIds) {
      const def = SCENE_VOICE_CUES[id];
      if (def) {
        this.voiceCooldowns.set(id, nowSec + def.cooldownSec);
      }
    }

    for (const id of cueIds) {
      const def = SCENE_VOICE_CUES[id];
      if (def) {
        this.enqueueVoice({
          cueId: id,
          customSrc: def.src,
          transcript: def.transcript,
          onSubtitle,
        });
      }
    }
    return true;
  }

  public playCustomVoiceFile(src: string, fallbackText: string, onSubtitle?: (line: string) => void) {
    this.enqueueVoice({ customSrc: src, transcript: fallbackText, onSubtitle });
  }

  private silenceMusicForSpeechImmediately() {
    this.ambientLevel = 0;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
    for (const deck of this.decks) {
      deck.targetVolume = 0;
      deck.volume = 0;
      if (deck.audio) {
        deck.audio.volume = 0;
        if (!deck.audio.paused) {
          deck.audio.pause();
        }
      }
    }
  }

  private enqueueVoice(item: QueuedVoiceItem) {
    if (this.muted) {
      item.onSubtitle?.(item.transcript);
      return;
    }
    this.silenceMusicForSpeechImmediately();
    if (this.activeVoiceEl || this.voiceSpeakingTimer > 0) {
      if (this.voiceQueue.length < 4) {
        this.voiceQueue.push(item);
      }
      return;
    }
    this.playVoiceItemNow(item);
  }

  private playVoiceItemNow(item: QueuedVoiceItem) {
    item.onSubtitle?.(item.transcript);
    this.silenceMusicForSpeechImmediately();

    const src = item.customSrc;
    if (typeof Audio === 'undefined' || !src || this.failedUrls.has(src)) {
      this.speakFallback(item.transcript);
      return;
    }

    let el = this.voiceCache.get(src);
    if (!el) {
      try {
        el = new Audio(src);
        el.preload = 'auto';
        this.voiceCache.set(src, el);
      } catch {
        this.failedUrls.add(src);
        this.speakFallback(item.transcript);
        return;
      }
    }

    try {
      el.currentTime = 0;
      el.volume = 0.9;
      this.activeVoiceEl = el;
      this.voiceSpeakingTimer = 10.0;
      this.voiceSilenceTail = 0.3;

      const handleFinish = () => {
        if (this.activeVoiceEl === el) {
          this.activeVoiceEl = null;
          this.voiceSpeakingTimer = 0;
          this.voiceSilenceTail = 0.3;
          this.pumpVoiceQueue();
        }
      };

      el.onended = handleFinish;
      el.onerror = () => {
        this.failedUrls.add(src);
        if (this.activeVoiceEl === el) {
          this.activeVoiceEl = null;
          this.voiceSpeakingTimer = 0;
        }
        this.speakFallback(item.transcript);
      };

      void el.play().catch(() => {
        if (this.activeVoiceEl === el) {
          this.activeVoiceEl = null;
          this.voiceSpeakingTimer = 0;
        }
        this.speakFallback(item.transcript);
      });
    } catch {
      this.activeVoiceEl = null;
      this.voiceSpeakingTimer = 0;
      this.speakFallback(item.transcript);
    }
  }

  private speakFallback(text: string) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.voiceSpeakingTimer = 0;
      this.pumpVoiceQueue();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      utter.rate = 1.02;
      utter.volume = 0.78;
      this.voiceSpeakingTimer = 2.8;
      this.voiceSilenceTail = 0.3;
      utter.onend = () => {
        this.voiceSpeakingTimer = 0;
        this.voiceSilenceTail = 0.3;
        this.pumpVoiceQueue();
      };
      utter.onerror = () => {
        this.voiceSpeakingTimer = 0;
        this.pumpVoiceQueue();
      };
      window.speechSynthesis.speak(utter);
    } catch {
      this.voiceSpeakingTimer = 0;
      this.pumpVoiceQueue();
    }
  }

  private pumpVoiceQueue() {
    if (this.voiceQueue.length > 0 && !this.muted) {
      const next = this.voiceQueue.shift();
      if (next) {
        this.playVoiceItemNow(next);
      }
    }
  }

  private stopActiveVoice() {
    if (this.activeVoiceEl) {
      this.activeVoiceEl.pause();
      this.activeVoiceEl = null;
    }
    this.voiceQueue.length = 0;
    this.voiceSpeakingTimer = 0;
    this.voiceSilenceTail = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public silenceLoops() {
    this.musicEnabled = false;
    this.ambientLevel = 0;
    this.adhanLevel = 0;
    this.adhanTargetLevel = 0;
    this.adhanWasActive = false;
    this.adhanPlayPending = false;
    this.sirenActiveStrength = 0;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, t, 0.05);
      if (this.sirenGain) this.sirenGain.gain.setTargetAtTime(0, t, 0.05);
      if (this.ambientGain) this.ambientGain.gain.setTargetAtTime(0, t, 0.05);
      if (this.adhanGain) this.adhanGain.gain.setTargetAtTime(0, t, 0.04);
    }
    if (this.adhanAudio) {
      this.adhanAudio.volume = 0;
      if (!this.adhanAudio.paused) {
        this.adhanAudio.pause();
      }
    }
    for (const deck of this.decks) {
      deck.targetVolume = 0;
      deck.volume = 0;
      if (deck.audio && !deck.audio.paused) {
        deck.audio.pause();
      }
    }
    this.stopActiveVoice();
  }

  public updateLoops(dt: number, inVehicle: boolean, speedAbs: number, _wantedStars: number, _timeSec: number) {
    // 1. Voiceover active / tail state
    if (this.voiceSpeakingTimer > 0) {
      this.voiceSpeakingTimer = Math.max(0, this.voiceSpeakingTimer - dt);
      if (this.voiceSpeakingTimer === 0) {
        if (this.activeVoiceEl) {
          this.activeVoiceEl.pause();
          this.activeVoiceEl = null;
          this.voiceSilenceTail = 0.3;
        }
        this.pumpVoiceQueue();
      }
    }
    if (!this.activeVoiceEl && this.voiceSpeakingTimer <= 0 && this.voiceQueue.length === 0 && this.voiceSilenceTail > 0) {
      this.voiceSilenceTail = Math.max(0, this.voiceSilenceTail - dt);
    }

    const speechBlocking = this.isVoiceBlockingMusic();

    // 2. If speech is active, silence ALL music immediately and pause regional interlude timer
    if (speechBlocking) {
      this.silenceMusicForSpeechImmediately();
    } else {
      // Advance intermittent regional music timer only when unmuted, enabled, and no speech is playing
      if (!this.muted && this.musicEnabled && this.interludeActive) {
        this.interludeRemainingSec = Math.max(0, this.interludeRemainingSec - dt);
        if (this.interludeRemainingSec <= 0) {
          this.interludeActive = false;
          this.currentMusicLabel = DEFAULT_GAME_MUSIC_LABEL;
        }
      }

      const activeDeck = this.decks[this.activeDeckIdx];
      const wantRegional =
        !this.muted &&
        this.musicEnabled &&
        this.interludeActive &&
        this.interludeRemainingSec > 0 &&
        activeDeck.trackId === this.desiredTrackId;

      if (wantRegional) {
        // Resume regional track smoothly if it was paused during speech
        if (activeDeck.audio && !activeDeck.failed && activeDeck.audio.paused) {
          void activeDeck.audio.play().catch(() => {
            // ignore autoplay error
          });
        }
        activeDeck.targetVolume = inVehicle ? 0.30 : this.musicBaseVolume;
      } else {
        for (const deck of this.decks) {
          deck.targetVolume = 0;
        }
      }

      const adhanDuck = 1 - Math.min(0.88, this.adhanLevel * 0.92);
      for (const deck of this.decks) {
        if (!deck.audio || deck.failed) continue;
        const rate = deck.targetVolume > deck.volume ? 1.4 : 1.8;
        deck.volume += (deck.targetVolume - deck.volume) * Math.min(1, dt * 3.0 * rate);
        const clampedVol = Math.max(0, Math.min(1, deck.volume * adhanDuck));
        deck.audio.volume = clampedVol;
        if (deck.targetVolume === 0 && clampedVol < 0.01 && !deck.audio.paused) {
          deck.audio.pause();
        }
      }

      // Game's own procedural exploration soundtrack plays whenever no regional interlude is audible
      const regionalAudible =
        wantRegional && Boolean(activeDeck.audio && !activeDeck.failed && !activeDeck.audio.paused);
      const targetAmbient = !this.muted && this.musicEnabled && !regionalAudible ? 1 : 0;
      this.ambientLevel += (targetAmbient - this.ambientLevel) * Math.min(1, dt * 2.4);
    }

    if (!this.ctx || !this.masterGain || this.muted) return;
    if (this.ctx.state === 'suspended') return;
    const now = this.ctx.currentTime;

    if (this.ambientGain) {
      const adhanDuck = 1 - Math.min(0.88, this.adhanLevel * 0.92);
      const targetGain = speechBlocking ? 0 : this.ambientLevel * adhanDuck * (inVehicle ? 0.14 : 0.22);
      this.ambientGain.gain.setTargetAtTime(targetGain, now, speechBlocking ? 0.02 : 0.12);
    }

    // 3. Engine pitch & gain
    if (this.engineOsc && this.engineGain) {
      if (inVehicle) {
        const rpmFreq = 52 + Math.min(1, speedAbs / 38) * 115;
        this.engineOsc.frequency.setTargetAtTime(rpmFreq, now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.065 + Math.min(0.07, speedAbs * 0.0018), now, 0.06);
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      }
    }

    // 4. Police / Emergency Siren gain is controlled dynamically via updateEmergencySiren()
    if (this.sirenGain && this.sirenActiveStrength <= 0.01) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
    }

    // 5. Schedule notes for the game's own procedural Antakya acoustic soundtrack (paused during speech/interludes)
    if (!speechBlocking && this.musicEnabled && this.ambientLevel > 0.08) {
      this.ambientTimer += dt;
      const stepDur = 0.44;
      if (this.ambientTimer >= stepDur) {
        this.ambientTimer -= stepDur;
        this.triggerGameScoreNote();
        this.ambientStep = (this.ambientStep + 1) % 32;
      }
    }

    // Optional subtle car radio accent only in vehicle when explicitly tuned and not blocked by speech or interlude
    const activeDeck = this.decks[this.activeDeckIdx];
    const realMusicPlaying = Boolean(activeDeck.audio && !activeDeck.failed && !activeDeck.audio.paused);
    if (!speechBlocking && inVehicle && this.radioStation !== 0 && !realMusicPlaying) {
      this.radioTimer += dt;
      const stepInterval = this.radioStation === 2 ? 0.24 : 0.28;
      if (this.radioTimer >= stepInterval) {
        this.radioTimer -= stepInterval;
        this.triggerRadioNote();
        this.radioStep = (this.radioStep + 1) % 16;
      }
    }
  }

  private triggerGameScoreNote() {
    if (!this.ctx || !this.ambientGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Warm Mediterranean Hicaz/Nihavent acoustic oud-like progression
    const hicazNotes = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 554.37, 587.33];
    const melodyPattern = [
      0, -1, 2, 4, 3, -1, 2, 1,
      0, -1, 4, 5, 4, 3, 2, -1,
      4, -1, 6, 7, 5, -1, 4, 3,
      2, 3, 1, -1, 0, -1, -1, -1,
    ];
    const idx = melodyPattern[this.ambientStep];
    if (idx >= 0) {
      const freq = hicazNotes[idx % hicazNotes.length];
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.55);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + 0.65);
    }

    // Soft warm drone/bass on bar downbeats
    if (this.ambientStep % 8 === 0) {
      const bassFreq = this.ambientStep < 16 ? 146.83 : 110.0; // D3 -> A2
      const pad = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(bassFreq, now);
      pGain.gain.setValueAtTime(0.001, now);
      pGain.gain.linearRampToValueAtTime(0.11, now + 0.28);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 2.9);
      pad.connect(pGain);
      pGain.connect(this.ambientGain);
      pad.start(now);
      pad.stop(now + 3.0);
    }
  }

  private triggerRadioNote() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const scales: Record<number, number[]> = {
      1: [220, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440],
      2: [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33],
      3: [196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88],
    };
    const scale = scales[this.radioStation] || scales[1];
    const pattern = [0, 2, 4, 2, 3, 5, 4, 1, 0, 4, 6, 5, 3, 2, 1, 0];
    const noteFreq = scale[pattern[this.radioStep] % scale.length];

    if (this.radioStep % 2 === 0 || this.radioStation === 2) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.radioStation === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    if (this.radioStep % 4 === 0) {
      const bass = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(110, now);
      bass.frequency.exponentialRampToValueAtTime(52, now + 0.12);
      bGain.gain.setValueAtTime(0.048, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      bass.connect(bGain);
      bGain.connect(this.masterGain);
      bass.start(now);
      bass.stop(now + 0.15);
    }
  }

  public playFootstep() {
    this.playTone(110 + (Math.random() - 0.5) * 18, 70, 0.045, 'triangle', 0.042);
  }

  public playJump() {
    this.playTone(190, 360, 0.12, 'sine', 0.1);
  }

  public playCarDoor() {
    this.playTone(140, 80, 0.09, 'square', 0.11);
  }

  public playCashPickup() {
    this.playTone(587.33, 880, 0.16, 'triangle', 0.13);
  }

  public playHealKunefe() {
    this.playTone(440, 660, 0.18, 'sine', 0.13);
    setTimeout(() => this.playTone(660, 880, 0.2, 'triangle', 0.11), 90);
  }

  public playImpact(strength: number) {
    const vol = Math.min(0.25, 0.07 + strength * 0.007);
    this.playTone(125, 38, 0.18, 'sawtooth', vol);
  }

  public playMissionStart() {
    const notes = [392, 493.88, 587.33];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, f * 1.02, 0.16, 'triangle', 0.13), idx * 95);
    });
  }

  public playMissionSuccess() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, f * 1.01, 0.28, 'triangle', 0.15), idx * 110);
    });
  }

  public playFailSting() {
    const notes = [330, 277.18, 220];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, f * 0.94, 0.25, 'sawtooth', 0.11), idx * 130);
    });
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (this.ctx.state === 'suspended') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public updateEmergencySiren(strength: number, dt: number) {
    const clamped = Math.max(0, Math.min(1, strength));
    this.sirenActiveStrength = clamped;
    if (!this.ctx || !this.sirenOsc || !this.sirenGain) return;
    const now = this.ctx.currentTime;
    if (this.muted || this.ctx.state === 'suspended' || clamped <= 0.01) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    this.sirenPhase = (this.sirenPhase + Math.max(0.001, dt)) % 1.04;
    // Classic Turkish police dual-tone hi-lo ("DA-Dİ-DA-Dİ") with slight pitch glide
    const highTone = this.sirenPhase < 0.52;
    const targetFreq = highTone ? 915 : 645;
    this.sirenOsc.frequency.setTargetAtTime(targetFreq, now, 0.025);

    const speechDuck = this.isVoiceBlockingMusic() ? 0.3 : 1;
    const adhanDuck = 1 - Math.min(0.65, this.adhanLevel * 0.65);
    const targetGain = 0.095 * clamped * speechDuck * adhanDuck;
    this.sirenGain.gain.setTargetAtTime(targetGain, now, 0.06);
  }

  public dispose() {
    this.silenceLoops();
    if (this.adhanAudio) {
      this.adhanAudio.pause();
      this.adhanAudio.src = '';
      this.adhanAudio = null;
    }
    for (const deck of this.decks) {
      if (deck.audio) {
        deck.audio.pause();
        deck.audio.src = '';
        deck.audio = null;
      }
    }
    this.voiceCache.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
