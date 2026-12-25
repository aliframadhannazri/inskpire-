import type { Stage } from './three/Stage';
import { initBar } from './ui/bar';
import { Checkout } from './ui/checkout';
import { Cursor } from './ui/cursor';
import { $, $$ } from './ui/dom';
import { initHero } from './ui/hero';
import { initHouses } from './ui/houses';
import { initLanguage, relabel } from './ui/i18n';
import { frameMagnets, magnetise } from './ui/magnetic';
import { initMerch } from './ui/merch';
import { Player } from './ui/player';
import { Scroll } from './ui/scroll';
import { initStories } from './ui/stories';

initLanguage();
const scroll = new Scroll();
const player = new Player();
const checkout = new Checkout(scroll);
const hero = initHero();
const syncHouses = initHouses(scroll, player);
const merch = initMerch(checkout);
initStories(player, scroll);
const syncBar = initBar(scroll);
const cursor = new Cursor();
magnetise();
relabel();

let stage: Stage | null = null;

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
};
requestAnimationFrame(loop);

const dialogs = $$<HTMLDialogElement>('dialog');
new MutationObserver(() => {
  const open = dialogs.some((d) => d.open);
  scroll.lock(open);
  if (stage) stage.paused = open;
}).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });

/** Three.js is most of the weight, so it arrives after the page can be read. */
const startStage = async (): Promise<void> => {
  const root = document.documentElement;
  try {
    const { Stage } = await import('./three/Stage');
    const next = new Stage({
      canvas: $<HTMLCanvasElement>('#world'),
      hero: $('#top'),
      threshold: $('#threshold'),
      chambers: [$('#malay'), $('#chinese'), $('#indian')],
      merch: $('#merch'),
      bookPad: $('.book-pad'),
      tablePad: $('.table-pad'),
      onHotspots: merch.place,
    });
    await next.load();
    hero.attach(next);
    merch.attach(next);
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
