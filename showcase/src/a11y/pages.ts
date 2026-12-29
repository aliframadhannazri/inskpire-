import { HOUSES, SPREADS } from '../data/content';
import { storyById } from '../data/stories';
import type { Bilingual } from '../types';
import { $, $$ } from '../ui/dom';
import { bi, relabel } from '../ui/i18n';

interface Card {
  pages: number[];
  title: Bilingual;
  line: Bilingual;
  alt: Bilingual;
  watch?: string;
}

const cards = (): Card[] => [
  {
    pages: [1],
    title: { ms: 'SIRAT, Isu 01', en: 'SIRAT, Issue 01' },
    line: { ms: 'Kulit depan', en: 'Front cover' },
    alt: { ms: 'Kulit depan majalah SIRAT Isu 01', en: 'Front cover of SIRAT magazine, Issue 01' },
  },
  ...SPREADS.map(({ pages, story }) => {
    const { title, writer, house } = storyById(story);
    return {
      pages,
      title,
      line: { ms: `${HOUSES[house].ms}, halaman ${pages[0]} dan ${pages[1]}. Oleh ${writer}.`, en: `${HOUSES[house].en}, pages ${pages[0]} and ${pages[1]}. By ${writer}.` },
      alt: { ms: `bercetak: ${title.ms}`, en: `as printed: ${title.en}` },
      watch: story,
    };
  }),
];

/** The hero's 3D magazine as flat cards: one at a time, in order, for the still page. */
export const initPages = (): void => {
  const box = $('#pages');
  const list = cards();
  const stage = $('.pages-card', box);
  stage.innerHTML = list
    .map((c, i) => `<article class="page-card" data-card="${i}" hidden>
      <div class="page-pics">${c.pages.map((p) => `<img data-src="issue/p${p}.webp" width="900" height="1273" alt="" data-alt-ms="${c.pages.length > 1 ? `Halaman ${p} ` : ''}${c.alt.ms}" data-alt-en="${c.pages.length > 1 ? `Page ${p} ` : ''}${c.alt.en}">`).join('')}</div>
      <div class="page-text"><h3>${bi(c.title)}</h3><p>${bi(c.line)}</p>${c.watch ? `<button type="button" class="btn btn-crimson" data-watch="${c.watch}"><span>${bi({ ms: 'Tonton klip', en: 'Watch the reel' })}</span></button>` : ''}</div>
    </article>`)
    .join('');
  relabel(stage);
  const articles = $$('.page-card', stage);
  const count = $('.pages-at', box);
  const back = $<HTMLButtonElement>('[data-page-step="-1"]', box);
  const next = $<HTMLButtonElement>('[data-page-step="1"]', box);
  let at = 0;
  const show = (i: number): void => {
    at = Math.max(0, Math.min(list.length - 1, i));
    articles.forEach((el, k) => (el.hidden = k !== at));
    // Pictures are only fetched for the card in view.
    $$<HTMLImageElement>('img[data-src]', articles[at]).forEach((img) => {
      img.src = img.dataset.src ?? '';
      delete img.dataset.src;
    });
    count.innerHTML = bi({ ms: `Kad ${at + 1} daripada ${list.length}`, en: `Card ${at + 1} of ${list.length}` });
    // Kept pressable at the ends, so the keyboard never loses its place.
    back.setAttribute('aria-disabled', String(at === 0));
    next.setAttribute('aria-disabled', String(at === list.length - 1));
  };
  back.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => show(at + 1));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  let started = false;
  new IntersectionObserver(([e]) => {
    if (started || !e.isIntersecting) return;
    started = true;
    show(0);
  }, { rootMargin: '50% 0px' }).observe(box);
};
