import { STORIES } from '../data/stories';
import { isStill } from '../a11y/prefs';
import { $, $$ } from './dom';
import { bi } from './i18n';
import type { ReelView, ReelViewEvents } from './reels';

/** The reels side by side in a strip that scrolls, for browsers without WebGL. */
export class Strip implements ReelView {
  private readonly reel: HTMLElement;
  private readonly cards: HTMLElement[];
  private readonly tell: ReelViewEvents;
  private at = 0;

  constructor(host: HTMLElement, tell: ReelViewEvents) {
    this.tell = tell;
    host.innerHTML = `<div class="reel">${STORIES.map(
      (s, i) => `<button type="button" class="short" data-play="${i}">
        <span class="short-pic"><img src="shorts/${s.id}.jpg" alt="" loading="lazy" draggable="false" width="540" height="960"></span>
        <span class="short-t">${bi(s.title)}</span>
      </button>`,
    ).join('')}</div>`;
    this.reel = $('.reel', host);
    this.cards = $$('.short', host);
    this.reel.addEventListener('click', (e) => {
      const i = (e.target as Element).closest<HTMLElement>('[data-play]')?.dataset.play;
      if (i) tell.open(Number(i));
    });
    this.reel.addEventListener('keydown', (e) => {
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!by) return;
      e.preventDefault();
      const i = this.cards.indexOf(document.activeElement as HTMLElement);
      const next = this.cards[Math.max(0, Math.min(STORIES.length - 1, (i === -1 ? this.at : i) + by))];
      next.focus({ preventScroll: true });
      this.show(this.cards.indexOf(next));
    });
    let settled = 0;
    this.reel.addEventListener('scroll', () => {
      clearTimeout(settled);
      settled = window.setTimeout(() => this.rest(), 180);
    }, { passive: true });
  }

  /** The card nearest the middle counts as the one in front. */
  private rest(): void {
    const centre = this.reel.scrollLeft + this.reel.clientWidth / 2;
    const gaps = this.cards.map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - centre));
    const i = gaps.indexOf(Math.min(...gaps));
    if (i === this.at) return;
    this.at = i;
    this.tell.leave();
    this.tell.front(i);
    this.tell.settle(i);
  }

  show(i: number): void {
    const card = this.cards[i];
    this.reel.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - this.reel.clientWidth / 2, behavior: isStill() ? 'instant' : 'smooth' });
  }

  step(by: number): void {
    this.show((this.at + by + STORIES.length) % STORIES.length);
  }

  play(video: HTMLVideoElement, i: number): void {
    $('.short-pic', this.cards[i]).append(video);
    this.cards[i].classList.add('is-live');
  }

  stop(): void {
    this.cards.forEach((c) => c.classList.remove('is-live'));
  }
}
