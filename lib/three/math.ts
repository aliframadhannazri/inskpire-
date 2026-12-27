export const clamp = (x: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (x: number): number => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
/** Frame-rate independent approach. `rate` is roughly how many times per second the gap closes. */
export const damp = (from: number, to: number, rate: number, dt: number): number =>
  lerp(from, to, 1 - Math.exp(-rate * dt));

/** Damped spring, integrated in small fixed steps so it stays stable on slow frames. */
export class Spring {
  velocity = 0;
  value: number;
  target: number;
  private readonly stiffness: number;
  private readonly damping: number;

  constructor(value: number, stiffness: number, damping: number) {
    this.value = value;
    this.target = value;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  step(dt: number): number {
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.velocity += ((this.target - this.value) * this.stiffness - this.velocity * this.damping) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }

  get settled(): boolean {
    return Math.abs(this.velocity) < 0.002 && Math.abs(this.target - this.value) < 0.0008;
  }
}
