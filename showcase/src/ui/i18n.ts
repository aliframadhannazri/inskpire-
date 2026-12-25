import { get, set, watch } from '../state/store';
import type { Bilingual } from '../types';

/** Markup for a pair of translations stacked in one cell. */
export const bi = (text: Bilingual): string =>
  `<span class="bi"><span lang="ms">${text.ms}</span><span lang="en">${text.en}</span></span>`;

export const t = (text: Bilingual): string => text[get('lang')];

const label = (el: HTMLElement): void => {
  const lang = get('lang');
  const text = lang === 'ms' ? el.dataset.labelMs : el.dataset.labelEn;
  if (text) el.setAttribute('aria-label', text);
  const alt = lang === 'ms' ? el.dataset.altMs : el.dataset.altEn;
  if (alt) el.setAttribute('alt', alt);
};

/** Applies labels to elements added after start-up. */
export const relabel = (root: ParentNode = document): void =>
  root.querySelectorAll<HTMLElement>('[data-label-ms], [data-alt-ms]').forEach(label);

export const initLanguage = (): void => {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-set-lang]');
  buttons.forEach((b) => b.addEventListener('click', () => set('lang', b.dataset.setLang === 'en' ? 'en' : 'ms')));
  watch('lang', (lang) => {
    const root = document.documentElement;
    root.lang = root.dataset.lang = lang;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
    document.title = lang === 'ms' ? 'SIRAT Isu 01 | INKSPIRE' : 'SIRAT Issue 01 | INKSPIRE';
    document.querySelector('.masthead')?.setAttribute('aria-label', lang === 'ms' ? 'Hakikat atau firasat?' : 'Truth or intuition?');
    relabel();
  });
};
