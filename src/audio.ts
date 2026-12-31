// Procedural Web Audio soundscape: Vietnamese pentatonic bamboo chimes & warm firework blooms

class SpringSoundscape {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private chimeTimer: number | null = null;

  // D major / Vietnamese traditional pentatonic frequencies (D5, E5, G5, A5, B5, D6)
  private readonly scale = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playChime(0.18, 2);
      this.startAmbientLoop();
    } else {
      this.stopAmbientLoop();
    }
    return this.enabled;
  }

  private startAmbientLoop(): void {
    this.stopAmbientLoop();
    const tick = () => {
      if (!this.enabled) return;
      this.playChime(0.08);
      if (Math.random() > 0.55) {
        window.setTimeout(() => {
          if (this.enabled) this.playChime(0.055);
        }, 320 + Math.random() * 480);
      }
      this.chimeTimer = window.setTimeout(tick, 2800 + Math.random() * 3400);
    };
    this.chimeTimer = window.setTimeout(tick, 1800);
  }

  private stopAmbientLoop(): void {
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
  }

  public playChime(volume = 0.14, forcedIndex?: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freq =
      forcedIndex !== undefined
        ? this.scale[forcedIndex % this.scale.length]
        : this.scale[Math.floor(Math.random() * this.scale.length)];

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.01, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(ctx.destination);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.5);
    overtone.stop(now + 0.9);
  }

  public playWishCelebration(): void {
    if (!this.enabled) return;
    [0, 2, 3, 5].forEach((noteIdx, i) => {
      window.setTimeout(() => this.playChime(0.14, noteIdx), i * 110);
    });
  }

  public playFireworkBloom(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const decay = Math.pow(1 - i / bufferSize, 2.4);
      data[i] = (Math.random() * 2 - 1) * decay;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420 + Math.random() * 240, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playFinaleFanfare(): void {
    if (!this.enabled) return;
    [0, 1, 2, 3, 4, 5].forEach((noteIdx, i) => {
      window.setTimeout(() => this.playChime(0.16, noteIdx), i * 140);
    });
    window.setTimeout(() => this.playFireworkBloom(), 750);
  }
}

export const soundscape = new SpringSoundscape();
