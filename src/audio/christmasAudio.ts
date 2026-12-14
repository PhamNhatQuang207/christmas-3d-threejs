/**
 * Hybrid Christmas Audio Engine:
 * - Default ('vocal'): Official vocal version of "All I Want for Christmas Is You"
 *   via YouTube IFrame API (preloaded on init, cascading verified official IDs),
 *   paired with subtle Web Audio needle-drop SFX, optional vinyl crackle warmth,
 *   beat-synced 3D telemetry, and real-time lyric line display.
 * - Instrumental ('piano'): Warm Acoustic Grand Piano + Sparkling Music-Box Celesta
 *   + Upright Bass + Sleigh Bells (no harsh synth/flute lead).
 * - Custom ('custom'): User-uploaded MP3/WAV file routed through Web Audio Analyser.
 */

export type MusicMode = 'vocal' | 'piano' | 'custom';

export interface AudioMetrics {
  energy: number;
  bass: number;
  bars: number[];
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  loadVideoById: (id: string) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: string | HTMLElement,
        opts: {
          width?: number;
          height?: number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface NoteEvent {
  beat: number;
  dur: number;
  midi: number;
  vel?: number;
}

interface ChordEvent {
  beat: number;
  dur: number;
  midis: number[];
  bassMidi: number;
  vel?: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Note constants (G major)
const G2 = 43, A2 = 45, B2 = 47, C3 = 48, D3 = 50, E3 = 52, G3 = 55;
const B3 = 59, C4 = 60, D4 = 62, Ds4 = 63, E4 = 64, Fs4 = 66, G4 = 67;
const Gs4 = 68, A4 = 69, B4 = 71, C5 = 72, D5 = 74, Ds5 = 75, E5 = 76;
const Fs5 = 78, G5 = 79, A5 = 81, B5 = 83;

const TOTAL_BEATS = 112;

const CHORDS: ChordEvent[] = [
  { beat: 0, dur: 4, midis: [G3, B3, D4, Fs4], bassMidi: G2, vel: 0.7 },
  { beat: 4, dur: 4, midis: [G3, B3, D4, E4], bassMidi: G2, vel: 0.7 },
  { beat: 8, dur: 4, midis: [G3, C4, Ds4, E4], bassMidi: G2, vel: 0.75 },
  { beat: 12, dur: 4, midis: [G3, B3, D4, G4], bassMidi: D3, vel: 0.8 },
  { beat: 16, dur: 4, midis: [G3, B3, D4, G4], bassMidi: G2 },
  { beat: 20, dur: 4, midis: [B3, D4, G4, B4], bassMidi: B2 },
  { beat: 24, dur: 4, midis: [C4, E4, G4, C5], bassMidi: C3 },
  { beat: 28, dur: 4, midis: [C4, Ds4, G4, A4], bassMidi: C3 },
  { beat: 32, dur: 4, midis: [D4, G4, B4], bassMidi: D3 },
  { beat: 36, dur: 4, midis: [D4, Gs4, B4, E5], bassMidi: E3 },
  { beat: 40, dur: 4, midis: [C4, E4, G4, A4], bassMidi: A2 },
  { beat: 44, dur: 4, midis: [C4, Fs4, A4, D5], bassMidi: D3 },
  { beat: 48, dur: 4, midis: [B3, Ds4, Fs4, A4], bassMidi: B2 },
  { beat: 52, dur: 4, midis: [B3, E4, G4, B4], bassMidi: E3 },
  { beat: 56, dur: 4, midis: [C4, Ds4, G4, A4], bassMidi: C3 },
  { beat: 60, dur: 4, midis: [B3, D4, G4], bassMidi: D3 },
  { beat: 64, dur: 4, midis: [B3, Ds4, Fs4, A4], bassMidi: B2 },
  { beat: 68, dur: 4, midis: [B3, E4, G4, B4], bassMidi: E3 },
  { beat: 72, dur: 4, midis: [C4, E4, G4, A4], bassMidi: A2 },
  { beat: 76, dur: 4, midis: [C4, Fs4, A4, D5], bassMidi: D3 },
  { beat: 80, dur: 4, midis: [G3, B3, D4, G4], bassMidi: G2, vel: 1.0 },
  { beat: 84, dur: 4, midis: [B3, D4, G4, B4], bassMidi: B2, vel: 1.0 },
  { beat: 88, dur: 4, midis: [C4, E4, G4, C5], bassMidi: C3, vel: 1.0 },
  { beat: 92, dur: 4, midis: [C4, Ds4, G4, A4], bassMidi: C3, vel: 1.0 },
  { beat: 96, dur: 4, midis: [D4, G4, B4], bassMidi: D3, vel: 1.0 },
  { beat: 100, dur: 4, midis: [D4, Gs4, B4, E5], bassMidi: E3, vel: 1.0 },
  { beat: 104, dur: 2, midis: [C4, E4, G4, A4], bassMidi: A2, vel: 0.95 },
  { beat: 106, dur: 2, midis: [C4, Fs4, A4, D5], bassMidi: D3, vel: 1.0 },
  { beat: 108, dur: 4, midis: [B3, D4, G4, B4], bassMidi: G2, vel: 0.95 },
];

const INTRO_BELLS: NoteEvent[] = [
  { beat: 0.0, dur: 1.2, midi: G4, vel: 0.7 },
  { beat: 0.5, dur: 1.2, midi: B4, vel: 0.75 },
  { beat: 1.0, dur: 1.2, midi: D5, vel: 0.8 },
  { beat: 1.5, dur: 1.5, midi: Fs5, vel: 0.85 },
  { beat: 2.25, dur: 1.2, midi: G5, vel: 0.9 },
  { beat: 3.0, dur: 1.4, midi: D5, vel: 0.75 },
  { beat: 4.0, dur: 1.2, midi: G4, vel: 0.7 },
  { beat: 4.5, dur: 1.2, midi: B4, vel: 0.75 },
  { beat: 5.0, dur: 1.2, midi: D5, vel: 0.8 },
  { beat: 5.5, dur: 1.5, midi: E5, vel: 0.85 },
  { beat: 6.25, dur: 1.2, midi: G5, vel: 0.85 },
  { beat: 7.0, dur: 1.4, midi: E5, vel: 0.75 },
  { beat: 8.0, dur: 1.2, midi: G4, vel: 0.7 },
  { beat: 8.5, dur: 1.2, midi: C5, vel: 0.75 },
  { beat: 9.0, dur: 1.2, midi: Ds5, vel: 0.82 },
  { beat: 9.5, dur: 1.5, midi: E5, vel: 0.85 },
  { beat: 10.25, dur: 1.4, midi: G5, vel: 0.9 },
  { beat: 11.0, dur: 1.4, midi: Ds5, vel: 0.78 },
  { beat: 12.0, dur: 1.2, midi: D5, vel: 0.8 },
  { beat: 12.5, dur: 1.2, midi: B4, vel: 0.75 },
  { beat: 13.0, dur: 1.2, midi: G4, vel: 0.75 },
  { beat: 13.5, dur: 1.5, midi: D5, vel: 0.88 },
  { beat: 14.5, dur: 1.5, midi: G5, vel: 0.92 },
];

const MELODY: NoteEvent[] = [
  { beat: 16.0, dur: 0.65, midi: G4, vel: 0.82 },
  { beat: 16.66, dur: 0.65, midi: B4, vel: 0.85 },
  { beat: 17.33, dur: 0.8, midi: D5, vel: 0.9 },
  { beat: 18.0, dur: 0.75, midi: Fs5, vel: 0.92 },
  { beat: 18.75, dur: 0.65, midi: G5, vel: 0.95 },
  { beat: 19.5, dur: 0.65, midi: Fs5, vel: 0.88 },
  { beat: 20.15, dur: 0.9, midi: E5, vel: 0.9 },
  { beat: 21.15, dur: 1.4, midi: D5, vel: 0.86 },

  { beat: 24.0, dur: 0.65, midi: C5, vel: 0.85 },
  { beat: 24.66, dur: 0.65, midi: D5, vel: 0.88 },
  { beat: 25.33, dur: 0.75, midi: E5, vel: 0.92 },
  { beat: 26.0, dur: 0.75, midi: G5, vel: 0.94 },
  { beat: 26.8, dur: 0.7, midi: E5, vel: 0.88 },
  { beat: 27.5, dur: 0.7, midi: D5, vel: 0.85 },
  { beat: 28.25, dur: 1.0, midi: Ds5, vel: 0.9 },
  { beat: 29.4, dur: 1.5, midi: C5, vel: 0.84 },

  { beat: 32.0, dur: 0.65, midi: B4, vel: 0.84 },
  { beat: 32.66, dur: 0.65, midi: C5, vel: 0.86 },
  { beat: 33.33, dur: 0.7, midi: D5, vel: 0.9 },
  { beat: 34.0, dur: 0.75, midi: B4, vel: 0.86 },
  { beat: 34.75, dur: 0.7, midi: A4, vel: 0.84 },
  { beat: 35.5, dur: 0.8, midi: G4, vel: 0.85 },
  { beat: 36.4, dur: 0.85, midi: B4, vel: 0.88 },
  { beat: 37.35, dur: 1.4, midi: Gs4, vel: 0.85 },

  { beat: 40.0, dur: 0.65, midi: A4, vel: 0.84 },
  { beat: 40.66, dur: 0.65, midi: B4, vel: 0.86 },
  { beat: 41.33, dur: 0.75, midi: C5, vel: 0.9 },
  { beat: 42.1, dur: 0.7, midi: E5, vel: 0.92 },
  { beat: 42.9, dur: 0.75, midi: D5, vel: 0.88 },
  { beat: 43.7, dur: 0.75, midi: C5, vel: 0.86 },
  { beat: 44.5, dur: 1.8, midi: A4, vel: 0.88 },

  { beat: 48.0, dur: 0.65, midi: B4, vel: 0.86 },
  { beat: 48.66, dur: 0.65, midi: Ds5, vel: 0.9 },
  { beat: 49.33, dur: 0.8, midi: Fs5, vel: 0.94 },
  { beat: 50.15, dur: 0.8, midi: A5, vel: 0.96 },
  { beat: 51.0, dur: 0.75, midi: G5, vel: 0.92 },
  { beat: 52.0, dur: 0.85, midi: E5, vel: 0.9 },
  { beat: 53.0, dur: 1.5, midi: B4, vel: 0.86 },

  { beat: 56.0, dur: 0.65, midi: C5, vel: 0.86 },
  { beat: 56.66, dur: 0.65, midi: Ds5, vel: 0.9 },
  { beat: 57.33, dur: 0.75, midi: G5, vel: 0.94 },
  { beat: 58.1, dur: 0.75, midi: A5, vel: 0.95 },
  { beat: 58.9, dur: 0.7, midi: G5, vel: 0.92 },
  { beat: 59.7, dur: 0.75, midi: Fs5, vel: 0.9 },
  { beat: 60.5, dur: 1.8, midi: D5, vel: 0.88 },

  { beat: 64.0, dur: 0.7, midi: Ds5, vel: 0.88 },
  { beat: 64.75, dur: 0.7, midi: Fs5, vel: 0.92 },
  { beat: 65.5, dur: 0.8, midi: A5, vel: 0.95 },
  { beat: 66.4, dur: 1.0, midi: G5, vel: 0.94 },
  { beat: 68.0, dur: 0.8, midi: E5, vel: 0.92 },
  { beat: 69.0, dur: 1.5, midi: B4, vel: 0.86 },

  { beat: 72.0, dur: 0.7, midi: C5, vel: 0.88 },
  { beat: 72.75, dur: 0.7, midi: E5, vel: 0.92 },
  { beat: 73.5, dur: 0.85, midi: G5, vel: 0.95 },
  { beat: 74.5, dur: 1.2, midi: Fs5, vel: 0.96 },
  { beat: 76.0, dur: 0.75, midi: D5, vel: 0.9 },
  { beat: 76.8, dur: 0.75, midi: E5, vel: 0.92 },
  { beat: 77.6, dur: 1.2, midi: Fs5, vel: 0.94 },

  { beat: 80.0, dur: 0.7, midi: G5, vel: 0.96 },
  { beat: 80.75, dur: 0.7, midi: G5, vel: 0.94 },
  { beat: 81.5, dur: 0.7, midi: Fs5, vel: 0.92 },
  { beat: 82.25, dur: 0.8, midi: E5, vel: 0.94 },
  { beat: 83.1, dur: 0.8, midi: D5, vel: 0.92 },
  { beat: 84.0, dur: 0.8, midi: B4, vel: 0.9 },
  { beat: 84.9, dur: 1.4, midi: D5, vel: 0.92 },

  { beat: 88.0, dur: 0.7, midi: E5, vel: 0.94 },
  { beat: 88.75, dur: 0.7, midi: G5, vel: 0.96 },
  { beat: 89.5, dur: 0.8, midi: A5, vel: 0.98 },
  { beat: 90.4, dur: 0.9, midi: G5, vel: 0.95 },
  { beat: 92.0, dur: 0.85, midi: Ds5, vel: 0.94 },
  { beat: 93.0, dur: 1.4, midi: E5, vel: 0.92 },

  { beat: 96.0, dur: 0.65, midi: D5, vel: 0.92 },
  { beat: 96.66, dur: 0.65, midi: E5, vel: 0.95 },
  { beat: 97.33, dur: 0.85, midi: G5, vel: 0.98 },
  { beat: 98.25, dur: 0.9, midi: B5, vel: 1.0 },
  { beat: 99.3, dur: 1.0, midi: A5, vel: 0.96 },
  { beat: 100.4, dur: 1.1, midi: G5, vel: 0.95 },
  { beat: 102.0, dur: 1.1, midi: E5, vel: 0.92 },

  { beat: 104.0, dur: 0.7, midi: E5, vel: 0.92 },
  { beat: 104.8, dur: 0.7, midi: G5, vel: 0.95 },
  { beat: 105.6, dur: 0.9, midi: Fs5, vel: 0.96 },
  { beat: 106.6, dur: 1.1, midi: A5, vel: 0.98 },
  { beat: 108.0, dur: 2.8, midi: G5, vel: 1.0 },
];

// Timed lyrics for Mariah Carey's "All I Want for Christmas Is You"
const TIMED_LYRICS: Array<{ t: number; line: string }> = [
  { t: 0, line: '♪ Chuông tuyết mở đầu...' },
  { t: 5, line: '♪ I don’t want a lot for Christmas...' },
  { t: 13, line: '♪ There is just one thing I need...' },
  { t: 21, line: '♪ I don’t care about the presents underneath the Christmas tree' },
  { t: 31, line: '♪ I just want you for my own, more than you could ever know' },
  { t: 40, line: '♪ Make my wish come true... All I want for Christmas is you!' },
  { t: 54, line: '♪ I don’t want a lot for Christmas, there is just one thing I need' },
  { t: 69, line: '♪ I won’t even wish for snow, I’m just gonna keep on waiting...' },
  { t: 84, line: '♪ I just want you for my own, more than you could ever know' },
  { t: 94, line: '♪ Make my wish come true... Baby, all I want for Christmas is you!' },
  { t: 108, line: '♪ Oh, I won’t ask for much this Christmas...' },
  { t: 122, line: '♪ Santa Claus won’t make me happy with a toy on Christmas Day' },
  { t: 135, line: '♪ I just want you for my own... All I want for Christmas is you!' },
  { t: 155, line: '♪ Oh, all the lights are shining so brightly everywhere...' },
  { t: 185, line: '♪ All I want for Christmas is you, baby!' },
];

const OFFICIAL_YT_IDS = ['aAkMkVFwAoo', 'NrGGIoDL6U4', 'yXQViqx6GMY', 'RmUWWVZw28E'];

export class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));

