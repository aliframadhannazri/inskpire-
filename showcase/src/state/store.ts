import type { Lang, MerchId } from '../types';

export interface AppState {
  lang: Lang;
  /** Number of leaves turned in the 3D magazine. 0 is the closed front cover. */
  leaf: number;
  /** Which beat (0 to 2) is showing in each of the three houses. */
  beats: readonly [number, number, number];
  /** Item on the turntable. */
  item: MerchId;
  unlocked: boolean;
}

type Listener<K extends keyof AppState> = (value: AppState[K], previous: AppState[K]) => void;

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice simply isn't remembered.
  }
};

const LANG_KEY = 'inkspire-lang';
const UNLOCK_KEY = 'inkspire-sirat01';

const state: AppState = {
  lang: read(LANG_KEY) === 'en' ? 'en' : 'ms',
  leaf: 0,
  beats: [0, 0, 0],
  item: 'pin',
  unlocked: read(UNLOCK_KEY) === 'unlocked',
};

const listeners = new Map<keyof AppState, Set<Listener<never>>>();

export const get = <K extends keyof AppState>(key: K): AppState[K] => state[key];

export const set = <K extends keyof AppState>(key: K, value: AppState[K]): void => {
  const previous = state[key];
  if (Object.is(previous, value)) return;
  state[key] = value;
  if (key === 'lang') write(LANG_KEY, value as string);
  if (key === 'unlocked' && value) write(UNLOCK_KEY, 'unlocked');
  listeners.get(key)?.forEach((fn) => (fn as Listener<K>)(value, previous));
};

/** Runs `fn` now and again on every change. Returns an unsubscribe function. */
export const watch = <K extends keyof AppState>(key: K, fn: Listener<K>): (() => void) => {
  const bucket = listeners.get(key) ?? new Set();
  listeners.set(key, bucket);
  bucket.add(fn as Listener<never>);
  fn(state[key], state[key]);
  return () => bucket.delete(fn as Listener<never>);
};
