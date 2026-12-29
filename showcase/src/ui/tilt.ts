import { isStill } from '../a11y/prefs';
import { finePointer } from './dom';

/** Cards lean towards the pointer and catch its light. Marked with data-tilt. */
export const initTilt = (): void => {
  if (!finePointer.matches) return;
  let held: HTMLElement | null = null;
  const release = (): void => {
    held?.style.removeProperty('--rx');
    held?.style.removeProperty('--ry');
    held?.classList.remove('is-held');
    held = null;
  };
  addEventListener('pointermove', (e) => {
    const card = e.target instanceof Element && e.buttons === 0 && !isStill() ? e.target.closest<HTMLElement>('[data-tilt]') : null;
    if (card !== held) release();
    if (!card) return;
    held = card;
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    // Wide cards need less of a lean to read as the same movement.
    const reach = Math.min(9, 2600 / box.width);
    card.classList.add('is-held');
    card.style.setProperty('--ry', `${((x - 0.5) * reach).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${((0.5 - y) * reach).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
  addEventListener('scroll', release, { passive: true });
};