  private mode: MusicMode = 'vocal';
  private isPlayingState = false;
  private volume = 0.78;
  private vinylCrackleEnabled = true;
  private crackleNode: AudioBufferSourceNode | null = null;
  private crackleGain: GainNode | null = null;

  // Piano/Celesta lookahead scheduler
  private schedulerTimer: number | null = null;
  private nextBeatTime = 0;
  private currentBeat = 0;
  private readonly bpm = 144;

  // YouTube official vocal integration
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytIdIndex = 0;
  private ytContainerId = '';
  private pendingYtPlay = false;
  private onStateSyncCb: (() => void) | null = null;

  // Custom local MP3/WAV
  private customAudioEl: HTMLAudioElement | null = null;
  private customSourceNode: MediaElementAudioSourceNode | null = null;
  private customObjectUrl: string | null = null;
  private customTrackTitle: string | null = null;

  public get isPlaying(): boolean {
    return this.isPlayingState;
  }

  public get musicMode(): MusicMode {
    return this.mode;
  }

  public get trackTitle(): string {
    if (this.mode === 'custom' && this.customTrackTitle) {
      return this.customTrackTitle;
    }
    if (this.mode === 'piano') {
      return 'All I Want for Christmas (Piano)';
    }
    return 'All I Want for Christmas Is You — Mariah Carey';
  }

