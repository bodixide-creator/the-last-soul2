import type { GameSettings, WeaponId } from './types';

export type MusicThemeId =
  | 'menu'
  | 'prologue'
  | 'woods'
  | 'city'
  | 'station'
  | 'valley'
  | 'swamp'
  | 'fortress'
  | 'rooftop'
  | 'void'
  | 'boss'
  | 'boss_intense'
  | 'mother'
  | 'love'
  | 'cutscene'
  | 'ending'
  | 'silence';

export type AmbientKind = 'none' | 'rain' | 'heavyRain' | 'wind' | 'swamp' | 'fire' | 'void';

const THEME_SCALES: Record<MusicThemeId, { notes: number[]; tempoMs: number; droneFreq: number; padGain: number; bright?: boolean }> = {
  menu: { notes: [220, 261.63, 329.63, 293.66, 246.94, 196], tempoMs: 1450, droneFreq: 55, padGain: 0.08 },
  prologue: { notes: [196, 233.08, 293.66, 261.63, 220], tempoMs: 1750, droneFreq: 65.41, padGain: 0.07 },
  woods: { notes: [174.61, 207.65, 261.63, 233.08, 196, 155.56], tempoMs: 1380, droneFreq: 49, padGain: 0.08 },
  city: { notes: [164.81, 196, 246.94, 220, 185, 146.83], tempoMs: 1280, droneFreq: 41.2, padGain: 0.09 },
  station: { notes: [220, 246.94, 329.63, 293.66, 261.63, 196], tempoMs: 1620, droneFreq: 55, padGain: 0.085 },
  valley: { notes: [233.08, 277.18, 349.23, 311.13, 261.63, 207.65], tempoMs: 1420, droneFreq: 58.27, padGain: 0.08 },
  swamp: { notes: [146.83, 174.61, 220, 196, 164.81, 130.81], tempoMs: 1620, droneFreq: 36.71, padGain: 0.09 },
  fortress: { notes: [130.81, 155.56, 196, 185, 146.83, 116.54], tempoMs: 1050, droneFreq: 32.7, padGain: 0.1 },
  rooftop: { notes: [261.63, 293.66, 392, 329.63, 440, 392], tempoMs: 1580, droneFreq: 65.41, padGain: 0.08, bright: true },
  void: { notes: [246.94, 293.66, 369.99, 261.63, 220, 185], tempoMs: 1550, droneFreq: 61.74, padGain: 0.08 },
  boss: { notes: [110, 130.81, 155.56, 164.81, 146.83, 103.83], tempoMs: 520, droneFreq: 55, padGain: 0.12 },
  boss_intense: { notes: [110, 164.81, 155.56, 220, 196, 130.81, 116.54], tempoMs: 360, droneFreq: 55, padGain: 0.14 },
  mother: { notes: [261.63, 329.63, 392, 440, 392, 329.63, 293.66], tempoMs: 1400, droneFreq: 65.41, padGain: 0.09, bright: true },
  love: { notes: [293.66, 349.23, 440, 392, 329.63, 261.63], tempoMs: 1520, droneFreq: 73.42, padGain: 0.08, bright: true },
  cutscene: { notes: [220, 261.63, 329.63, 392, 349.23, 329.63, 293.66], tempoMs: 1850, droneFreq: 55, padGain: 0.09, bright: true },
  ending: { notes: [261.63, 329.63, 392, 493.88, 523.25, 440, 392], tempoMs: 1700, droneFreq: 65.41, padGain: 0.11, bright: true },
  silence: { notes: [], tempoMs: 1000, droneFreq: 0, padGain: 0 },
};

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private dialogueGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private currentAmbient: AmbientKind = 'none';

  private currentTheme: MusicThemeId = 'silence';
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private noteStep = 0;

  private settings: GameSettings;
  private unlocked = false;

  constructor(settings: GameSettings) {
    this.settings = settings;
  }

  public unlock(): void {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.dialogueGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.dialogueGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Generate reusable 2-second white noise buffer
      const sr = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, sr * 2, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Generate damped stone-hall stereo convolution reverb impulse response
      const irLen = Math.floor(sr * 1.15);
      const ir = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const buf = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const decay = Math.pow(1 - t, 3.2);
          const early = i < sr * 0.04 ? 0.55 : 1;
          buf[i] = (Math.random() * 2 - 1) * decay * early;
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = ir;
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.sfxGain);

      this.unlocked = true;
      this.applySettings(this.settings);
      if (this.currentTheme !== 'silence') {
        this.startMusicLoop(this.currentTheme);
      }
      if (this.currentAmbient !== 'none') {
        this.startAmbientLoop(this.currentAmbient);
      }
    } catch {
      // Headless or blocked audio
    }
  }

  public applySettings(settings: GameSettings): void {
    this.settings = settings;
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.ambientGain || !this.dialogueGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const master = settings.muted ? 0 : settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.04);
    this.musicGain.gain.setTargetAtTime(settings.musicVolume, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(settings.sfxVolume, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(settings.ambientVolume, now, 0.08);
    this.dialogueGain.gain.setTargetAtTime(settings.dialogueVolume, now, 0.03);
  }

  public setTheme(theme: MusicThemeId): void {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.noteStep = 0;
    if (!this.ctx || !this.unlocked) return;
    this.startMusicLoop(theme);
  }

  private startMusicLoop(theme: MusicThemeId): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
      } catch {
        // Already stopped
      }
      this.droneOsc = null;
      this.droneGain = null;
    }
    if (!this.ctx || !this.musicGain) return;
    const cfg = THEME_SCALES[theme];
    if (!cfg || theme === 'silence' || cfg.notes.length === 0) return;

    // Soft drone bed
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = cfg.bright ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(cfg.droneFreq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cfg.bright ? 280 : 170, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(cfg.padGain * 0.45, now + 1.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start();
    this.droneOsc = osc;
    this.droneGain = gain;

    // First note immediately, then scheduled interval
    const playStep = () => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const idx = this.noteStep % cfg.notes.length;
      const baseFreq = cfg.notes[idx];
      this.noteStep++;

      // Melancholic felt-piano envelope
      const nOsc = this.ctx.createOscillator();
      const nOsc2 = this.ctx.createOscillator();
      const nFilter = this.ctx.createBiquadFilter();
      const nGain = this.ctx.createGain();

      nOsc.type = 'triangle';
      nOsc2.type = 'sine';
      const octaveMult = theme === 'boss' || theme === 'boss_intense' ? 1 : (this.noteStep % 3 === 0 ? 2 : 1);
      nOsc.frequency.setValueAtTime(baseFreq * octaveMult, t);
      nOsc2.frequency.setValueAtTime(baseFreq * octaveMult * 0.5, t);

      nFilter.type = 'lowpass';
      nFilter.frequency.setValueAtTime(cfg.bright ? 1400 : 880, t);
      nFilter.frequency.exponentialRampToValueAtTime(240, t + cfg.tempoMs * 0.0018);

      const peak = (theme === 'boss' || theme === 'boss_intense') ? 0.12 : 0.095;
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(peak, t + 0.035);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.45, cfg.tempoMs * 0.002));

      nOsc.connect(nFilter);
      nOsc2.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(this.musicGain);

      nOsc.start(t);
      nOsc2.start(t);
      const stopAt = t + Math.max(0.5, cfg.tempoMs * 0.0021);
      nOsc.stop(stopAt);
      nOsc2.stop(stopAt);

      // Subtle boss pulse thump
      if (theme === 'boss' || theme === 'boss_intense') {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(92, t);
        kick.frequency.exponentialRampToValueAtTime(34, t + 0.16);
        kGain.gain.setValueAtTime(0.14, t);
        kGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        kick.connect(kGain);
        kGain.connect(this.musicGain);
        kick.start(t);
        kick.stop(t + 0.22);
      }
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, cfg.tempoMs);
  }

  public setAmbient(kind: AmbientKind): void {
    if (this.currentAmbient === kind) return;
    this.currentAmbient = kind;
    if (!this.ctx || !this.unlocked) return;
    this.startAmbientLoop(kind);
  }

  private startAmbientLoop(kind: AmbientKind): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
      } catch {
        // Ignore
      }
      this.ambientSource = null;
      this.ambientFilter = null;
    }
    if (!this.ctx || !this.ambientGain || !this.noiseBuffer || kind === 'none') return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    if (kind === 'rain' || kind === 'heavyRain') {
      filter.type = 'bandpass';
      filter.frequency.value = kind === 'heavyRain' ? 1650 : 1200;
      filter.Q.value = 0.6;
      g.gain.value = kind === 'heavyRain' ? 0.16 : 0.095;
    } else if (kind === 'wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      g.gain.value = 0.11;
    } else if (kind === 'swamp') {
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.4;
      g.gain.value = 0.1;
    } else if (kind === 'fire') {
      filter.type = 'bandpass';
      filter.frequency.value = 560;
      filter.Q.value = 0.8;
      g.gain.value = 0.11;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 210;
      g.gain.value = 0.12;
    }

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ambientGain);
    src.start();
    this.ambientSource = src;
    this.ambientFilter = filter;
  }

  private randPitch(spread = 0.09): number {
    return 1 + (Math.random() * 2 - 1) * spread;
  }

  public playFootstep(running = false): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Grit scrape layer
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = (running ? 780 : 520) * this.randPitch(0.16);
    filter.Q.value = 1.1;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(running ? 0.085 : 0.048, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t, Math.random() * 1.4, 0.085);

    // Subtle boot heel thud
    const heel = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    heel.type = 'sine';
    heel.frequency.setValueAtTime((running ? 115 : 88) * this.randPitch(0.12), t);
    heel.frequency.exponentialRampToValueAtTime(42, t + 0.045);
    hGain.gain.setValueAtTime(running ? 0.06 : 0.032, t);
    hGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    heel.connect(hGain);
    hGain.connect(this.sfxGain);
    heel.start(t);
    heel.stop(t + 0.055);
  }

  public playJump(isDouble = false): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isDouble ? 'sine' : 'triangle';
    const f0 = (isDouble ? 240 : 140) * this.randPitch(0.06);
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f0 * 2.1, t + 0.14);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  public playLand(heavy = false): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = heavy ? 280 : 380;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.2 : 0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.18 : 0.09));
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t, Math.random(), heavy ? 0.2 : 0.1);
  }

  public playDash(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(980, t);
    f.frequency.exponentialRampToValueAtTime(220, t + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.17, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t, Math.random() * 1.2, 0.2);
  }

  public playSwing(heavy = false, weaponId: WeaponId = 'ashen_blade'): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const dur = heavy ? 0.3 : 0.17;

    // Layer 1: Filtered air blade whoosh
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    const fStart =
      weaponId === 'bell_hammer'
        ? heavy ? 420 : 620
        : weaponId === 'mirror_shard'
        ? heavy ? 1650 : 2400
        : weaponId === 'lantern_scythe'
        ? heavy ? 860 : 1380
        : heavy ? 740 : 1480;
    f.frequency.setValueAtTime(fStart * this.randPitch(0.08), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(120, fStart * 0.22), t + dur);
    f.Q.value = weaponId === 'mirror_shard' ? 2.8 : 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(heavy ? 0.28 : 0.18, t + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    src.start(t, Math.random() * 0.8, dur + 0.02);

    // Layer 2: Steel/glass/bronze resonance transient
    const edge = this.ctx.createOscillator();
    const edgeG = this.ctx.createGain();
    edge.type = weaponId === 'bell_hammer' ? 'triangle' : 'sine';
    const ringFreq =
      weaponId === 'bell_hammer'
        ? heavy ? 165 : 220
        : weaponId === 'mirror_shard'
        ? heavy ? 1320 : 1760
        : weaponId === 'lantern_scythe'
        ? heavy ? 540 : 720
        : heavy ? 680 : 980;
    edge.frequency.setValueAtTime(ringFreq * this.randPitch(0.05), t + 0.012);
    edge.frequency.exponentialRampToValueAtTime(ringFreq * 0.58, t + dur * 0.85);
    edgeG.gain.setValueAtTime(0.0001, t);
    edgeG.gain.linearRampToValueAtTime(weaponId === 'mirror_shard' ? 0.075 : heavy ? 0.06 : 0.042, t + 0.02);
    edgeG.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.85);
    edge.connect(edgeG);
    edgeG.connect(this.sfxGain);
    if (this.reverbSend) edgeG.connect(this.reverbSend);
    edge.start(t);
    edge.stop(t + dur);
  }

  public playHit(heavy = false, weaponId: WeaponId = 'ashen_blade'): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;

    // Layer 1: Sub-bass body impact punch
    const punch = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    punch.type = 'sine';
    punch.frequency.setValueAtTime((heavy ? 145 : 195) * this.randPitch(0.08), t);
    punch.frequency.exponentialRampToValueAtTime(34, t + (heavy ? 0.2 : 0.11));
    pGain.gain.setValueAtTime(heavy ? 0.36 : 0.24, t);
    pGain.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.22 : 0.12));
    punch.connect(pGain);
    pGain.connect(this.sfxGain);
    punch.start(t);
    punch.stop(t + (heavy ? 0.24 : 0.14));

    // Layer 2: Crisp flesh/armor crunch transient
    const crunch = this.ctx.createBufferSource();
    crunch.buffer = this.noiseBuffer;
    const cFilter = this.ctx.createBiquadFilter();
    cFilter.type = 'bandpass';
    cFilter.frequency.setValueAtTime((heavy ? 1150 : 1850) * this.randPitch(0.12), t);
    cFilter.Q.value = 1.25;
    const cGain = this.ctx.createGain();
    cGain.gain.setValueAtTime(heavy ? 0.28 : 0.19, t);
    cGain.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.13 : 0.075));
    crunch.connect(cFilter);
    cFilter.connect(cGain);
    cGain.connect(this.sfxGain);
    if (this.reverbSend) cGain.connect(this.reverbSend);
    crunch.start(t, Math.random() * 1.1, heavy ? 0.15 : 0.09);

    // Layer 3: Weapon-signature metallic clang harmonics
    const freqs =
      weaponId === 'bell_hammer'
        ? [196, 392, 587]
        : weaponId === 'mirror_shard'
        ? [1180, 1890, 2640]
        : weaponId === 'lantern_scythe'
        ? [440, 880, 1320]
        : [520, 1080, 1690];
    freqs.forEach((fq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = idx === 0 ? 'triangle' : 'sine';
      ring.frequency.setValueAtTime(fq * this.randPitch(0.06), t);
      ring.frequency.exponentialRampToValueAtTime(fq * 0.94, t + (heavy ? 0.34 : 0.19));
      const amp = (heavy ? 0.07 : 0.048) / (idx + 1);
      rg.gain.setValueAtTime(amp, t);
      rg.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.36 : 0.2));
      ring.connect(rg);
      rg.connect(this.sfxGain);
      if (this.reverbSend && idx < 2) rg.connect(this.reverbSend);
      ring.start(t);
      ring.stop(t + (heavy ? 0.38 : 0.22));
    });
  }

  public playShieldBreak(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Shattering crystalline burst
    [1318, 1760, 2093, 2637, 3136].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.randPitch(0.07), t + i * 0.024);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + i * 0.024 + 0.32);
      g.gain.setValueAtTime(0.075, t + i * 0.024);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.024 + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + i * 0.024);
      osc.stop(t + i * 0.024 + 0.36);
    });
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.18, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(t, Math.random(), 0.25);
  }

  public playSoulPickup(combo = 0): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const base = 523.25 * Math.pow(1.06, Math.min(8, combo));
    [1, 1.5].forEach((mult, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * mult * this.randPitch(0.03), t + idx * 0.035);
      osc.frequency.exponentialRampToValueAtTime(base * mult * 1.08, t + 0.32);
      g.gain.setValueAtTime(0.001, t + idx * 0.035);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.075 : 0.045, t + idx * 0.035 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + idx * 0.035);
      osc.stop(t + 0.44);
    });
  }

  public playMendLantern(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Soft hearth whoosh
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, t);
    bp.frequency.exponentialRampToValueAtTime(1180, t + 0.32);
    bp.Q.value = 1.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.14, t + 0.06);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(t, Math.random(), 0.48);

    // Warm healing chord
    [293.66, 440, 587.33, 739.99].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.05);
      g.gain.setValueAtTime(0.001, t + i * 0.05);
      g.gain.linearRampToValueAtTime(0.068, t + i * 0.05 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 0.72);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + i * 0.05);
      osc.stop(t + i * 0.05 + 0.76);
    });
  }

  public playFireIgnite(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(280, t);
    lp.frequency.exponentialRampToValueAtTime(980, t + 0.14);
    lp.frequency.exponentialRampToValueAtTime(340, t + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    src.start(t, Math.random() * 0.6, 0.48);
  }

  public playPlayerHurt(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.24);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  public playSoulPulse(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    [329.63, 440, 659.25].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.03);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.55);
      g.gain.setValueAtTime(0.0001, t + i * 0.03);
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.03 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t + i * 0.03);
      osc.stop(t + 0.75);
    });
  }

  public playBossRoar(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.linearRampToValueAtTime(52, t + 0.68);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(420, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    osc.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.78);
  }

  public playGhostCue(appear = true): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(appear ? 392 : 523.25, t);
    osc.frequency.exponentialRampToValueAtTime(appear ? 523.25 : 261.63, t + 0.65);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.78);
  }

  public playCheckpoint(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    [293.66, 440, 587.33].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.09);
      g.gain.setValueAtTime(0.001, t + i * 0.09);
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.6);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 0.62);
    });
  }

  public playDoor(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.linearRampToValueAtTime(72, t + 0.35);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  public playMenuClick(select = false): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(select ? 520 : 380, t);
    osc.frequency.exponentialRampToValueAtTime(select ? 660 : 310, t + 0.06);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playDialogueBlip(speaker: string): void {
    if (!this.ctx || !this.dialogueGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    let freq = 260;
    if (speaker === 'mother') freq = 410;
    else if (speaker === 'love') freq = 470;
    else if (speaker === 'hero') freq = 240;
    else if (speaker === 'denial' || speaker === 'envy') freq = 185;
    else if (speaker === 'greed' || speaker === 'apathy' || speaker === 'wrath') freq = 115;
    else if (speaker === 'despair') freq = 155;
    osc.type = speaker === 'mother' || speaker === 'love' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq * this.randPitch(0.08), t);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(g);
    g.connect(this.dialogueGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  public playProjectile(impact = false): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = impact ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(impact ? 190 : 380, t);
    osc.frequency.exponentialRampToValueAtTime(impact ? 48 : 160, t + 0.14);
    g.gain.setValueAtTime(impact ? 0.13 : 0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  public playSwampBubble(): void {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const f = 140 + Math.random() * 110;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 2.4, t + 0.09);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g);
    g.connect(this.ambientGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  public playBossHeavySlam(metallic = false): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Deep earth-shaking sub-bass thump
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(108, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.42);
    sg.gain.setValueAtTime(0.42, t);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
    sub.connect(sg);
    sg.connect(this.sfxGain);
    sub.start(t);
    sub.stop(t + 0.48);

    // Stone crumble burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(metallic ? 1400 : 480, t);
    lp.frequency.exponentialRampToValueAtTime(120, t + 0.36);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.3, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxGain);
    if (this.reverbSend) ng.connect(this.reverbSend);
    src.start(t, Math.random() * 0.8, 0.4);

    // Metallic anchor/chain clang for Greed
    if (metallic) {
      [215, 388, 612].forEach((f, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f * this.randPitch(0.05), t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.55);
        og.gain.setValueAtTime(0.09 / (idx + 1), t);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
        osc.connect(og);
        og.connect(this.sfxGain);
        if (this.reverbSend) og.connect(this.reverbSend);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    }
  }

  public playBossLeap(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(240, t);
    bp.frequency.exponentialRampToValueAtTime(1120, t + 0.24);
    bp.frequency.exponentialRampToValueAtTime(190, t + 0.44);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t, Math.random(), 0.48);
  }

  public playBossSporeVolley(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    [160, 210, 275].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.06);
      osc.frequency.exponentialRampToValueAtTime(f * 2.1, t + i * 0.06 + 0.22);
      g.gain.setValueAtTime(0.001, t + i * 0.06);
      g.gain.linearRampToValueAtTime(0.11, t + i * 0.06 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.26);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.28);
    });
  }

  public playTrainHorn(): void {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Distant haunting dual-tone commuter horn
    [146.83, 185.0].forEach((freq) => {
      if (!this.ctx || !this.ambientGain) return;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.985, t + 2.4);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048, t + 0.35);
      g.gain.setValueAtTime(0.042, t + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.ambientGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 2.7);
    });
  }

  public playPhoneChime(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Subtle realistic soft two-note phone chime
    [880, 1174.66].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.14);
      g.gain.setValueAtTime(0.0001, t + i * 0.14);
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.14 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + i * 0.14);
      osc.stop(t + i * 0.14 + 0.6);
    });
  }

  public playCutsceneChord(mood: 'melancholy' | 'hope' | 'dawn' | 'tension'): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const chords: Record<typeof mood, number[]> = {
      melancholy: [220, 261.63, 329.63, 392],
      hope: [261.63, 329.63, 392, 493.88],
      dawn: [293.66, 369.99, 440, 587.33],
      tension: [164.81, 196, 246.94, 311.13],
    };
    chords[mood].forEach((freq, i) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = mood === 'tension' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.07);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(mood === 'dawn' ? 1400 : mood === 'hope' ? 1100 : 680, t);
      g.gain.setValueAtTime(0.0001, t + i * 0.07);
      g.gain.linearRampToValueAtTime(mood === 'tension' ? 0.042 : 0.068, t + i * 0.07 + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.musicGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(t + i * 0.07);
      osc.stop(t + 3.3);
    });
  }

  public playDawnShimmer(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Delicate sunlit bird-like morning harmonic flutters
    const notes = [1046.5, 1318.5, 1567.98, 1760, 2093];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const start = t + i * 0.35 + Math.random() * 0.1;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * this.randPitch(0.04), start);
      osc.frequency.exponentialRampToValueAtTime(f * 1.06, start + 0.18);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.042, start + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  public playBrakeScreech(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Filtered tire-on-wet-asphalt brake slide
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1750, t);
    bp.frequency.exponentialRampToValueAtTime(760, t + 0.85);
    bp.Q.value = 4.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    src.start(t, Math.random() * 0.5, 0.95);

    // Subtle deep low thump
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(92, t + 0.52);
    thump.frequency.exponentialRampToValueAtTime(28, t + 1.05);
    tg.gain.setValueAtTime(0.001, t + 0.52);
    tg.gain.linearRampToValueAtTime(0.24, t + 0.56);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    thump.connect(tg);
    tg.connect(this.sfxGain);
    thump.start(t + 0.52);
    thump.stop(t + 1.12);
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    try {
      this.ambientSource?.stop();
      this.droneOsc?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore
    }
    this.ambientFilter = null;
    this.droneGain = null;
  }
}
