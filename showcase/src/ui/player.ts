import { Interpreter, Tracks, Transcript } from '../a11y/captions';
import { giveWay, reelSound, sounding } from '../a11y/sound';
import { HOUSES } from '../data/content';
import { STORIES, storyById } from '../data/stories';
import { $, $$, closable } from './dom';
import { bi } from './i18n';

export class Player {
  private readonly dialog = $<HTMLDialogElement>('#player');
  private readonly video = $<HTMLVideoElement>('video', this.dialog);
  private readonly tracks = new Tracks(this.video);
  private readonly transcript = new Transcript($<HTMLDetailsElement>('#player-script'), (time) => {
    this.video.currentTime = time;
    this.video.play().catch(() => undefined);
  });
  private readonly bim = new Interpreter($('#player-bim'), this.video);
  private id = '';

  constructor() {
    closable(this.dialog);
    giveWay('player', () => this.video.pause());
    const heard = (): void => {
      if (!this.video.paused && !this.video.muted && this.video.volume > 0) sounding('player', reelSound(this.id));
    };
    // 'play' also fires for the next reel, and unmuting starts the sound too.
    this.video.addEventListener('play', heard);
    let silent = this.video.muted;
    this.video.addEventListener('volumechange', () => {
      const now = this.video.muted || this.video.volume === 0;
      if (silent && !now) heard();
      silent = now;
    });
    this.dialog.addEventListener('close', () => {
      this.video.pause();
      this.video.removeAttribute('src');
      this.video.load();
    });
    $$('[data-step]', this.dialog).forEach((b) => b.addEventListener('click', () => this.step(Number(b.dataset.step))));
    this.dialog.addEventListener('keydown', (e) => {
      if ((e.target as Element).closest('.script, .oku-layer')) return;
      if (e.key === 'ArrowDown') this.step(1);
      if (e.key === 'ArrowUp') this.step(-1);
    });
    this.video.addEventListener('ended', () => this.step(1));
    // A flick up or down moves between shorts, as people expect on a phone.
    let from: [number, number] | null = null;
    this.video.addEventListener('touchstart', (e) => (from = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
    this.video.addEventListener('touchend', (e) => {
      if (!from) return;
      const dy = e.changedTouches[0].clientY - from[1];
      const dx = e.changedTouches[0].clientX - from[0];
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5) this.step(dy < 0 ? 1 : -1);
      from = null;
    });
  }

  open(id: string): void {
    this.id = id;
    const story = storyById(id);
    $('.player-house', this.dialog).innerHTML = bi(HOUSES[story.house]);
    $('h2', this.dialog).innerHTML = bi(story.title);
    $('.player-by', this.dialog).innerHTML = bi({ ms: `Kisah oleh ${story.writer}`, en: `Story by ${story.writer}` });
    this.video.poster = `shorts/${id}.jpg`;
    this.video.src = `shorts/${id}.mp4`;
    this.tracks.show(id);
    this.transcript.show(id);
    this.bim.show(id);
    if (!this.dialog.open) this.dialog.showModal();
    // Autoplay may be refused; the poster and controls are still there.
    this.video.play().catch(() => undefined);
  }

  private step(by: number): void {
    const i = STORIES.findIndex((s) => s.id === this.id);
    this.open(STORIES[(i + by + STORIES.length) % STORIES.length].id);
  }
}
