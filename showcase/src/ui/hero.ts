import { isFlat, watchFlat } from '../a11y/prefs';
import { SPREADS } from '../data/content';
import { storyById } from '../data/stories';
import { get, set, watch } from '../state/store';
import type { Stage } from '../three/Stage';
import { $ } from './dom';
import { bi } from './i18n';

const LAST = SPREADS.length + 1;

export const initHero = (): { attach: (stage: Stage) => void; frame: (y: number, openness: number) => void } => {
  const folio = $('#folio');
  const prev = $<HTMLButtonElement>('#prev');
  const next = $<HTMLButtonElement>('#next');
  const masthead = $('.masthead');
  const tag = $('.hero-tag');
  const over = $('#over');

  watchFlat((flat) => {
    if (flat) for (const el of [masthead, tag]) el.removeAttribute('style');
  });
  watch('leaf', (leaf) => {
    prev.disabled = leaf === 0;
    next.disabled = leaf === LAST;
    over.innerHTML = bi(leaf === LAST ? { ms: 'Lihat Kulit Depan', en: 'View Front Cover' } : { ms: 'Lihat Kulit Belakang', en: 'View Back Cover' });
    if (leaf === 0) folio.innerHTML = bi({ ms: 'Tarik hujung halaman untuk menyelak', en: 'Drag a page corner to turn it' });
    else if (leaf === LAST) folio.innerHTML = bi({ ms: 'Kulit belakang', en: 'Back cover' });
    else {
      const { pages, story } = SPREADS[leaf - 1];
      const { title } = storyById(story);
      folio.innerHTML = `<span>${bi({ ms: `Halaman ${pages[0]} dan ${pages[1]}`, en: `Pages ${pages[0]} and ${pages[1]}` })}</span><span>${bi({ ms: short(title.ms), en: short(title.en) })}</span>`;
    }
  });

  const step = (by: number): void => set('leaf', Math.max(0, Math.min(LAST, get('leaf') + by)));

  return {
    attach: (stage) => {
      prev.addEventListener('click', () => (step(-1), stage.faceReader()));
      next.addEventListener('click', () => (step(1), stage.faceReader()));
      over.addEventListener('click', () => {
        set('leaf', get('leaf') === LAST ? 0 : LAST);
        stage.faceReader();
      });
      addEventListener('keydown', (e) => {
        if (isFlat() || scrollY > innerHeight * 0.5 || (e.target as Element).closest('dialog, select, input, .lens, .turn, .oku, .script, .listenbar')) return;
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      });
    },
    frame: (y, openness) => {
      if (isFlat()) return;
      const gone = Math.min(1, y / (innerHeight * 0.7));
      const opacity = (1 - gone) * (1 - openness * 0.9);
      masthead.style.opacity = opacity.toFixed(3);
      masthead.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      tag.style.opacity = (1 - openness).toFixed(3);
      masthead.style.transform = `translate3d(0, ${(-y * 0.55).toFixed(1)}px, 0)`;
    },
  };
};

const short = (title: string): string => title.split(':')[0];
