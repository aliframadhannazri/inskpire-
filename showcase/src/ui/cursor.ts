import { Spring } from '../three/math';
import { watch } from '../state/store';
import type { Bilingual } from '../types';
import { finePointer, reducedMotion } from './dom';
import { t } from './i18n';

const LABELS: Record<string, Bilingual> = {
  book: { ms: 'Selak', en: 'Turn' },
  turn: { ms: 'Pusing', en: 'Spin' },
  drag: { ms: 'Seret', en: 'Drag' },
};

/** A bead that tracks the pointer exactly and a ring that chases it on a spring, stretching with speed. */
export class Cursor {
  private readonly root = document.querySelector<HTMLElement>('.cursor')!;
  private readonly ring = this.root.querySelector('i')!;
  private readonly bead = this.root.querySelector('b')!;
  private readonly label = document.createElement('span');
  private readonly x = new Spring(0, 210, 20);
  private readonly y = new Spring(0, 210, 20);
  private kind = '';
  private active = false;
  private press = 1;

  constructor() {
    this.label.className = 'cursor-label';
    this.root.append(this.label);
    if (!finePointer.matches || reducedMotion) return;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!this.active) {
        this.active = true;
        this.x.value = e.clientX;
        this.y.value = e.clientY;
        document.documentElement.classList.add('has-cursor');
      }
      this.x.target = e.clientX;
      this.y.target = e.clientY;
      const el = e.target as Element;
      const control = el.closest?.('a, button, label, select');
      const kind = el.closest?.<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
      this.kind = control && kind !== 'drag' ? '' : kind;
      this.root.dataset.state = this.kind ? 'label' : control ? 'link' : '';
      if (this.kind) this.label.textContent = t(LABELS[this.kind]);
    }, { passive: true });
    addEventListener('pointerdown', () => this.root.classList.add('down'));
    addEventListener('pointerup', () => this.root.classList.remove('down'));
    document.addEventListener('pointerleave', () => (this.root.style.opacity = '0'));
    document.addEventListener('pointerenter', () => (this.root.style.opacity = '1'));
    watch('lang', () => {
      if (this.kind) this.label.textContent = t(LABELS[this.kind]);
    });
  }

  frame(dt: number): void {
    if (!this.active) return;
    const x = this.x.step(dt);
    const y = this.y.step(dt);
    const speed = Math.hypot(this.x.velocity, this.y.velocity);
    const stretch = Math.min(speed / 5200, 0.32);
    this.press += ((this.root.classList.contains('down') ? 0.84 : 1) - this.press) * Math.min(1, dt * 18);
    const angle = Math.atan2(this.y.velocity, this.x.velocity);
    this.ring.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad) scale(${this.press * (1 + stretch)}, ${this.press * (1 - stretch)})`;
    this.label.style.transform = `translate(${x}px, ${y}px)`;
    this.bead.style.transform = `translate(${this.x.target}px, ${this.y.target}px)`;
  }
}
