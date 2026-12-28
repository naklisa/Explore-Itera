/**
 * Web Audio API Procedural Sound Engine untuk Peta 3D & Mini-Game ITERA.
 * - 0 KB download MP3 (100% disintesis lokal di browser, aman untuk kuota HP di expo).
 * - 100% bebas hak cipta (copyright-free).
 * - Adaptive BGM: "chill" (Lo-Fi hangat), "night" (ambient bintang OAIL), "upbeat" (lomba sprint/skuter).
 * - Tactile SFX: lompat, checkpoint/ring, speed boost, energize, jepret foto, rintangan, dan fanfare menang.
 */

export type BgmMood = "chill" | "night" | "upbeat" | "stage";

const CHILL_CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
];
const CHILL_BASS: number[] = [130.81, 110.0, 87.31, 98.0];
const CHILL_MELODY: (number | null)[] = [
  659.25, null, 783.99, null, 880.0, null, 783.99, 659.25,
  587.33, null, 523.25, null, 659.25, null, null, null,
  659.25, null, 783.99, 880.0, 1046.5, null, 880.0, null,
  783.99, null, 659.25, 587.33, 523.25, null, null, null,
];

const NIGHT_CHORDS: number[][] = [
  [220.0, 261.63, 329.63, 493.88], // Am9
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
];
const NIGHT_BASS: number[] = [110.0, 87.31, 130.81, 82.41];
const NIGHT_CHIMES: (number | null)[] = [
  1318.51, null, null, null, 987.77, null, null, null,
  null, null, 880.0, null, null, null, 1046.5, null,
  1174.66, null, null, null, 783.99, null, null, null,
  null, null, 987.77, null, 659.25, null, null, null,
];

const UPBEAT_CHORDS: number[][] = [
  [349.23, 440.0, 523.25], // Fmaj
  [392.0, 493.88, 587.33], // Gmaj
  [329.63, 392.0, 493.88], // Em
  [220.0, 261.63, 329.63], // Am
];
const UPBEAT_BASS: number[] = [
  87.31, 174.61, 98.0, 196.0, 82.41, 164.81, 110.0, 98.0,
];
const UPBEAT_LEAD: (number | null)[] = [
  523.25, 659.25, 783.99, null, 880.0, null, 783.99, 659.25,
  587.33, 783.99, 987.77, null, 880.0, null, 783.99, null,
  659.25, 783.99, 987.77, null, 1046.5, null, 987.77, 783.99,
  880.0, null, 783.99, 659.25, 587.33, null, 523.25, null,
];

const STAGE_CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 523.25], // C
  [392.0, 493.88, 587.33, 783.99], // G
  [220.0, 261.63, 329.63, 440.0], // Am
  [349.23, 440.0, 523.25, 698.46], // F
];
const STAGE_BASS: number[] = [
  130.81, 130.81, 98.0, 98.0, 110.0, 110.0, 87.31, 98.0,
];
const STAGE_LEAD: (number | null)[] = [
  783.99, 880.0, 1046.5, null, 880.0, 783.99, 659.25, null,
  783.99, 987.77, 1174.66, null, 987.77, 880.0, 783.99, null,
  880.0, 1046.5, 1318.51, null, 1046.5, 880.0, 783.99, 659.25,
  698.46, 880.0, 1046.5, null, 987.77, null, 783.99, null,
];

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const DEFAULT_MASTER_VOLUME = 0.24;