  public get hasCustomTrack(): boolean {
    return this.customTrackTitle !== null;
  }

  public onStateChange(cb: () => void): void {
    this.onStateSyncCb = cb;
  }

  /**
   * Preloads the YouTube IFrame API early so first user click starts vocal playback immediately.
   */
  public preloadVocal(containerId: string): void {
    this.ytContainerId = containerId;
    if (window.YT?.Player) {
      this.createYtPlayer();
      return;
    }

    const prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCb?.();
      this.createYtPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  private createYtPlayer(): void {
    if (!window.YT?.Player || this.ytPlayer || !this.ytContainerId) return;
    const hostEl = document.getElementById(this.ytContainerId);
    if (!hostEl) return;

    this.ytPlayer = new window.YT.Player(hostEl, {
      width: 240,
      height: 135,
      videoId: OFFICIAL_YT_IDS[this.ytIdIndex],
      playerVars: {
        autoplay: 0,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        loop: 1,
        playlist: OFFICIAL_YT_IDS[this.ytIdIndex],
      },
      events: {
        onReady: () => {
          this.ytReady = true;
          this.ytPlayer?.setVolume(Math.round(this.volume * 100));
          if (this.pendingYtPlay && this.mode === 'vocal') {
            this.pendingYtPlay = false;
            this.ytPlayer?.unMute();
            this.ytPlayer?.playVideo();
          }
        },
        onStateChange: (e) => {
          const YTState = window.YT?.PlayerState;
          if (!YTState) return;
          if (e.data === YTState.ENDED && this.mode === 'vocal' && this.isPlayingState) {
            this.ytPlayer?.playVideo();
          } else if (e.data === YTState.PLAYING && this.mode === 'vocal') {
            this.isPlayingState = true;
            this.onStateSyncCb?.();
          } else if (e.data === YTState.PAUSED && this.mode === 'vocal') {
            this.isPlayingState = false;
            this.stopVinylCrackle();
            this.onStateSyncCb?.();
          }
        },
        onError: () => {
          // Try next official embed ID; if all fail, fall back cleanly to Piano mode
          if (this.ytIdIndex + 1 < OFFICIAL_YT_IDS.length) {
            this.ytIdIndex++;
            this.ytPlayer?.loadVideoById(OFFICIAL_YT_IDS[this.ytIdIndex]);
          } else {
            this.ytReady = false;
            if (this.mode === 'vocal') {
              this.mode = 'piano';
              if (this.isPlayingState) {
                this.startPianoScheduler();
              }
              this.onStateSyncCb?.();
            }
          }
        },
      },
    });
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.85;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.reverbNode = this.createWarmReverb(this.ctx);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.3;

      this.musicBus.connect(compressor);
      this.musicBus.connect(this.reverbSend);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(compressor);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createWarmReverb(ctx: AudioContext): ConvolverNode {
    const duration = 2.0;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.5);
        const white = Math.random() * 2 - 1;
        data[i] = (i > 0 ? data[i - 1] * 0.45 + white * 0.55 : white) * decay * 0.42;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
    if (this.ytReady && this.ytPlayer) {
      this.ytPlayer.setVolume(Math.round(this.volume * 100));
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVinylCrackle(enabled: boolean): void {
    this.vinylCrackleEnabled = enabled;
    if (this.crackleGain && this.ctx) {
      const target = enabled && this.isPlayingState ? 0.038 : 0;
      this.crackleGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  public isVinylCrackleEnabled(): boolean {
    return this.vinylCrackleEnabled;
  }

  public setMode(nextMode: 'vocal' | 'piano'): void {
    if (this.mode === nextMode) return;
    const wasPlaying = this.isPlayingState;
    this.pause();
    this.mode = nextMode;
    if (wasPlaying) {
      this.play();
    }
    this.onStateSyncCb?.();
  }

  public togglePlay(): boolean {
    if (this.isPlayingState) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlayingState;
  }

  public play(): void {
    this.ensureContext();
    if (this.isPlayingState) return;
    this.isPlayingState = true;

    this.playNeedleDrop();
    this.startVinylCrackle();

    if (this.mode === 'custom' && this.customAudioEl) {
      void this.customAudioEl.play();
      return;
    }

    if (this.mode === 'vocal') {
      if (this.ytReady && this.ytPlayer) {
        this.ytPlayer.unMute();
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
        this.ytPlayer.playVideo();
      } else {
        this.pendingYtPlay = true;
      }
      return;
    }

    this.startPianoScheduler();
  }

  public pause(): void {
    if (!this.isPlayingState && !this.pendingYtPlay) return;
    this.isPlayingState = false;
    this.pendingYtPlay = false;

    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ytReady && this.ytPlayer) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // ignore if iframe detached
      }
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    this.stopVinylCrackle();
  }

  private startPianoScheduler(): void {
    if (!this.ctx) return;
    this.nextBeatTime = this.ctx.currentTime + 0.14;
    if (this.schedulerTimer === null) {
      this.schedulerTimer = window.setInterval(() => this.scheduleLoop(), 25);
    }
  }

  public async loadCustomAudioFile(file: File): Promise<void> {
    const ctx = this.ensureContext();
    this.pause();

    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    this.customObjectUrl = URL.createObjectURL(file);
    this.customTrackTitle = file.name.replace(/\.[^/.]+$/, '');
    this.mode = 'custom';

    if (!this.customAudioEl) {
      this.customAudioEl = new Audio();
      this.customAudioEl.loop = true;
      this.customAudioEl.crossOrigin = 'anonymous';
      this.customSourceNode = ctx.createMediaElementSource(this.customAudioEl);
      if (this.masterGain) {
        this.customSourceNode.connect(this.masterGain);
      }
    }

    this.customAudioEl.src = this.customObjectUrl;
    this.play();
    this.onStateSyncCb?.();
  }

  public resetToBuiltInTrack(): void {
    const wasPlaying = this.isPlayingState;
    this.pause();
    if (this.customAudioEl) {
      this.customAudioEl.src = '';
    }
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    this.customTrackTitle = null;
    this.currentBeat = 0;
    this.mode = 'vocal';
    if (wasPlaying) {
      this.play();
    }
    this.onStateSyncCb?.();
  }

  public getCurrentLyric(): string {
    if (!this.isPlayingState) return '';
    if (this.mode === 'custom') return 'Đang phát bản nhạc tùy chỉnh trên đĩa than';
    if (this.mode === 'piano') return 'Phiên bản Piano & Hộp nhạc Giáng Sinh';

    let t = 0;
    try {
      t = this.ytReady && this.ytPlayer ? this.ytPlayer.getCurrentTime() : 0;
    } catch {
      t = 0;
    }
    let current = TIMED_LYRICS[0].line;
    for (const item of TIMED_LYRICS) {
      if (t >= item.t) current = item.line;
      else break;
    }
    return current;
  }

  private startVinylCrackle(): void {
    if (!this.ctx || !this.musicBus || this.crackleNode) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      let sample = (Math.random() * 2 - 1) * 0.065;
      if (Math.random() < 0.0004) {
        sample += (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45);
      }
      data[i] = sample;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = this.vinylCrackleEnabled ? 0.038 : 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start();

    this.crackleNode = src;
    this.crackleGain = gain;
  }

  private stopVinylCrackle(): void {
    if (this.crackleNode) {
      try {
        this.crackleNode.stop();
        this.crackleNode.disconnect();
      } catch {
        // already stopped
      }
      this.crackleNode = null;
      this.crackleGain = null;
    }
  }

  private beatDuration(beat: number): number {
    const effBpm = beat < 16 ? 104 : this.bpm;
    return 60 / effBpm;
  }

  private scheduleLoop(): void {
    if (!this.ctx || !this.isPlayingState || this.mode !== 'piano') return;
    const lookahead = 0.14;

    while (this.nextBeatTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentBeat, this.nextBeatTime);
      const stepBeats = 0.25;
      this.nextBeatTime += stepBeats * this.beatDuration(this.currentBeat);
      this.currentBeat += stepBeats;
      if (this.currentBeat >= TOTAL_BEATS) {
        this.currentBeat = 0;
      }
    }
  }

  private scheduleStep(beat: number, time: number): void {
    const secPerBeat = this.beatDuration(beat);
    const eps = 0.001;

    for (const n of INTRO_BELLS) {
      if (Math.abs(n.beat - beat) < eps) {
        this.playCelesta(n.midi, time, n.dur * secPerBeat, n.vel ?? 0.8);
      }
    }

    for (const ch of CHORDS) {
      if (Math.abs(ch.beat - beat) < eps) {
        const v = ch.vel ?? 0.82;
        if (beat < 16) {
          this.playWarmPianoChord(ch.midis, time, ch.dur * secPerBeat * 0.95, v * 0.65);
        } else {
          for (let b = 0; b < ch.dur; b += 1) {
            const hitTime = time + b * secPerBeat;
            const accent = b % 2 === 0 ? 0.72 : 0.56;
            this.playWarmPianoChord(ch.midis, hitTime, secPerBeat * 0.58, v * accent);
            const bassNote = b === 2 ? ch.bassMidi + 7 : ch.bassMidi;
            this.playBass(bassNote, hitTime, secPerBeat * 0.82, v * 0.85);
          }
        }
      }
    }

    // Warm acoustic Grand Piano + gentle bell doubling (NO flute/whistle!)
    for (const m of MELODY) {
      if (Math.abs(m.beat - beat) < eps) {
        const durSec = m.dur * secPerBeat;
        this.playGrandPianoNote(m.midi, time, durSec, m.vel ?? 0.9);
        if (beat >= 80) {
          this.playCelesta(m.midi + 12, time, durSec * 0.9, 0.26);
        }
      }
    }

    if (beat >= 16) {
      const sub = beat % 1;
      if (Math.abs(sub) < eps) {
        this.playSleighBellPulse(time, beat % 2 === 0 ? 0.22 : 0.16);
        if (Math.floor(beat) % 2 === 0) {
          this.playSoftKick(time, 0.34);
        } else {
          this.playBrushSnare(time, 0.22);
        }
      } else if (Math.abs(sub - 0.75) < eps) {
        this.playSleighBellPulse(time + 0.02, 0.11);
      }
    }
  }

  private playCelesta(midi: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(0.15 * vel, time + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0008, time + Math.max(0.28, dur * 1.45));

    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(0.055 * vel, time + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0005, time + 0.24);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.musicBus);
    g2.connect(this.musicBus);

    const stopAt = time + Math.max(0.32, dur * 1.5);
    osc1.start(time);
    osc2.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private playGrandPianoNote(midi: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    // Rich piano hammer + harmonic body (percussive decay, zero whistling LFO)
    const oscFund = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    oscFund.type = 'triangle';
    oscHarm.type = 'sine';
    oscFund.frequency.setValueAtTime(freq, time);
    oscHarm.frequency.setValueAtTime(freq * 2, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, time);
    filter.frequency.exponentialRampToValueAtTime(980, time + Math.max(0.2, dur * 0.9));

    const gMain = ctx.createGain();
    gMain.gain.setValueAtTime(0.0001, time);
    gMain.gain.linearRampToValueAtTime(0.24 * vel, time + 0.008);
    gMain.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.45, dur * 1.35));

    const gHarm = ctx.createGain();
    gHarm.gain.setValueAtTime(0.0001, time);
    gHarm.gain.linearRampToValueAtTime(0.07 * vel, time + 0.005);
    gHarm.gain.exponentialRampToValueAtTime(0.0008, time + 0.22);

    oscFund.connect(filter);
    oscHarm.connect(gHarm);
    gHarm.connect(filter);
    filter.connect(gMain);
    gMain.connect(this.musicBus);

    const stopAt = time + Math.max(0.5, dur * 1.4);
    oscFund.start(time);
    oscHarm.start(time);
    oscFund.stop(stopAt);
    oscHarm.stop(stopAt);
  }

