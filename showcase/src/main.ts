import type { Vitrine } from './three/shop/Vitrine';
import type { Stage } from './three/Stage';
import { initBar } from './ui/bar';
import { Checkout } from './ui/checkout';
import { Cursor } from './ui/cursor';
import { $, $$ } from './ui/dom';
import { initHero } from './ui/hero';
import { initHouses } from './ui/houses';
import { initIssue } from './ui/issue';
import { initLanguage, relabel } from './ui/i18n';
import { frameMagnets, magnetise } from './ui/magnetic';
import { initMerch } from './ui/merch';
import { Player } from './ui/player';
import { Podcast } from './ui/podcast';
import { Scroll } from './ui/scroll';
import { initReels } from './ui/reels';
import { initTilt } from './ui/tilt';

initLanguage();
const scroll = new Scroll();
const player = new Player();
const podcast = new Podcast();
const checkout = new Checkout();
const hero = initHero();
initMerch(checkout);
initIssue(checkout);
const syncHouses = initHouses(scroll);
const reels = initReels(player, podcast, scroll);
initTilt();
const syncBar = initBar(scroll);
const cursor = new Cursor();
magnetise();
relabel();

let stage: Stage | null = null;
let vitrine: Vitrine | null = null;

// One loop drives everything, so scroll, camera and text always agree.
let last = performance.now();
let seen = -1;
const loop = (now: number): void => {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const y = scroll.raf(now);
  if (y !== seen) {
    seen = y;
    syncHouses();
    syncBar(y);
  }
  hero.frame(y, stage?.openness ?? 0);
  cursor.frame(dt);
  frameMagnets(dt);
  stage?.frame(now, y);
  if (paused) return;
  vitrine?.frame(dt);
  reels.frame(dt);
};
requestAnimationFrame(loop);

let paused = false;
const dialogs = $$<HTMLDialogElement>('dialog');
new MutationObserver(() => {
  const open = dialogs.some((d) => d.open);
  paused = open;
  scroll.lock(open);
  if (stage) stage.paused = open;
  if (open) reels.hush();
  if ($<HTMLDialogElement>('#player').open) podcast.pause();
}).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });

/** Three.js is most of the weight, so it arrives after the page can be read. */
const startStage = async (): Promise<void> => {
  const root = document.documentElement;
  try {
    const { Stage } = await import('./three/Stage');
    const next = new Stage({
      canvas: $<HTMLCanvasElement>('#world'),
      heroText: $('.hero-tag'),
      feature: $('#feature'),
      bookPad: $('.book-pad'),
      houses: $$('.house'),
    });
    await next.load();
    hero.attach(next);
    stage = next;
    root.classList.add('gl-ready');
    void document.fonts.ready.then(() => next.measure());
    const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 600));
    idle(() => next.preload());
    if (import.meta.env.DEV) Object.assign(window, { stage: next });
  } catch (error) {
    // No WebGL, or a lost download: the page falls back to stills.
    console.warn('3D view is unavailable, showing stills instead.', error);
    root.classList.add('no-gl');
  }
};
void startStage();

/** The shop's own 3D arrives when the reader is a screen or two away from it. */
const startVitrine = (): void => {
  const near = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    near.disconnect();
    import('./three/shop/Vitrine')
      .then(({ Vitrine }) => {
        vitrine = new Vitrine($$('.turn'));
        vitrine.sound = () => podcast.levels();
        if (import.meta.env.DEV) Object.assign(window, { vitrine });
      })
      .catch((error) => console.warn('The collection stays as still pictures.', error));
  }, { rootMargin: '150% 0px' });
  near.observe($('#collection'));
  near.observe($('#merch'));
  near.observe($('#podcast'));
  near.observe($('#about'));
};
startVitrine();
