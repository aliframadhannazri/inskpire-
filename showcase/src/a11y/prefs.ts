/**
 * The reader's accessibility settings (Mod OKU). Kept in localStorage and put
 * on <html> as classes, so the stylesheet does most of the work. The same
 * classes are set by a small script in index.html before first paint.
 */
export type Size = 100 | 125 | 150;

export interface Prefs {
  size: Size;
  contrast: boolean;
  dyslexia: boolean;
  ruler: boolean;
  /** Clear captions on every clip, whatever is already part of the picture. */
  captions: boolean;
  /** Badges that name a sound when it starts. */
  cues: boolean;
  /** The edge of the screen pulses for sounds, messages and errors. */
  pulse: boolean;
  deaf: boolean;
  /** Flat cards in place of 3D, and no movement. */
  still: boolean;
}

const KEY = 'inkspire-oku';
const system = matchMedia('(prefers-reduced-motion: reduce)');

const defaults = (): Prefs => ({
  size: 100,
  contrast: false,
  dyslexia: false,
  ruler: false,
  captions: false,
  cues: true,
  pulse: false,
  deaf: false,
  still: system.matches,
});

/** What the one "Mod OKU" switch turns on together. */
export const TOGETHER = ['still', 'captions', 'cues', 'pulse', 'deaf'] as const satisfies readonly (keyof Prefs)[];

type Saved = Partial<Record<keyof Prefs, unknown>>;

const load = (): Prefs => {
  const prefs = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Saved;
    if (saved.size === 125 || saved.size === 150) prefs.size = saved.size;
    for (const key of Object.keys(prefs) as (keyof Prefs)[]) {
      const value = saved[key];
      if (key !== 'size' && typeof value === 'boolean') prefs[key] = value;
    }
  } catch {
    // Unreadable or blocked storage: the page simply starts from its defaults.
  }
  return prefs;
};

let prefs = load();
const listeners = new Set<(now: Prefs) => void>();

const apply = (): void => {
  const root = document.documentElement;
  root.dataset.size = String(prefs.size);
  root.classList.toggle('hc', prefs.contrast);
  root.classList.toggle('dys', prefs.dyslexia);
  root.classList.toggle('deaf', prefs.deaf);
  root.classList.toggle('flat', isFlat());
};

/**
 * High contrast needs plain backgrounds, and the largest text needs more room
 * than a scene pinned to one screen has, so both use the flat page too.
 */
export const isFlat = (): boolean => prefs.still || prefs.contrast || prefs.size === 150;
export const isStill = (): boolean => isFlat() || system.matches;
export const pref = <K extends keyof Prefs>(key: K): Prefs[K] => prefs[key];
export const allTogether = (): boolean => TOGETHER.every((key) => prefs[key]);

export const change = (next: Partial<Prefs>): void => {
  prefs = { ...prefs, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // Private browsing: the settings last until the page is closed.
  }
  apply();
  listeners.forEach((fn) => fn(prefs));
};

export const reset = (): void => {
  change(defaults());
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept.
  }
};

/** Runs `fn` now and after every change. */
export const watchPrefs = (fn: (now: Prefs) => void): void => {
  listeners.add(fn);
  fn(prefs);
};

/** Runs `fn` when the page goes flat or comes back, and now. */
export const watchFlat = (fn: (flat: boolean) => void): void => {
  let was: boolean | null = null;
  watchPrefs(() => {
    if (was === isFlat()) return;
    was = isFlat();
    fn(was);
  });
};

apply();
