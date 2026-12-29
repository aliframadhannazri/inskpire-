import { IDIOMS } from '../data/idioms';
import type { Lang } from '../types';
import { t } from '../ui/i18n';
import { layer } from './layer';
import { pref, watchPrefs } from './prefs';

const LANGS: Lang[] = ['ms', 'en'];
const all = Object.fromEntries(LANGS.map((lang) => [lang, new RegExp(`(?<![\\p{L}])(?:${IDIOMS.map((i) => `(${i.find[lang]})`).join('|')})(?![\\p{L}])`, 'giu')])) as Record<Lang, RegExp>;
/** Text that is already a control, or that something else rewrites as it goes. */
const LEAVE = 'button, a, summary, script, style, svg, .idiom, [aria-hidden="true"], .cues, .live-cue';

const tip = document.createElement('div');
tip.className = 'idiom-tip';
tip.id = 'idiom-tip';
tip.setAttribute('role', 'tooltip');
tip.hidden = true;
let held: HTMLElement | null = null;

const hide = (): void => {
  held?.removeAttribute('aria-describedby');
  held = null;
  tip.hidden = true;
};

const show = (word: HTMLElement): void => {
  hide();
  held = word;
  tip.textContent = t(IDIOMS[Number(word.dataset.idiom)].plain);
  tip.hidden = false;
  word.setAttribute('aria-describedby', tip.id);
  const at = word.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = tip;
  tip.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, at.left + at.width / 2 - w / 2))}px`;
  tip.style.top = `${at.top - h - 10 > 8 ? at.top - h - 10 : at.bottom + 10}px`;
};

/** Marks the sayings inside `root`. Safe to call again on text that was marked before. */
export const markIdioms = (root: Element): void => {
  if (!pref('deaf')) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: Text[] = [];
  while (walker.nextNode()) found.push(walker.currentNode as Text);
  for (const node of found) {
    const home = node.parentElement;
    if (!home || home.closest(LEAVE)) continue;
    const lang = home.closest<HTMLElement>('[lang]')?.lang === 'en' ? 'en' : 'ms';
    const parts = [...(node.data.matchAll(all[lang]))];
    if (!parts.length) continue;
    const out = document.createDocumentFragment();
    let from = 0;
    for (const match of parts) {
      const word = document.createElement('span');
      word.className = 'idiom';
      word.tabIndex = 0;
      word.setAttribute('role', 'button');
      word.dataset.idiom = String(match.slice(1).findIndex((group) => group !== undefined));
      word.textContent = match[0];
      out.append(node.data.slice(from, match.index), word);
      from = match.index + match[0].length;
    }
    out.append(node.data.slice(from));
    node.replaceWith(out);
  }
};

const unmark = (): void => {
  hide();
  for (const word of document.querySelectorAll('.idiom')) {
    const home = word.parentNode;
    word.replaceWith(word.textContent ?? '');
    home?.normalize();
  }
};

export const initIdioms = (): void => {
  layer.append(tip);
  const wordAt = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('.idiom') : null);
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const word = wordAt(e);
    if (word) show(word);
    else if (held && !held.matches(':focus')) hide();
  });
  document.addEventListener('focusin', (e) => {
    const word = wordAt(e);
    if (word) show(word);
    else hide();
  });
  document.addEventListener('click', (e) => {
    const word = wordAt(e);
    if (word) show(word);
    else hide();
  });
  document.addEventListener('keydown', (e) => {
    const word = wordAt(e);
    if (word && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      show(word);
    } else if (e.key === 'Escape' && !tip.hidden) {
      hide();
      e.stopPropagation();
      e.preventDefault();
    }
  }, { capture: true });
  addEventListener('scroll', hide, { passive: true, capture: true });
  let on = false;
  watchPrefs(({ deaf }) => {
    if (deaf === on) return;
    on = deaf;
    if (deaf) markIdioms(document.body);
    else unmark();
  });
};
