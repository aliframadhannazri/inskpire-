import type { Scroll } from './scroll';
import { $, $$ } from './dom';

export const initBar = (scroll: Scroll): ((y: number) => void) => {
  const bar = $('.bar');
  const button = $<HTMLButtonElement>('.bar-menu');
  const links = $$<HTMLAnchorElement>('.bar-links a');
  const root = document.documentElement;

  const toggle = (open: boolean): void => {
    root.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    scroll.lock(open);
  };
  button.addEventListener('click', () => toggle(!root.classList.contains('menu-open')));
  // Capture, so the page is unlocked before the scroll handler moves it.
  links.forEach((a) => a.addEventListener('click', () => toggle(false), { capture: true }));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      toggle(false);
      button.focus();
    }
  });
  matchMedia('(min-width: 1241px)').addEventListener('change', () => toggle(false));

  // Colour follows whatever sheet is under the bar.
  const sheets = $$('[data-tone]').filter((el) => el !== bar);
  const targets = links.filter((a) => !a.classList.contains('btn')).map((a) => [a, $(a.getAttribute('href') ?? '')] as const);
  let last = 0;
  let checked = -1000;
  return (y) => {
    if (Math.abs(y - checked) < 8) return;
    checked = y;
    const line = 36;
    const under = sheets.find((s) => {
      const box = s.getBoundingClientRect();
      return box.top <= line && box.bottom > line;
    });
    bar.dataset.tone = under?.dataset.tone ?? 'dark';
    if (!root.classList.contains('menu-open')) bar.classList.toggle('away', under !== undefined && y > last + 2);
    last = y;
    const middle = innerHeight / 2;
    let current: HTMLAnchorElement | null = null;
    let nearest = -Infinity;
    // The menu isn't in page order, so the last section passed has to be looked for.
    for (const [a, target] of targets) {
      const { top } = target.getBoundingClientRect();
      if (top <= middle && top > nearest) [nearest, current] = [top, a];
    }
    links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
};
