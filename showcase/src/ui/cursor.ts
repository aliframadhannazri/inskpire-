import { Spring } from '../three/math';
import { isStill, watchFlat } from '../a11y/prefs';
import { $, finePointer } from './dom';

interface Dot {
  x: number;
  y: number;
  at: number;
  /** Opening dot of a stroke: nothing joins it to the one before. */
  lift: boolean;
  ink: string;
}

const CRIMSON = '220 38 38';
const BURGUNDY = '74 4 14';
const WHITE = '245 242 235';
/** Crimson ink, except on red, where it would vanish. */
const inkFor = (el: Element): string => {
  if (el.closest('.room')) return CRIMSON;
  if (el.closest('.btn-crimson, .gift, .deck-play')) return WHITE;
  return el.closest('.btn-white') ? BURGUNDY : CRIMSON;
};

const LIFE = 1000;
/** Where the pen writes: anything that can be pressed, turned or dragged. */
const PAPER = 'a, button, label, select, [data-ink]';
const NIB = Math.PI / 4;
const REST = 0.92;

/**
 * A fountain pen in place of the arrow. The point of the nib is the exact
 * pointer position; the barrel swings behind it, and red ink dries off the
 * page about a second after it is laid down.
 */
export class Cursor {
  private readonly pen = document.querySelector<SVGSVGElement>('.pen')!;
  private readonly sheet = $<HTMLCanvasElement>('.ink');
  private readonly ctx = this.sheet.getContext('2d');
  private readonly tilt = new Spring(REST, 120, 13);
  private readonly dots: Dot[] = [];
  private x = 0;
  private y = 0;
  private press = 1;
  private down = false;
  private writing = false;
  private active = false;
  private clean = true;

  constructor() {
    if (!finePointer.matches) return;
    // The still page keeps the system's own pointer.
    watchFlat((flat) => {
      if (!flat || !this.active) return;
      this.active = false;
      document.documentElement.classList.remove('has-cursor');
    });
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => this.move(e), { passive: true });
    addEventListener('pointerdown', () => (this.down = true));
    addEventListener('pointerup', () => (this.down = false));
    addEventListener('pointercancel', () => (this.down = false));
    document.documentElement.addEventListener('pointerleave', () => this.show(false));
    document.documentElement.addEventListener('pointerenter', () => this.show(true));
  }

  private show(on: boolean): void {
    this.pen.style.opacity = on ? '1' : '0';
    this.writing = false;
  }

  private resize(): void {
    const dpr = Math.min(devicePixelRatio, 2);
    this.sheet.width = innerWidth * dpr;
    this.sheet.height = innerHeight * dpr;
    this.ctx?.scale(dpr, dpr);
  }

  private move(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || isStill()) return;
    if (!this.active) {
      this.active = true;
      document.documentElement.classList.add('has-cursor');
    }
    const el = e.target as Element;
    const inDialog = Boolean(el.closest?.('dialog:not(.room)'));
    this.pen.style.visibility = inDialog ? 'hidden' : 'visible';
    const over = !inDialog && Boolean(el.closest?.(PAPER));
    if (over) {
      this.dots.push({ x: e.clientX, y: e.clientY, at: performance.now(), lift: !this.writing, ink: inkFor(el) });
    }
    this.writing = over;
    this.tilt.target = REST + Math.max(-0.5, Math.min(0.5, (e.clientX - this.x) * 0.014 - (e.clientY - this.y) * 0.01));
    this.x = e.clientX;
    this.y = e.clientY;
  }

  frame(dt: number): void {
    if (!this.active) return;
    this.press += ((this.down ? 0.9 : 1) - this.press) * Math.min(1, dt * 18);
    const angle = this.tilt.step(dt);
    this.tilt.target += (REST - this.tilt.target) * Math.min(1, dt * 9);
    this.pen.style.transform = `translate(${this.x}px, ${this.y - 9}px) rotate(${angle.toFixed(4)}rad) scale(${this.press.toFixed(3)})`;
    this.draw();
  }

  private draw(): void {
    const { ctx, dots } = this;
    if (!ctx || (this.clean && !dots.length)) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const now = performance.now();
    while (dots.length && now - dots[0].at > LIFE) dots.shift();
    this.clean = !dots.length;
    ctx.lineCap = 'round';
    for (let i = 1; i < dots.length; i++) {
      const a = dots[i - 1];
      const b = dots[i];
      if (b.lift) continue;
      const left = Math.max(0, 1 - (now - b.at) / LIFE);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      // A broad nib held at 45 degrees: thin one way, full the other, thinner when hurried.
      const broad = Math.abs(Math.sin(Math.atan2(dy, dx) + NIB));
      const hurry = 1 / (1 + Math.hypot(dx, dy) / 46);
      const joined = i > 1 && !a.lift;
      const from = joined ? { x: (dots[i - 2].x + a.x) / 2, y: (dots[i - 2].y + a.y) / 2 } : a;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.lineWidth = (1.1 + 4 * broad * hurry) * (0.45 + 0.55 * left);
      ctx.strokeStyle = `rgb(${b.ink} / ${(left * 0.92).toFixed(3)})`;
      ctx.stroke();
    }
  }
}
