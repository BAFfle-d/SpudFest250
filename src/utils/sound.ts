const MUTE_KEY = 'robotater_arcade_muted_v1';

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem(MUTE_KEY) === 'true';
      } catch {
        this.muted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): boolean {
    this.muted = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUTE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
    }
    return this.muted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(460, 620, 0.08, 'triangle', 0.13);
  }

  public playPop(): void {
    this.playTone(340, 760, 0.09, 'sine', 0.14);
  }

  public playCoin(): void {
    this.playTone(784, 784, 0.07, 'square', 0.08, 0);
    this.playTone(1046.5, 1046.5, 0.16, 'triangle', 0.12, 0.06);
  }

  public playChime(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.18, 'triangle', 0.12, i * 0.065);
    });
  }

  public playFanfare(): void {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.12, t: 0.22 },
      { f: 1046.5, d: 0.34, t: 0.34 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.45, t: 0.7 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.f, m.d, 'triangle', 0.14, m.t);
    });
  }

  public playFlap(): void {
    this.playTone(260, 440, 0.12, 'sine', 0.1);
  }

  public playToss(): void {
    this.playTone(220, 520, 0.14, 'triangle', 0.11);
  }

  public playBounce(): void {
    this.playTone(280, 190, 0.11, 'sine', 0.12);
    this.playTone(190, 320, 0.11, 'sine', 0.1, 0.08);
  }

  public playSweep(): void {
    this.playTone(300, 540, 0.11, 'triangle', 0.1);
  }

  public playSplash(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }
}

export const soundManager = new SoundManager();
