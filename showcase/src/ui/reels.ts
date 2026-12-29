import { LiveCue, Transcript } from '../a11y/captions';
import { isFlat, isStill, watchFlat } from '../a11y/prefs';
import { giveWay, reelSound, sounding } from '../a11y/sound';
import { HOUSES } from '../data/content';
import { STORIES } from '../data/stories';
import { watch } from '../state/store';
import { $, $$ } from './dom';
import { bi, t } from './i18n';
import type { Player } from './player';
import type { Scroll } from './scroll';

/** What a stage for the reels tells the page. */
export interface ReelViewEvents {
  /** Another reel now faces the reader. */
  front: (i: number) => void;
  /** The stage has come to rest on a reel. */
  settle: (i: number) => void;
  /** The stage is moving again. */
  leave: () => void;
  /** The reader chose the reel in front. */
  open: (i: number) => void;
}

/** A way of showing the reels: the 3D stage, or a plain strip where there is no WebGL. */
export interface ReelView {
  show: (i: number) => void;
  step: (by: number) => void;
  play: (video: HTMLVideoElement, i: number) => void;
  stop: () => void;
  frame?: (dt: number) => void;
}

/**
 * Lensa. The stage itself is loaded when the reader is close; this keeps what
 * is true of either stage: one film that plays in place, the sound switch, the
 * caption, and the "Watch" buttons elsewhere on the page.
 */
