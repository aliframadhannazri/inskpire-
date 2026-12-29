import { Spring } from '../three/math';
import { isStill } from '../a11y/prefs';
import { $$, finePointer } from './dom';

interface Magnet {
  el: HTMLElement;
  x: Spring;
  y: Spring;
  live: boolean;
}

const magnets: Magnet[] = [];
const PULL = 0.24;
const LIMIT = 9;

const limit = (v: number): number => Math.max(-LIMIT, Math.min(LIMIT, v));

export const magnetise = (root: ParentNode = document): void => {
  if (!finePointer.matches) return;
  for (const el of $$('[data-magnetic]', root)) {
    const magnet: Magnet = { el, x: new Spring(0, 170, 13), y: new Spring(0, 170, 13), live: false };
    magnets.push(magnet);
    el.addEventListener('pointermove', (e) => {
      if (isStill()) return;
      const box = el.getBoundingClientRect();
      magnet.x.target = limit((e.clientX - box.left - magnet.x.value - box.width / 2) * PULL);
      magnet.y.target = limit((e.clientY - box.top - magnet.y.value - box.height / 2) * PULL);
      magnet.live = true;
    });
    el.addEventListener('pointerleave', () => (magnet.x.target = magnet.y.target = 0));
  }
};

export const frameMagnets = (dt: number): void => {
  for (const m of magnets) {
    if (!m.live) continue;
    const x = m.x.step(dt);
    const y = m.y.step(dt);
    m.live = !(m.x.settled && m.y.settled && m.x.target === 0);
    m.el.style.transform = m.live ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` : '';
  }
};
