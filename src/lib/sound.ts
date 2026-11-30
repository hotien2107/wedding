'use client';

// Web Audio API synthesizer for subtle paper rustle, wax seal pop, and romantic piano chords
class WeddingSoundEngine {
  private ctx: AudioContext | null = null;
  private bgInterval: ReturnType<typeof setInterval> | null = null;
  private isMuted: boolean = false;
  private isPlayingBg: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.isPlayingBg) {
      this.stopBackgroundMusic();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Plays a gentle wax seal "pop" + soft paper rustle sound when opening the envelope
   */
  public playEnvelopeOpenSound() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Subtle "Pop" when seal cracks
    const osc = ctx.createOscillator();
    const popGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

    popGain.gain.setValueAtTime(0.18, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(popGain);
    popGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // 2. Soft paper rustle (filtered white noise) when card slides out
    const bufferSize = ctx.sampleRate * 0.65;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now + 0.25);
    filter.Q.setValueAtTime(1.8, now + 0.25);

    const rustleGain = ctx.createGain();
    rustleGain.gain.setValueAtTime(0.001, now + 0.22);
    rustleGain.gain.linearRampToValueAtTime(0.045, now + 0.42);
    rustleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    whiteNoise.connect(filter);
    filter.connect(rustleGain);
    rustleGain.connect(ctx.destination);

    whiteNoise.start(now + 0.22);
    whiteNoise.stop(now + 0.87);

    // 3. Gentle warm chime at reveal
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    chimeNotes.forEach((freq, idx) => {
      const noteOsc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      noteOsc.type = 'triangle';
      noteOsc.frequency.setValueAtTime(freq, now + 0.85 + idx * 0.12);

      noteGain.gain.setValueAtTime(0.001, now + 0.85 + idx * 0.12);
      noteGain.gain.linearRampToValueAtTime(0.05, now + 0.9 + idx * 0.12);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.1 + idx * 0.12);

      noteOsc.connect(noteGain);
      noteGain.connect(ctx.destination);
      noteOsc.start(now + 0.85 + idx * 0.12);
      noteOsc.stop(now + 2.2 + idx * 0.12);
    });
  }

  /**
   * Starts a delicate, soothing ambient music-box melody loop
   */
  public startBackgroundMusic() {
    const ctx = this.getContext();
    if (!ctx) return;
    if (this.isPlayingBg) return;

    this.isPlayingBg = true;
    this.isMuted = false;

    // Romantic arpeggio progression (Canon-inspired warm intervals)
    const progression = [
      [261.63, 329.63, 392.0, 523.25], // C major
      [196.0, 246.94, 293.66, 392.0],  // G major
      [220.0, 261.63, 329.63, 440.0],  // A minor
      [174.61, 220.0, 261.63, 349.23], // F major
    ];
    let step = 0;

    const playArpeggioBar = () => {
      if (!this.isPlayingBg || this.isMuted || !this.ctx) return;
      const chord = progression[step % progression.length];
      const baseTime = this.ctx.currentTime;

      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, baseTime + idx * 0.45);

        gain.gain.setValueAtTime(0.0005, baseTime + idx * 0.45);
        gain.gain.linearRampToValueAtTime(0.032, baseTime + idx * 0.45 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0005, baseTime + idx * 0.45 + 1.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(baseTime + idx * 0.45);
        osc.stop(baseTime + idx * 0.45 + 1.65);
      });

      step++;
    };

    playArpeggioBar();
    this.bgInterval = setInterval(playArpeggioBar, 2000);
  }

  public stopBackgroundMusic() {
    this.isPlayingBg = false;
    if (this.bgInterval) {
      clearInterval(this.bgInterval);
      this.bgInterval = null;
    }
  }
}

export const soundEngine = new WeddingSoundEngine();
