export interface Quality {
  maxDpr: number;
  dust: number;
  shafts: number;
  shadows: boolean;
  reliefSegments: number;
}

export const pickQuality = (): Quality => {
  const small = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  return small || cores <= 4
    ? { maxDpr: 1.5, dust: 260, shafts: 5, shadows: false, reliefSegments: 90 }
    : { maxDpr: 2, dust: 620, shafts: 9, shadows: true, reliefSegments: 150 };
};

/**
 * Watches real frame times and trades resolution for smoothness.
 * Drops quickly when frames run long, climbs back slowly.
 */
export class ResolutionGovernor {
  private average = 16;
  private cooldown = 0;
  scale = 1;
  private readonly apply: (scale: number) => void;

  constructor(apply: (scale: number) => void) {
    this.apply = apply;
  }

  sample(ms: number): void {
    if (ms > 250) return; // tab switch or a long load, not a slow scene
    this.average += (ms - this.average) * 0.06;
    if (--this.cooldown > 0) return;
    if (this.average > 21 && this.scale > 0.5) this.change(this.scale - 0.15, 45);
    else if (this.average < 17.4 && this.scale < 1) this.change(this.scale + 0.1, 240);
  }

  private change(next: number, cooldown: number): void {
    this.scale = Math.min(1, Math.max(0.5, next));
    this.cooldown = cooldown;
    this.average = 18;
    this.apply(this.scale);
  }
}
