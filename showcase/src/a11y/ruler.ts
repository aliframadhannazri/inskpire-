import { layer } from './layer';
import { watchPrefs } from './prefs';

/**
 * Reading ruler: everything but a few lines is dimmed. It follows the pointer,
 * the last place touched, or whatever the keyboard has reached.
 */
export const initRuler = (): void => {
  const el = document.createElement('div');
  el.className = 'ruler';
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  layer.append(el);
  const to = (y: number): void => {
    if (!el.hidden) el.style.setProperty('--y', `${Math.round(y)}px`);
  };
  const middle = (target: EventTarget | null): void => {
    const box = target instanceof Element ? target.getBoundingClientRect() : null;
    if (box && box.height < innerHeight * 0.6) to(box.top + box.height / 2);
  };
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && to(e.clientY), { passive: true });
  addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && to(e.clientY), { passive: true });
  addEventListener('focusin', (e) => (e.target as Element).matches(':focus-visible') && middle(e.target));
  // The listen bar says which paragraph it has reached.
  addEventListener('inkspire:reading', (e) => middle((e as CustomEvent<Element>).detail));
  watchPrefs(({ ruler }) => {
    if (el.hidden !== ruler) return;
    el.hidden = !ruler;
    to(innerHeight * 0.42);
  });
};
