import type { Bilingual } from '../types';
import { bi, relabel } from '../ui/i18n';
import { layer } from './layer';
import { pref, watchPrefs } from './prefs';
import { onSound } from './sound';

const STAY = 7000;
const badges = document.createElement('div');
badges.className = 'cues';
badges.setAttribute('role', 'status');
const edge = document.createElement('div');
edge.className = 'edge';
edge.setAttribute('aria-hidden', 'true');

const drop = (badge: HTMLElement): void => {
  clearTimeout(Number(badge.dataset.timer));
  badge.remove();
};

/** One slow double pulse, well under three flashes a second. */
export const pulse = (): void => {
  if (!pref('pulse')) return;
  edge.getAnimations().forEach((a) => a.cancel());
  edge.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 750, iterations: 2, easing: 'ease-in-out' });
};

const badge = (text: Bilingual, kind: 'sound' | 'note'): void => {
  for (const old of badges.querySelectorAll<HTMLElement>(`[data-kind="${kind}"]`)) drop(old);
  const el = document.createElement('div');
  el.className = 'cue';
  el.dataset.kind = kind;
  const shown = kind === 'sound' ? { ms: `[${text.ms}]`, en: `[${text.en}]` } : text;
  el.innerHTML = `<p>${bi(shown)}</p><button type="button" data-label-ms="Tutup lencana" data-label-en="Dismiss"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>`;
  el.querySelector('button')?.addEventListener('click', () => drop(el));
  const wait = (): void => {
    clearTimeout(Number(el.dataset.timer));
    el.dataset.timer = String(window.setTimeout(() => (el.matches(':hover, :focus-within') ? wait() : drop(el)), STAY));
  };
  badges.append(el);
  relabel(el);
  wait();
};

/** A message or an error: always shown, and pulsed for readers who asked for that. */
export const notice = (text: Bilingual): void => {
  badge(text, 'note');
  pulse();
};

export const initCues = (): void => {
  layer.append(edge, badges);
  onSound((_, what) => {
    if (pref('cues')) badge(what, 'sound');
    pulse();
  });
  watchPrefs(({ cues }) => {
    if (!cues) badges.querySelectorAll<HTMLElement>('[data-kind="sound"]').forEach(drop);
  });
};
