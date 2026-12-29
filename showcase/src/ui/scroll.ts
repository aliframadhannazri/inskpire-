import Lenis from 'lenis';
import { isStill, watchFlat } from '../a11y/prefs';

/**
 * Inertial scrolling for wheels and trackpads. Touch keeps the phone's own
 * momentum, and reduced motion keeps the browser's default.
 */
export class Scroll {
  private lenis: Lenis | null = null;

  constructor() {
    watchFlat(() => {
      this.lenis?.destroy();
      this.lenis = isStill() ? null : new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, prevent: (node) => node.closest('dialog, #oku, .script-body') !== null });
    });
    document.addEventListener('click', (e) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.querySelector<HTMLElement>(link.getAttribute('href') ?? '');
      if (!link || !target) return;
      e.preventDefault();
      this.to(target);
      // The keyboard goes where the page went.
      if (target.matches('main')) target.focus({ preventScroll: true });
      history.replaceState(null, '', link.hash);
    });
  }

  to(target: HTMLElement | number): void {
    if (this.lenis) {
      // A phone's own scrolling can nudge a long glide off its mark, so the end is checked.
      const land = (): void => {
        if (typeof target !== 'number' && Math.abs(target.getBoundingClientRect().top) > 2) this.lenis?.scrollTo(target, { immediate: true });
      };
      this.lenis.scrollTo(target, { duration: 1.5, onComplete: land });
    } else if (typeof target === 'number') scrollTo(0, target);
    else target.scrollIntoView();
  }

  lock(on: boolean): void {
    if (this.lenis) on ? this.lenis.stop() : this.lenis.start();
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }

  raf(now: number): number {
    this.lenis?.raf(now);
    return this.lenis?.animatedScroll ?? scrollY;
  }
}
