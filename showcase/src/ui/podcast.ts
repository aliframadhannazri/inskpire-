import { Interpreter, LiveCue, Tracks, Transcript } from '../a11y/captions';
import { notice } from '../a11y/cues';
import { giveWay, sounding } from '../a11y/sound';
import { watch } from '../state/store';
import { $, $$ } from './dom';
import { t } from './i18n';

const BANDS = 24;
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Plays the two episodes and listens in, so the 3D wave can follow the voices. */
export class Podcast {
  private readonly audio = $<HTMLAudioElement>('#pod');
  private readonly button = $<HTMLButtonElement>('#play');
  private readonly seek = $<HTMLInputElement>('#seek');
  private readonly time = $<HTMLOutputElement>('#clock');
  private readonly choices = $$<HTMLButtonElement>('.ep');
  private readonly bands = new Float32Array(BANDS);
  private analyser: AnalyserNode | null = null;
  private context: AudioContext | null = null;
  private raw = new Uint8Array(0);
  private seeking = false;
  private episode = 1;
  private readonly tracks = new Tracks(this.audio);
  private readonly cue = new LiveCue($('.pod-cue'), this.audio, true);
  private readonly bim = new Interpreter($('#pod-bim'), this.audio);
  private readonly transcript = new Transcript($<HTMLDetailsElement>('#pod-script'), (time) => {
    this.audio.currentTime = time;
    this.play();
  });

  constructor() {
    this.button.addEventListener('click', () => (this.audio.paused ? this.play() : this.audio.pause()));
    this.choices.forEach((b) =>
      b.addEventListener('click', () => {
        const n = Number(b.dataset.ep);
        if (n === this.episode && !this.audio.paused) return this.audio.pause();
        this.choose(n);
        this.play();
      }),
    );
    for (const e of ['play', 'pause', 'ended']) this.audio.addEventListener(e, () => this.label());
    this.audio.addEventListener('timeupdate', () => this.tell());
    this.audio.addEventListener('loadedmetadata', () => this.tell());
    this.seek.addEventListener('input', () => {
      this.seeking = true;
      if (this.audio.duration) this.time.value = clock((Number(this.seek.value) / 1000) * this.audio.duration);
    });
    this.seek.addEventListener('change', () => {
      this.seeking = false;
      if (this.audio.duration) this.audio.currentTime = (Number(this.seek.value) / 1000) * this.audio.duration;
    });
    watch('lang', () => this.label());
    giveWay('podcast', () => this.audio.pause());
    this.audio.addEventListener('play', () => sounding('podcast', { ms: `Suara: Perbualan siniar, Episod ${this.episode}`, en: `Voices: Podcast conversation, Episode ${this.episode}` }));
    this.choose(1);
  }

  pause(): void {
    this.audio.pause();
  }

  private choose(n: number): void {
    if (this.audio.src && n === this.episode) return;
    this.episode = n;
    this.audio.src = `audio/episode-${n}.m4a`;
    this.choices.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ep) === n)));
    this.seek.value = '0';
    this.seek.style.setProperty('--at', '0%');
    this.time.value = '0:00';
    this.tracks.show(`episode-${n}`);
    void this.cue.show(`episode-${n}`);
    this.transcript.show(`episode-${n}`);
    this.bim.show(`episode-${n}`);
  }

  private play(): void {
    this.listen();
    void this.context?.resume();
    this.audio.play().catch((error: DOMException) => {
      this.label();
      // Choosing another episode interrupts the first, which is not a fault.
      if (error.name !== 'AbortError') notice({ ms: 'Episod ini tidak dapat dimainkan. Semak sambungan internet anda.', en: 'This episode could not be played. Check your connection.' });
    });
  }

  /** The browser only allows this after a tap, so it is set up on the first play. */
  private listen(): void {
    if (this.context) return;
    try {
      this.context = new AudioContext();
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.7;
      this.raw = new Uint8Array(this.analyser.frequencyBinCount);
      this.context.createMediaElementSource(this.audio).connect(this.analyser).connect(this.context.destination);
    } catch {
      // The episode still plays, only without the wave following it.
      this.analyser = null;
    }
  }

  private label(): void {
    const on = !this.audio.paused;
    this.button.classList.toggle('is-on', on);
    this.button.setAttribute('aria-label', on ? t({ ms: 'Jeda', en: 'Pause' }) : t({ ms: 'Main siniar', en: 'Play the podcast' }));
  }

  private tell(): void {
    if (this.seeking || !this.audio.duration) return;
    const at = this.audio.currentTime / this.audio.duration;
    this.seek.value = String(Math.round(at * 1000));
    this.seek.style.setProperty('--at', `${at * 100}%`);
    this.time.value = clock(this.audio.currentTime);
  }

  /** Loudness per band from low to high, 0 to 1, or null when nothing is playing. */
  levels(): Float32Array | null {
    if (!this.analyser || this.audio.paused) return null;
    this.analyser.getByteFrequencyData(this.raw);
    let from = 1;
    for (let i = 0; i < BANDS; i++) {
      const to = Math.max(from + 1, Math.round(((i + 1) / BANDS) ** 1.7 * 130));
      let sum = 0;
      for (let k = from; k < to; k++) sum += this.raw[k];
      this.bands[i] = (sum / (to - from) / 255) ** 1.6;
      from = to;
    }
    return this.bands;
  }
}
