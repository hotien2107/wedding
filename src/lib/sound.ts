'use client';

import { extractGoogleDriveFileId } from '@/lib/drive';

export function resolvePlayableMusicUrl(rawTrack: string): string {
  const trimmed = rawTrack.trim();
  if (!trimmed || trimmed.startsWith('builtin:')) return trimmed || 'builtin:canon-in-d';
  if (trimmed.startsWith('public/')) {
    return '/' + trimmed.slice('public/'.length);
  }
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `/api/music?id=${driveId}`;
  }
  if (
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('https://') &&
    !trimmed.startsWith('/') &&
    /\.(mp3|m4a|wav|ogg|aac)$/i.test(trimmed)
  ) {
    return `/photos/${trimmed}`;
  }
  return trimmed;
}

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

type StateListener = (isPlaying: boolean) => void;

/**
 * Unified Wedding Audio Engine:
 * - Plays custom uploaded MP3/M4A/WAV/OGG files or external audio URLs via HTML5 Audio
 * - Plays built-in romantic wedding melodies via Web Audio API synthesizer with rich warm harmonics
 * - Keeps global FloatingMusicPlayer and Slideshow music button 100% synchronized
 */
class WeddingSoundEngine {
  private ctx: AudioContext | null = null;
  private bgInterval: ReturnType<typeof setInterval> | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isMuted: boolean = false;
  private isPlayingBg: boolean = false;
  private activeTrackId: string = 'builtin:canon-in-d';
  private volume: number = 0.8;
  private listeners: Set<StateListener> = new Set();

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => fn(this.isPlayingBg));
  }

  private async ensureAudioContext(): Promise<AudioContext | null> {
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
      try {
        await this.ctx.resume();
      } catch {
        // Browser blocked autoplay without user gesture
      }
    }
    return this.ctx;
  }

  private getAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
    }
    return this.audioEl;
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

  public getIsPlaying(): boolean {
    return this.isPlayingBg;
  }

  public setTrack(trackId: string, customVol?: number) {
    if (typeof customVol === 'number') {
      this.setVolume(customVol);
    }
    const cleaned = trackId.trim() || 'builtin:canon-in-d';
    const changed = this.activeTrackId !== cleaned;
    this.activeTrackId = cleaned;
    if (changed && this.isPlayingBg) {
      void this.startBackgroundMusic(cleaned, this.volume);
    }
  }

  public getTrack(): string {
    return this.activeTrackId;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  /**
   * Plays a gentle wax seal "pop" + soft paper rustle sound when opening the envelope
   */
  public async playEnvelopeOpenSound() {
    if (this.isMuted) return;
    const ctx = await this.ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // 1. Subtle "Pop" when seal cracks
    const osc = ctx.createOscillator();
    const popGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

    popGain.gain.setValueAtTime(0.24, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(popGain);
    popGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // 2. Soft paper rustle
    const bufferSize = Math.floor(ctx.sampleRate * 0.65);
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
    rustleGain.gain.linearRampToValueAtTime(0.06, now + 0.42);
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
      noteGain.gain.linearRampToValueAtTime(0.08, now + 0.9 + idx * 0.12);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.1 + idx * 0.12);

      noteOsc.connect(noteGain);
      noteGain.connect(ctx.destination);
      noteOsc.start(now + 0.85 + idx * 0.12);
      noteOsc.stop(now + 2.2 + idx * 0.12);
    });
  }

  /**
   * Starts background music — either a custom MP3/M4A/WAV file or a built-in romantic wedding melody
   */
  public async startBackgroundMusic(
    trackId: string = this.activeTrackId,
    customVol?: number
  ): Promise<boolean> {
    if (typeof customVol === 'number') {
      this.setVolume(customVol);
    }

    const targetTrack = (trackId || this.activeTrackId || 'builtin:canon-in-d').trim();

    // Stop any previous loop before starting fresh
    this.stopInternal();
    this.activeTrackId = targetTrack;
    this.isMuted = false;

    // CASE 1: Custom audio file path or URL (.mp3, .m4a, .wav, .ogg, Google Drive audio link, etc.)
    if (!targetTrack.startsWith('builtin:')) {
      const audio = this.getAudioElement();
      if (audio) {
        try {
          const playableUrl = resolvePlayableMusicUrl(targetTrack);
          audio.src = playableUrl;
          audio.volume = this.volume;
          audio.loop = true;
          await audio.play();
          this.isPlayingBg = true;
          this.notifyListeners();
          return true;
        } catch {
          // If custom audio file fails to load, fallback to built-in Canon in D so music still works
        }
      }
    }

    // CASE 2: Built-in Web Audio API romantic piano & strings synthesizer
    const ctx = await this.ensureAudioContext();
    if (!ctx) return false;
    if (ctx.state !== 'running') {
      // Autoplay was blocked because there was no user click yet — do NOT mark isPlayingBg=true
      this.isPlayingBg = false;
      this.notifyListeners();
      return false;
    }

    this.isPlayingBg = true;
    this.notifyListeners();

    const progressions: Record<
      string,
      { chords: number[][]; bass: number[]; tempoMs: number }
    > = {
      'builtin:canon-in-d': {
        tempoMs: 2000,
        bass: [146.83, 110.0, 123.47, 92.5, 98.0, 73.42, 98.0, 110.0],
        chords: [
          [293.66, 369.99, 440.0, 587.33, 739.99], // D major
          [220.0, 277.18, 329.63, 440.0, 659.25], // A major
          [246.94, 293.66, 369.99, 493.88, 587.33], // B minor
          [185.0, 220.0, 277.18, 369.99, 554.37], // F# minor
          [196.0, 246.94, 293.66, 392.0, 587.33], // G major
          [146.83, 220.0, 293.66, 369.99, 440.0], // D major
          [196.0, 246.94, 293.66, 392.0, 493.88], // G major
          [220.0, 277.18, 329.63, 440.0, 554.37], // A major
        ],
      },
      'builtin:love-waltz': {
        tempoMs: 1750,
        bass: [130.81, 110.0, 87.31, 98.0],
        chords: [
          [261.63, 329.63, 392.0, 523.25, 659.25], // C major
          [220.0, 261.63, 329.63, 440.0, 523.25], // A minor
          [174.61, 220.0, 261.63, 349.23, 523.25], // F major
          [196.0, 246.94, 293.66, 392.0, 587.33], // G major
        ],
      },
      'builtin:sweet-promise': {
        tempoMs: 2150,
        bass: [174.61, 164.81, 146.83, 130.81],
        chords: [
          [349.23, 440.0, 523.25, 659.25, 880.0], // Fmaj7
          [329.63, 392.0, 493.88, 587.33, 783.99], // Em7
          [293.66, 349.23, 440.0, 523.25, 698.46], // Dm7
          [261.63, 329.63, 392.0, 523.25, 659.25], // Cmaj7
        ],
      },
    };

    const selected = progressions[targetTrack] || progressions['builtin:canon-in-d'];
    let step = 0;

    const playArpeggioBar = () => {
      if (!this.isPlayingBg || this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
      const chord = selected.chords[step % selected.chords.length];
      const bassFreq = selected.bass[step % selected.bass.length];
      const baseTime = this.ctx.currentTime;
      const noteSpacing = selected.tempoMs / 1000 / chord.length;
      const masterVol = Math.max(0.05, this.volume);

      // Warm bass pad note for fullness
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, baseTime);
      bassGain.gain.setValueAtTime(0.001, baseTime);
      bassGain.gain.linearRampToValueAtTime(0.14 * masterVol, baseTime + 0.12);
      bassGain.gain.exponentialRampToValueAtTime(0.001, baseTime + selected.tempoMs / 1000 + 0.3);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start(baseTime);
      bassOsc.stop(baseTime + selected.tempoMs / 1000 + 0.35);

      // Arpeggio piano + bell melody notes
      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const noteStart = baseTime + idx * noteSpacing;
        const isMelodyTop = idx >= chord.length - 2;
        const peakGain = (isMelodyTop ? 0.2 : 0.14) * masterVol;

        // Primary warm piano oscillator
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = isMelodyTop ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, noteStart);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2400, noteStart);

        gain.gain.setValueAtTime(0.001, noteStart);
        gain.gain.linearRampToValueAtTime(peakGain, noteStart + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 1.85);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(noteStart);
        osc.stop(noteStart + 1.9);
      });

      step++;
    };

    playArpeggioBar();
    this.bgInterval = setInterval(playArpeggioBar, selected.tempoMs);
    return true;
  }

  private stopInternal() {
    this.isPlayingBg = false;
    if (this.bgInterval) {
      clearInterval(this.bgInterval);
      this.bgInterval = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public stopBackgroundMusic() {
    this.stopInternal();
    this.notifyListeners();
  }
}

export const soundEngine = new WeddingSoundEngine();