export class CampusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private timerId: number | null = null;
  private step = 0;
  private mood: BgmMood = "chill";
  private muted = false;
  private paused = false;
  private disposed = false;

  /** Inisialisasi AudioContext secara aman (wajib dipanggil saat / setelah user gesture) */
  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;

    try {
      const w = window as WindowWithWebkitAudio;
      const AudioCtx = window.AudioContext ?? w.webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : DEFAULT_MASTER_VOLUME;
      master.connect(ctx.destination);

      const bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = "lowpass";
      bgmFilter.frequency.value = this.getCutoffForMood(this.mood);
      bgmFilter.Q.value = 0.7;

      const bgmBus = ctx.createGain();
      bgmBus.gain.value = 0.78;
      bgmBus.connect(bgmFilter);
      bgmFilter.connect(master);

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.95;
      sfxBus.connect(master);

      // Satu buffer noise kecil untuk brush hi-hat & suara shutter kamera (nol alokasi ulang)
      const len = Math.floor(ctx.sampleRate * 0.12);
      const noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      this.ctx = ctx;
      this.masterGain = master;
      this.bgmBus = bgmBus;
      this.bgmFilter = bgmFilter;
      this.sfxBus = sfxBus;
      this.noiseBuffer = noiseBuf;
      return ctx;
    } catch {
      return null;
    }
  }

  private getCutoffForMood(mood: BgmMood): number {
    if (mood === "night") return 1150;
    if (mood === "stage") return 2850;
    if (mood === "upbeat") return 2350;
    return 1650;
  }

  private getStepMsForMood(mood: BgmMood): number {
    if (mood === "night") return 420;
    if (mood === "stage") return 218;
    if (mood === "upbeat") return 242;
    return 312;
  }

  /** Bangunkan AudioContext (terutama untuk iOS Safari) dan mulai scheduler BGM */
  public unlock(): void {
    if (this.disposed) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === "suspended" && !this.paused && !this.muted) {
      void ctx.resume().catch(() => {
        // Browser belum mengizinkan resume; akan dicoba lagi pada klik berikutnya
      });
    }
    this.startScheduler();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.disposed) return;

    if (!muted) {
      this.unlock();
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : DEFAULT_MASTER_VOLUME,
        now,
        0.04
      );
      if (!muted && this.ctx.state === "suspended" && !this.paused) {
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMood(nextMood: BgmMood): void {
    if (this.mood === nextMood) return;
    this.mood = nextMood;
    this.step = 0;

    if (this.ctx && this.bgmFilter) {
      const now = this.ctx.currentTime;
      this.bgmFilter.frequency.setTargetAtTime(
        this.getCutoffForMood(nextMood),
        now,
        0.15
      );
    }

    if (this.timerId !== null) {
      this.stopScheduler();
      this.startScheduler();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!this.ctx) return;
    if (paused) {
      if (this.ctx.state === "running") {
        void this.ctx.suspend().catch(() => {});
      }
    } else if (!this.muted && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
  }

  private startScheduler(): void {
    if (this.timerId !== null || this.disposed || typeof window === "undefined") {
      return;
    }
    const stepMs = this.getStepMsForMood(this.mood);
    this.timerId = window.setInterval(() => {
      this.tickBgm();
    }, stepMs);
  }

  private stopScheduler(): void {
    if (this.timerId !== null && typeof window !== "undefined") {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** Helper memainkan 1 nada lembut dengan envelope anti-click */
  private playTone(
    bus: GainNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = "sine",
    attack = 0.02,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        startTime + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(bus);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  /** Helper memainkan brush hi-hat / noise percussive lembut */
  private playNoiseBurst(
    bus: GainNode,
    startTime: number,
    duration: number,
    peakGain: number,
    filterType: BiquadFilterType,
    filterFreq: number
  ): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  /** 1 langkah sequencer BGM (ringan, hanya 2–5 oscillator singkat per beat) */
  private tickBgm(): void {
    if (this.disposed || this.muted || this.paused) return;
    if (!this.ctx || !this.bgmBus || this.ctx.state !== "running") return;

    const now = this.ctx.currentTime + 0.02;
    const s = this.step % 32;
    const bar = Math.floor(s / 8);
    const beatInBar = s % 8;

    if (this.mood === "chill") {
      // Warm Rhodes chord di awal tiap bar + soft echo di beat ke-5
      if (beatInBar === 0 || beatInBar === 5) {
        const chord = CHILL_CHORDS[bar];
        const dur = beatInBar === 0 ? 1.55 : 0.78;
        const vol = beatInBar === 0 ? 0.055 : 0.032;
        for (const freq of chord) {
          this.playTone(this.bgmBus, freq, now, dur, vol, "triangle", 0.03);
        }
      }
      // Bass hangat
      if (beatInBar === 0 || beatInBar === 4) {
        this.playTone(
          this.bgmBus,
          CHILL_BASS[bar],
          now,
          0.95,
          beatInBar === 0 ? 0.13 : 0.08,
          "sine",
          0.02
        );
      }
      // Melodi pentatonik lembut
      const mel = CHILL_MELODY[s];
      if (mel) {
        this.playTone(this.bgmBus, mel, now, 0.42, 0.055, "sine", 0.012);
      }
      // Lo-fi soft kick & brush
      if (beatInBar === 0 || beatInBar === 4) {
        this.playTone(this.bgmBus, 108, now, 0.13, 0.11, "sine", 0.004, 42);
      }
      if (beatInBar % 2 === 1) {
        this.playNoiseBurst(this.bgmBus, now, 0.028, 0.02, "highpass", 4200);
      }
    } else if (this.mood === "night") {
      // Dreamy starry pad
      if (beatInBar === 0) {
        const chord = NIGHT_CHORDS[bar];
        for (const freq of chord) {
          this.playTone(this.bgmBus, freq, now, 2.7, 0.048, "sine", 0.22);
        }
        this.playTone(
          this.bgmBus,
          NIGHT_BASS[bar],
          now,
          2.5,
          0.11,
          "sine",
          0.15
        );
      }
      // Twinkling starlight chimes
      const chime = NIGHT_CHIMES[s];
      if (chime) {
        this.playTone(this.bgmBus, chime, now, 0.95, 0.034, "sine", 0.015);
      }
    } else if (this.mood === "stage") {
      // "stage": irama pensi/konser mini UKM di depan GSG (synth cerah + four-on-the-floor kick)
      if (beatInBar === 0 || beatInBar === 2 || beatInBar === 4 || beatInBar === 6) {
        const chord = STAGE_CHORDS[bar];
        for (const freq of chord) {
          this.playTone(this.bgmBus, freq, now, 0.2, 0.042, "sawtooth", 0.008);
        }
        this.playTone(this.bgmBus, 138, now, 0.11, 0.15, "sine", 0.003, 46);
      }
      if (beatInBar % 2 === 0) {
        const bassIdx = bar * 2 + (beatInBar >= 4 ? 1 : 0);
        this.playTone(
          this.bgmBus,
          STAGE_BASS[bassIdx % STAGE_BASS.length],
          now,
          0.2,
          0.13,
          "triangle",
          0.006
        );
      }
      const lead = STAGE_LEAD[s];
      if (lead) {
        this.playTone(this.bgmBus, lead, now, 0.19, 0.055, "triangle", 0.006);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this.playNoiseBurst(this.bgmBus, now, 0.06, 0.045, "bandpass", 2500);
      } else if (beatInBar % 2 === 1) {
        this.playNoiseBurst(this.bgmBus, now, 0.025, 0.026, "highpass", 5800);
      }
    } else {
      // "upbeat": enerjik ringan untuk Maba Sprint & Balap Skuter
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
        const chord = UPBEAT_CHORDS[bar];
        for (const freq of chord) {
          this.playTone(this.bgmBus, freq, now, 0.26, 0.045, "triangle", 0.01);
        }
      }
      // Bouncy bassline tiap 2 step
      if (beatInBar % 2 === 0) {
        const bassIdx = bar * 2 + (beatInBar === 4 || beatInBar === 6 ? 1 : 0);
        this.playTone(
          this.bgmBus,
          UPBEAT_BASS[bassIdx % UPBEAT_BASS.length],
          now,
          0.22,
          0.12,
          "triangle",
          0.008
        );
      }
      // Melodi ceria
      const lead = UPBEAT_LEAD[s];
      if (lead) {
        this.playTone(this.bgmBus, lead, now, 0.21, 0.058, "sine", 0.008);
      }
      // Soft groove kick & brush snare
      if (beatInBar === 0 || beatInBar === 4) {
        this.playTone(this.bgmBus, 125, now, 0.1, 0.14, "sine", 0.003, 45);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this.playNoiseBurst(this.bgmBus, now, 0.055, 0.038, "bandpass", 2200);
      } else if (beatInBar % 2 === 1) {
        this.playNoiseBurst(this.bgmBus, now, 0.022, 0.022, "highpass", 5200);
      }
    }

    this.step = (this.step + 1) % 32;
  }

  private getReadySfxBus(): { ctx: AudioContext; bus: GainNode } | null {
    if (this.disposed || this.muted || this.paused) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return null;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    return { ctx, bus: this.sfxBus };
  }

  /** SFX: Karakter melompat */
  public playJump(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 270, now, 0.12, 0.16, "sine", 0.006, 560);
    this.playTone(ready.bus, 340, now + 0.015, 0.09, 0.07, "triangle", 0.005, 680);
  }

  /** SFX: Checkpoint Maba Sprint, Ring Skuter, atau Jawaban Benar GeoGuessr */
  public playCheckpoint(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 587.33, now, 0.16, 0.18, "sine", 0.006); // D5
    this.playTone(ready.bus, 880.0, now + 0.07, 0.28, 0.2, "sine", 0.008); // A5
    this.playTone(ready.bus, 1174.66, now + 0.13, 0.22, 0.1, "triangle", 0.008); // D6
  }

  /** SFX: Speed Boost Pad atau Naik Skuter */
  public playBoost(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(
        ready.bus,
        n,
        now + idx * 0.042,
        0.18,
        0.13,
        "triangle",
        0.006
      );
    });
  }

  /** SFX: Menyalakan Titik Energi di Mode Energy Night */
  public playEnergize(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    const notes = [329.63, 493.88, 659.25, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(
        ready.bus,
        n,
        now + idx * 0.055,
        0.42,
        0.14,
        "sine",
        0.015
      );
    });
  }

  /** SFX: Jepretan Kamera Photo Hunt */
  public playShutter(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playNoiseBurst(ready.bus, now, 0.04, 0.22, "highpass", 1800);
    this.playTone(ready.bus, 1250, now, 0.035, 0.1, "triangle", 0.002, 420);
    this.playNoiseBurst(ready.bus, now + 0.055, 0.035, 0.16, "bandpass", 2600);
  }

  /** SFX: Terkena Rintangan / Jawaban Kurang Tepat (lembut, tidak bikin kaget) */
  public playPenalty(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 210, now, 0.16, 0.17, "triangle", 0.006, 118);
    this.playTone(ready.bus, 165, now + 0.07, 0.18, 0.12, "sine", 0.006, 98);
  }

  /** SFX: Fanfare Kemenangan Mini-Game */
  public playVictory(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, idx) => {
      this.playTone(
        ready.bus,
        n,
        now + idx * 0.09,
        idx === fanfare.length - 1 ? 0.65 : 0.22,
        0.18,
        "triangle",
        0.01
      );
    });
    // Harmoni akhir Cmaj
    this.playTone(ready.bus, 659.25, now + 0.27, 0.62, 0.1, "sine", 0.02);
    this.playTone(ready.bus, 783.99, now + 0.27, 0.62, 0.1, "sine", 0.02);
  }

  /** SFX: Sentuhan UI halus (saat unmute / pindah mode) */
  public playUiTap(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 660, now, 0.05, 0.08, "sine", 0.004, 520);
  }

  /** SFX: Suara meong kucing kampus halus saat dielus */
  public playMeow(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 520, now, 0.14, 0.14, "sine", 0.015, 790);
    this.playTone(ready.bus, 780, now + 0.13, 0.22, 0.13, "triangle", 0.01, 470);
  }

  /** SFX: Klakson / bel lembut Bus Kampus ITERA */
  public playBusHorn(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 329.63, now, 0.2, 0.13, "triangle", 0.015);
    this.playTone(ready.bus, 415.3, now, 0.2, 0.11, "triangle", 0.015);
    this.playTone(ready.bus, 329.63, now + 0.24, 0.26, 0.13, "triangle", 0.015);
    this.playTone(ready.bus, 415.3, now + 0.24, 0.26, 0.11, "triangle", 0.015);
  }

  /** SFX: Bel pesanan selesai di Kantin Rumah Kayu */
  public playKantinBell(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 1046.5, now, 0.28, 0.16, "sine", 0.004);
    this.playTone(ready.bus, 2093.0, now, 0.18, 0.07, "sine", 0.004);
  }

  /** SFX: Kunci target benda langit di Teleskop OAIL */
  public playTelescopeLock(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    const notes = [440, 659.25, 880, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(
        ready.bus,
        n,
        now + idx * 0.06,
        0.38,
        0.13,
        "sine",
        0.012
      );
    });
  }

  /** SFX: Cipratan air lembut saat kasih makan bebek & ikan koi */
  public playSplash(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 420, now, 0.09, 0.14, "sine", 0.004, 780);
    this.playTone(ready.bus, 560, now + 0.07, 0.1, 0.11, "sine", 0.004, 920);
    this.playNoiseBurst(ready.bus, now + 0.02, 0.08, 0.09, "bandpass", 1500);
  }

  /** SFX: Peluncuran Roket Air UKM di lapangan OAIL */
  public playRocketLaunch(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playNoiseBurst(ready.bus, now, 0.35, 0.22, "bandpass", 1100);
    this.playTone(ready.bus, 180, now, 0.55, 0.16, "sawtooth", 0.02, 920);
    this.playTone(ready.bus, 320, now + 0.08, 0.45, 0.1, "triangle", 0.02, 1280);
  }

  /** SFX: Desing anak panah dilepas di Arena Panahan UKM */
  public playArrowShoot(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 240, now, 0.14, 0.15, "triangle", 0.004, 520);
    this.playNoiseBurst(ready.bus, now + 0.01, 0.09, 0.14, "highpass", 2400);
  }

  /** SFX: Pohon tumbuh instan di misi Forest Campus */
  public playTreeGrow(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(
        ready.bus,
        n,
        now + idx * 0.055,
        0.26,
        0.13,
        "sine",
        0.008
      );
    });
  }

  /** SFX: Sci-fi percepat orbit Tata Surya di Science Park */
  public playScienceZap(): void {
    const ready = this.getReadySfxBus();
    if (!ready) return;
    const now = ready.ctx.currentTime;
    this.playTone(ready.bus, 330, now, 0.2, 0.14, "sine", 0.01, 880);
    this.playTone(ready.bus, 660, now + 0.06, 0.22, 0.1, "triangle", 0.01, 1320);
  }

  /** Hentikan musik & tutup AudioContext secara bersih saat keluar dari mode 3D */
  public dispose(): void {
    this.disposed = true;
    this.stopScheduler();
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      this.bgmBus = null;
      this.bgmFilter = null;
      this.sfxBus = null;
      this.noiseBuffer = null;
      void ctx.close().catch(() => {});
    }
  }
}
