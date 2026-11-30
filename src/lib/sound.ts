'use client';

export const BUILTIN_WEDDING_TRACKS = [
  {
    id: 'builtin:canon-in-d',
    title: 'Canon in D – Piano & Strings Lãng Mạn',
    description: 'Giai điệu đám cưới kinh điển, ấm áp và trang trọng',
  },
  {
    id: 'builtin:love-waltz',
    title: 'Waltz Tình Yêu Ngọt Ngào (Music Box)',
    description: 'Nhịp điệu Waltz 3/4 nhẹ nhàng, bay bổng như hộp nhạc cưới',
  },
  {
    id: 'builtin:sweet-promise',
    title: 'Lời Hứa Trăm Năm (Acoustic Harp & Chime)',
    description: 'Tiếng đàn Harp kết hợp chuông gió trong trẻo, sâu lắng',
  },
] as const;

// Web Audio API synthesizer for subtle paper rustle, wax seal pop, and romantic wedding melodies
class WeddingSoundEngine {
  private ctx: AudioContext | null = null;
  private bgInterval: ReturnType<typeof setInterval> | null = null;
  private isMuted: boolean = false;
  private isPlayingBg: boolean = false;
  private activeTrackId: string = 'builtin:canon-in-d';
  private volume: number = 0.75;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  public getVolume(): number {
    return this.volume;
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
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5];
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
   * Starts a built-in romantic wedding melody loop (Canon in D, Love Waltz, or Sweet Promise)
   */
  public startBackgroundMusic(trackId: string = this.activeTrackId, customVol?: number) {
    const ctx = this.getContext();
    if (!ctx) return;

    if (typeof customVol === 'number') {
      this.setVolume(customVol);
    }

    if (this.isPlayingBg && this.activeTrackId === trackId) return;
    this.stopBackgroundMusic();

    this.activeTrackId = trackId;
    this.isPlayingBg = true;
    this.isMuted = false;

    // 3 romantic chord + melody progressions
    const progressions: Record<string, { chords: number[][]; tempoMs: number; wave: OscillatorType }> = {
      'builtin:canon-in-d': {
        tempoMs: 2100,
        wave: 'triangle',
        chords: [
          [293.66, 369.99, 440.0, 587.33, 739.99], // D major (D4, F#4, A4, D5, F#5)
          [220.0, 277.18, 329.63, 440.0, 659.25],  // A major (A3, C#4, E4, A4, E5)
          [246.94, 293.66, 369.99, 493.88, 587.33], // B minor (B3, D4, F#4, B4, D5)
          [185.0, 220.0, 277.18, 369.99, 554.37],  // F# minor
          [196.0, 246.94, 293.66, 392.0, 587.33],  // G major
          [146.83, 220.0, 293.66, 369.99, 440.0],  // D major
          [196.0, 246.94, 293.66, 392.0, 493.88],  // G major
          [220.0, 277.18, 329.63, 440.0, 554.37],  // A major
        ],
      },
      'builtin:love-waltz': {
        tempoMs: 1800,
        wave: 'sine',
        chords: [
          [261.63, 329.63, 392.0, 523.25, 659.25], // C major waltz
          [220.0, 261.63, 329.63, 440.0, 523.25],  // A minor
          [174.61, 220.0, 261.63, 349.23, 523.25], // F major
          [196.0, 246.94, 293.66, 392.0, 587.33],  // G major
        ],
      },
      'builtin:sweet-promise': {
        tempoMs: 2300,
        wave: 'sine',
        chords: [
          [349.23, 440.0, 523.25, 659.25, 880.0],  // Fmaj7 dreamy harp
          [329.63, 392.0, 493.88, 587.33, 783.99], // Em7
          [293.66, 349.23, 440.0, 523.25, 698.46], // Dm7
          [261.63, 329.63, 392.0, 523.25, 659.25], // Cmaj7
        ],
      },
    };

    const selected = progressions[trackId] || progressions['builtin:canon-in-d'];
    let step = 0;

    const playArpeggioBar = () => {
      if (!this.isPlayingBg || this.isMuted || !this.ctx) return;
      const chord = selected.chords[step % selected.chords.length];
      const baseTime = this.ctx.currentTime;
      const noteSpacing = selected.tempoMs / 1000 / chord.length;
      const peakGain = 0.048 * this.volume;

      chord.forEach((freq, idx) => {
        if (!this.ctx || peakGain <= 0.0005) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === chord.length - 1 ? 'triangle' : selected.wave;
        const noteStart = baseTime + idx * noteSpacing;
        osc.frequency.setValueAtTime(freq, noteStart);

        gain.gain.setValueAtTime(0.0004, noteStart);
        gain.gain.linearRampToValueAtTime(
          idx === chord.length - 1 ? peakGain * 1.15 : peakGain,
          noteStart + 0.09
        );
        gain.gain.exponentialRampToValueAtTime(0.0004, noteStart + 1.75);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(noteStart);
        osc.stop(noteStart + 1.8);
      });

      step++;
    };

    playArpeggioBar();
    this.bgInterval = setInterval(playArpeggioBar, selected.tempoMs);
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
