import type { Bilingual } from '../types';

/** Everything on the page that can be heard. */
export type Source = 'reel' | 'player' | 'podcast' | 'room' | 'listen';

type Listener = (source: Source, what: Bilingual) => void;
const listeners = new Set<Listener>();

/** Called by a player as it becomes audible. Names what is heard, for readers who can't hear it. */
export const sounding = (source: Source, what: Bilingual): void => listeners.forEach((fn) => fn(source, what));
export const onSound = (fn: Listener): void => void listeners.add(fn);

/** Only one thing speaks at a time: `stop` runs whenever something else starts. */
export const giveWay = (source: Source, stop: () => void): void => onSound((other) => other !== source && stop());

export const MUSIC: Bilingual = { ms: 'Muzik: Gong, gendang dan canang', en: 'Music: Gong, gendang drums and canang' };
/** Reels with a sound of their own over the music. */
const EFFECTS: Record<string, Bilingual> = {
  'm-sapu-malam': { ms: 'Bunyi: Penyapu lidi, gong dan gendang', en: 'Sound: A stick broom, gong and drums' },
};
export const reelSound = (id: string): Bilingual => EFFECTS[id] ?? MUSIC;