  private playWarmPianoChord(midis: number[], time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(880, time + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.11 * vel, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur + 0.1);

    filter.connect(gain);
    gain.connect(this.musicBus);

    for (const m of midis) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(m), time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.12);
    }
  }

  private playBass(midi: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.24 * vel, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  private playSleighBellPulse(time: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const bellFreqs = [3420, 4680, 6190];
    for (const f of bellFreqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 90, time);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.028 * vel, time + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0002, time + 0.11);
      osc.connect(g);
      g.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + 0.12);
    }
  }

  private playSoftKick(time: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.09);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28 * vel, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  private playBrushSnare(time: number, vel: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3200;
    filter.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14 * vel, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    src.start(time);
  }

  public playNeedleDrop(): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.12);
    g.gain.linearRampToValueAtTime(0.14, now + 0.125);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now + 0.12);
    osc.stop(now + 0.22);
  }

  public playSleighBellChime(): void {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [G5, B5, D5 + 12, G5 + 12];
    notes.forEach((midi, idx) => {
      const t = now + idx * 0.065;
      this.playCelesta(midi, t, 0.35, 0.45);
      this.playSleighBellPulse(t, 0.35);
    });
  }

  public playGiftOpenChime(): void {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [C5, E5, G5, B5, D5 + 12];
    notes.forEach((midi, idx) => {
      const t = now + idx * 0.055;
      this.playCelesta(midi, t, 0.42, 0.44);
    });
    this.playSleighBellPulse(now + 0.04, 0.28);
    this.playSleighBellPulse(now + 0.2, 0.24);
  }

  public getMetrics(): AudioMetrics {
    if (!this.isPlayingState) {
      return { energy: 0, bass: 0, bars: [0.08, 0.08, 0.08, 0.08, 0.08] };
    }

    // In YouTube vocal mode, compute rhythmic beat-synced metrics from track timestamp
    if (this.mode === 'vocal') {
      let t = performance.now() * 0.001;
      try {
        if (this.ytReady && this.ytPlayer) {
          t = this.ytPlayer.getCurrentTime();
        }
      } catch {
        // fallback to wall clock
      }
      const inChorus = t >= 52;
      const tempoHz = inChorus ? 2.5 : 1.3;
      const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * tempoHz), 1.8);
      const baseEnergy = inChorus ? 0.48 + beatPulse * 0.42 : 0.24 + beatPulse * 0.28;
      const bass = inChorus ? 0.38 + beatPulse * 0.55 : 0.18 + beatPulse * 0.25;
      const bars = [0, 1, 2, 3, 4].map((idx) => {
        const wave = 0.5 + 0.5 * Math.sin(t * (5.8 + idx * 1.9) + idx * 1.2);
        return Math.min(1, Math.max(0.18, baseEnergy * (0.65 + wave * 0.55)));
      });
      return { energy: baseEnergy, bass, bars };
    }

    if (!this.analyser) {
      return { energy: 0, bass: 0, bars: [0.12, 0.12, 0.12, 0.12, 0.12] };
    }

    this.analyser.getByteFrequencyData(this.freqBuffer);
    const len = this.freqBuffer.length;
    let sum = 0;
    let bassSum = 0;
    const bassBins = Math.min(8, len);
    for (let i = 0; i < len; i++) {
      sum += this.freqBuffer[i];
      if (i < bassBins) bassSum += this.freqBuffer[i];
    }
    const energy = Math.min(1, sum / (len * 145));
    const bass = Math.min(1, bassSum / (bassBins * 195));

    const barRanges = [
      [1, 4],
      [4, 9],
      [9, 18],
      [18, 32],
      [32, 56],
    ];
    const bars = barRanges.map(([a, b]) => {
      let s = 0;
      let count = 0;
      for (let i = a; i < Math.min(b, len); i++) {
        s += this.freqBuffer[i];
        count++;
      }
      const norm = count > 0 ? s / (count * 185) : 0;
      return Math.min(1, Math.max(0.12, norm));
    });

    return { energy, bass, bars };
  }
}