export const initReels = (player: Player, scroll: Scroll): { hush: () => void; frame: (dt: number) => void } => {
  const section = $('#shorts');
  const host = $('#lens');
  const flatHost = $('#strip');
  const switcher = $<HTMLButtonElement>('#sound');
  const slider = $<HTMLInputElement>('#lens-at');
  slider.max = String(STORIES.length);
  const house = $('.lens-house');
  const title = $('.lens-now h3');
  // Every title shares one cell, so the plate is always tall enough and never jumps.
  title.innerHTML = STORIES.map((s) => `<span class="lens-title">${bi(s.title)}</span>`).join('');
  const titles = $$('.lens-title', title);

  const video = document.createElement('video');
  video.playsInline = video.muted = true;
  video.preload = 'none';
  const cue = new LiveCue($('.lens-cue'), video, false);
  const transcript = new Transcript($<HTMLDetailsElement>('#reel-script'));
  let view: ReelView | null = null;
  let now = 0;
  let loud = false;
  let visible = false;
  /** A reel asked for by a "Watch" button, which plays even where nothing plays by itself. */
  let wanted = false;
  let waiting = 0;

  const hush = (): void => {
    clearTimeout(waiting);
    view?.stop();
    video.pause();
  };
  const preview = (i: number): void => {
    hush();
    if (!visible || (isStill() && !wanted)) return;
    // A short wait, so sweeping past doesn't download every reel.
    waiting = window.setTimeout(() => {
      wanted = false;
      const src = `shorts/${STORIES[i].id}.mp4`;
      if (video.getAttribute('src') !== src) {
        video.src = src;
        void cue.show(STORIES[i].id);
      }
      video.muted = !loud;
      const shown = (): void => {
        view?.play(video, i);
        if (!video.muted) sounding('reel', reelSound(STORIES[i].id));
      };
      video.play().then(shown, (error: DOMException) => {
        if (error.name !== 'NotAllowedError') return;
        // Some phones refuse sound here, but never a silent reel.
        video.muted = true;
        video.play().then(shown, () => undefined);
      });
    }, 220);
  };
  video.addEventListener('ended', () => {
    // On the still page nothing starts by itself.
    if (isStill()) hush();
    else view?.step(1);
  });
  giveWay('reel', hush);

  const events: ReelViewEvents = {
    front: (i) => {
      now = i;
      transcript.show(STORIES[i].id);
      house.innerHTML = bi(HOUSES[STORIES[i].house]);
      titles.forEach((el, k) => el.classList.toggle('is-now', k === i));
      slider.value = String(i + 1);
      slider.style.setProperty('--at', `${(i / (STORIES.length - 1)) * 100}%`);
    },
    settle: preview,
    leave: hush,
    open: (i) => player.open(STORIES[i].id),
  };
  events.front(0);

  const say = (): void => {
    switcher.setAttribute('aria-pressed', String(loud));
    const text = loud ? { ms: 'Bunyi hidup', en: 'Sound is on' } : { ms: 'Bunyi mati', en: 'Sound is off' };
    $('span', switcher).innerHTML = bi(text);
    switcher.setAttribute('aria-label', `Lensa: ${t(text)}`);
    slider.setAttribute('aria-valuetext', t(STORIES[now].title));
  };
  watch('lang', say);
  switcher.addEventListener('click', () => {
    loud = !loud;
    video.muted = !loud;
    say();
    if (video.paused) {
      wanted = true;
      preview(now);
    } else if (loud) sounding('reel', reelSound(STORIES[now].id));
  });
  slider.addEventListener('input', () => {
    view?.show(Number(slider.value) - 1);
    slider.setAttribute('aria-valuetext', t(STORIES[Number(slider.value) - 1].title));
  });
  $$('[data-lens]', section).forEach((b) => b.addEventListener('click', () => view?.step(Number(b.dataset.lens))));
  $('.lens-open', section).addEventListener('click', () => events.open(now));

  // ---- "Watch" buttons elsewhere bring their reel to the front and start it
  document.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-watch]')?.dataset.watch;
    const i = STORIES.findIndex((s) => s.id === id);
    if (i === -1) return;
    loud = wanted = true;
    say();
    events.front(i);
    hush();
    void ready().then(() => {
      view?.show(i);
      if (isStill() || !view?.frame) preview(i);
    });
    (flatHost.hidden ? host : flatHost).focus({ preventScroll: true });
    scroll.to(section);
  });

  // ---- the stage, and the strip that stands in for it
  let lens: Promise<ReelView> | null = null;
  let strip: Promise<ReelView> | null = null;
  /** WebGL failed here, so the strip is all there is. */
  let noLens = false;
  const makeStrip = async (): Promise<ReelView> => {
    const { Strip } = await import('./strip');
    return new Strip(flatHost, events);
  };
  const makeLens = async (): Promise<ReelView> => {
    const { Lens } = await import('../three/lens/Lens');
    const made = new Lens(host, now, events);
    await made.load();
    if (import.meta.env.DEV) Object.assign(window, { lens: made });
    return made;
  };
  const ready = async (): Promise<void> => {
    let next: ReelView | null = null;
    if (!isFlat() && !noLens) {
      try {
        next = await (lens ??= makeLens());
      } catch (error) {
        console.warn('Lensa is shown as a strip instead.', error);
        noLens = true;
      }
    }
    // The setting may have changed while the stage was loading.
    const flat = isFlat() || !next;
    host.hidden = flat;
    flatHost.hidden = !flat;
    section.classList.toggle('is-3d', !flat);
    section.classList.toggle('is-flat', flat);
    if (flat) next = await (strip ??= makeStrip());
    if (view === next) return;
    hush();
    view = next;
    view?.show(now);
  };
  let begun = false;
  watchFlat(() => {
    if (begun) void ready();
  });
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    begun = true;
    void ready();
  }, { rootMargin: '150% 0px' });
  near.observe(section);

  const inView = new IntersectionObserver((entries) => {
    const shown = entries.find((e) => !(e.target as HTMLElement).hidden);
    if (!shown || shown.isIntersecting === visible) return;
    visible = shown.isIntersecting;
    if (visible) preview(now);
    else hush();
  }, { threshold: 0.55 });
  inView.observe(host);
  inView.observe(flatHost);

  return { hush, frame: (dt) => view?.frame?.(dt) };
};
