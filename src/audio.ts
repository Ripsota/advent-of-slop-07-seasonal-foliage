import type { ChapterId } from './types';

// Cheerful Pixar-style C-major / F-major / G7 summer adventure progression (16 eighth-note steps per 2 bars)
const MELODY_SUNNY: (number | null)[] = [
  64, null, 67, 72, 71, 67, 64, null,
  65, 69, 72, null, 71, 67, 62, null,
  64, 67, 72, 74, 76, null, 72, 69,
  67, 71, 74, null, 72, null, null, null,
];

const MELODY_NIGHT: (number | null)[] = [
  72, null, 76, null, 79, null, 76, null,
  77, null, 72, null, 74, null, 71, null,
  72, null, 74, null, 76, null, 72, null,
  69, null, 71, null, 72, null, null, null,
];

const CHORDS: number[][] = [
  [60, 64, 67], // C
  [57, 60, 64], // Am
  [53, 57, 60], // F
  [55, 59, 62, 65], // G7
];

const BASS_NOTES = [48, 45, 41, 43]; // C3, A2, F2, G2

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SummerMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private playing = false;
  private timerId: number | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private currentChapter: ChapterId = 'last-day';
  private discoveryPlayed = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 0.34 : 0, now, 0.035);
    }
    if (next) {
      void this.ensureRunning();
    }
  }

  public setChapter(chapter: ChapterId): void {
    if (chapter === 'discovery' && this.currentChapter !== 'discovery' && !this.discoveryPlayed) {
      this.discoveryPlayed = true;
      this.playDiscoveryStinger();
    }
    if (chapter !== 'discovery') {
      this.discoveryPlayed = false;
    }
    this.currentChapter = chapter;
  }

  public async ensureRunning(): Promise<void> {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.34 : 0;

      comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain = this.masterGain;
      this.noiseBuffer = this.buildNoiseBuffer(this.ctx);
      this.compNode = comp;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (!this.playing) {
      this.playing = true;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.timerId = window.setInterval(() => this.scheduler(), 50);
    }
  }

  private compNode: DynamicsCompressorNode | null = null;

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private scheduler(): void {
    if (!this.ctx || !this.playing) return;
    const lookAhead = 0.14;
    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      this.scheduleStep(this.step, this.nextNoteTime);
      const isNight = this.currentChapter === 'firefly-dusk' || this.currentChapter === 'campout-stars';
      const stepDuration = isNight ? 0.27 : 0.215; // ~139 eighth-notes/min upbeat summer groove!
      this.nextNoteTime += stepDuration;
      this.step = (this.step + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.compNode || !this.enabled) return;

    const isNight = this.currentChapter === 'firefly-dusk' || this.currentChapter === 'campout-stars';
    const isDiscovery = this.currentChapter === 'discovery';
    const chordIdx = Math.floor(step / 8) % CHORDS.length;
    const chord = CHORDS[chordIdx]!;

    // 1. Bouncy upright/tuba bass on downbeats (0, 4)
    if (step % 4 === 0) {
      const root = BASS_NOTES[chordIdx]!;
      const note = step % 8 === 4 ? root + 7 : root;
      this.playBass(midiToFreq(note), time, isNight ? 0.34 : 0.26);
    }

    // 2. Cheerful ukulele / pizzicato chord strum on off-beats & beats
    if (step % 2 === 0 && (!isNight || step % 4 === 0)) {
      const accent = step % 4 === 2 ? 0.08 : 0.055;
      chord.forEach((m, idx) => {
        this.playUkulele(midiToFreq(m), time + idx * 0.016, accent);
      });
    }

    // 3. Lead Marimba / Celesta melody
    const melody = isNight ? MELODY_NIGHT : MELODY_SUNNY;
    const melNote = melody[step];
    if (melNote !== null && melNote !== undefined) {
      const transposed = isDiscovery ? melNote + 2 : melNote;
      if (isNight) {
        this.playCelesta(midiToFreq(transposed), time, 0.14);
      } else {
        this.playMarimba(midiToFreq(transposed), time, 0.18);
      }
    }

    // 4. Light brushed summer shaker & woodblock bounce
    if (!isNight) {
      if (step % 2 === 1) {
        this.playShaker(time, 0.045);
      }
      if (step % 8 === 2 || step % 8 === 6) {
        this.playWoodblock(time, step % 8 === 2 ? 780 : 920);
      }
    }
  }

  private playMarimba(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.compNode) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 4, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.36);

    overGain.gain.setValueAtTime(0.0001, time);
    overGain.gain.linearRampToValueAtTime(vol * 0.28, time + 0.004);
    overGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.compNode);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + 0.4);
    overtone.stop(time + 0.1);
  }

  private playCelesta(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.compNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.65);
    osc.connect(gain);
    gain.connect(this.compNode);
    osc.start(time);
    osc.stop(time + 0.7);
  }

  private playUkulele(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.compNode) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(550, time + 0.22);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.compNode);
    osc.start(time);
    osc.stop(time + 0.28);
  }

  private playBass(freq: number, time: number, dur: number): void {
    if (!this.ctx || !this.compNode) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.22, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.compNode);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  private playShaker(time: number, vol: number): void {
    if (!this.ctx || !this.compNode || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4600, time);
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.compNode);
    src.start(time);
    src.stop(time + 0.07);
  }

  private playWoodblock(time: number, freq: number): void {
    if (!this.ctx || !this.compNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.85, time + 0.05);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.055, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

    osc.connect(gain);
    gain.connect(this.compNode);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  public playIngredientPop(): void {
    void this.ensureRunning().then(() => {
      if (!this.ctx || !this.compNode || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.compNode);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  }

  public playChuckle(): void {
    if (!this.ctx || !this.compNode || !this.enabled) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      this.playMarimba(f, now + idx * 0.055, 0.16);
    });
  }

  public playDiscoveryStinger(): void {
    if (!this.ctx || !this.compNode || !this.enabled) return;
    const now = this.ctx.currentTime;
    // Playful Pixar "Whoa-Ta-Da!" surprise arpeggio
    const notes = [62, 66, 69, 74, 78, 86];
    notes.forEach((m, idx) => {
      this.playMarimba(midiToFreq(m), now + idx * 0.065, 0.22);
    });
  }
}
