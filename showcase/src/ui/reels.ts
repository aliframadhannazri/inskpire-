import { HOUSES } from '../data/content';
import { STORIES } from '../data/stories';
import { watch } from '../state/store';
import { $, $$, finePointer, reducedMotion } from './dom';
import { bi, t } from './i18n';
import type { Player } from './player';
import type { Podcast } from './podcast';
import type { Scroll } from './scroll';

/**
 * The reels, standing in an arc. The one under the pointer (or nearest the
 * middle, on a phone) plays in place; one switch turns the sound on for all.
 */
export const initReels = (player: Player, podcast: Podcast, scroll: Scroll): { hush: () => void } => {
  const reel = $('.reel');
  reel.innerHTML = STORIES.map(
    (s) => `<button type="button" class="short" data-play="${s.id}">
      <span class="short-pic"><img src="shorts/${s.id}.jpg" alt="" loading="lazy" draggable="false" width="540" height="960"></span>
      <span class="short-t">${bi(s.title)}</span><small>${bi(HOUSES[s.house])}</small>
    </button>`,
  ).join('');
  const cards = $$('.short', reel);
  const switcher = $<HTMLButtonElement>('#sound');

  // ---- preview in place
  const video = document.createElement('video');
  video.playsInline = video.loop = video.muted = true;
  video.preload = 'none';
  let live: HTMLElement | null = null;
  let loud = false;
  let visible = false;
  let waiting = 0;

  const hush = (): void => {
    clearTimeout(waiting);
    live?.classList.remove('is-live');
    live = null;
    video.pause();
  };
  const preview = (card: HTMLElement): void => {
    if (card === live) return;
    hush();
    live = card;
    // A short wait, so sweeping past doesn't download every reel.
    waiting = window.setTimeout(() => {
      $('.short-pic', card).append(video);
      video.src = `shorts/${card.dataset.play}.mp4`;
      video.muted = !loud;
      if (loud) podcast.pause();
      const shown = (): void => void (card === live && card.classList.add('is-live'));
      video.play().then(shown, () => {
        // Some phones refuse sound here, but never a silent reel.
        video.muted = true;
        video.play().then(shown, () => undefined);
      });
    }, 260);
  };
  const say = (): void => {
    switcher.setAttribute('aria-pressed', String(loud));
    $('span', switcher).innerHTML = bi(loud ? { ms: 'Bunyi hidup', en: 'Sound is on' } : { ms: 'Bunyi mati', en: 'Sound is off' });
    switcher.setAttribute('aria-label', t({ ms: 'Bunyi pratonton klip', en: 'Reel preview sound' }));
  };
  switcher.addEventListener('click', () => {
    loud = !loud;
    video.muted = !loud;
    if (loud) podcast.pause();
    say();
    if (!live) preview(middle());
  });
  watch('lang', say);

  // ---- the arc
  const middle = (): HTMLElement => {
    const centre = reel.clientWidth / 2;
    let best = cards[0];
    let least = Infinity;
    for (const c of cards) {
      const away = Math.abs(c.offsetLeft - reel.scrollLeft + c.offsetWidth / 2 - centre);
      if (away < least) [least, best] = [away, c];
    }
    return best;
  };
  let queued = false;
  const arrange = (): void => {
    queued = false;
    const centre = reel.scrollLeft + reel.clientWidth / 2;
    const places = cards.map((c) => (c.offsetLeft + c.offsetWidth / 2 - centre) / Math.max(reel.clientWidth, 700));
    cards.forEach((c, i) => {
      const x = Math.max(-0.8, Math.min(0.8, places[i]));
      c.style.setProperty('--turn', `${(-x * 34).toFixed(1)}deg`);
      c.style.setProperty('--back', `${(-Math.abs(x) * 150).toFixed(0)}px`);
    });
  };
  // ---- "Watch" buttons elsewhere on the page bring their reel to the middle and start it
  let wanted: HTMLElement | null = null;
  /** The page scrolled under a resting pointer: that isn't the reader choosing a card. */
  let resting = false;
  addEventListener('pointermove', (e) => {
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) resting = false;
  }, { passive: true });
  const show = (id: string): void => {
    const card = cards.find((c) => c.dataset.play === id);
    if (!card) return;
    resting = true;
    loud = true;
    say();
    hush();
    reel.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - reel.clientWidth / 2 });
    card.focus({ preventScroll: true });
    if (visible) preview(card);
    else wanted = card;
    scroll.to($('#shorts'));
  };
  document.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-watch]')?.dataset.watch;
    if (id) show(id);
  });

  let settled = 0;
  reel.addEventListener('scroll', () => {
    if (!queued && !reducedMotion) {
      queued = true;
      requestAnimationFrame(arrange);
    }
    if (finePointer.matches) return;
    clearTimeout(settled);
    settled = window.setTimeout(() => visible && !wanted && !reducedMotion && preview(middle()), 180);
  }, { passive: true });
  if (!reducedMotion) new ResizeObserver(arrange).observe(reel);

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) hush();
    else if (wanted) {
      preview(wanted);
      wanted = null;
    } else if (!finePointer.matches && !reducedMotion) preview(middle());
  }, { threshold: 0.6 }).observe(reel);
  if (finePointer.matches) {
    reel.addEventListener('pointerover', (e) => {
      const card = (e.target as Element).closest<HTMLElement>('.short');
      if (card && e.buttons === 0 && !resting) preview(card);
    });
    reel.addEventListener('pointerleave', () => !resting && hush());
  }

  // ---- drag with a mouse
  let moved = 0;
  if (finePointer.matches) {
    let from = 0;
    let start = 0;
    let down = false;
    reel.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      moved = 0;
      from = e.clientX;
      start = reel.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      moved = Math.max(moved, Math.abs(e.clientX - from));
      if (moved > 6) {
        reel.classList.add('dragging');
        reel.scrollLeft = start - (e.clientX - from) * 1.25;
      }
    });
    addEventListener('pointerup', () => {
      down = false;
      // Let the click that ends a drag pass before cards respond again.
      setTimeout(() => {
        reel.classList.remove('dragging');
        moved = 0;
      });
    });
  }
  reel.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-play]')?.dataset.play;
    if (!id || moved > 6) return;
    player.open(id);
  });
  return { hush };
};
