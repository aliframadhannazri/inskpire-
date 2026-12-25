import { HOUSES } from '../data/content';
import { STORIES, storyById } from '../data/stories';
import { get, watch } from '../state/store';
import type { House } from '../types';
import { $, $$, closable, finePointer } from './dom';
import { bi, t } from './i18n';
import type { Player } from './player';
import type { Scroll } from './scroll';

const reader = (): ((id: string) => void) => {
  const dialog = $<HTMLDialogElement>('#reader');
  closable(dialog);
  return (id) => {
    const story = storyById(id);
    $('h2', dialog).innerHTML = bi(story.title);
    $('p', dialog).innerHTML = bi({ ms: `oleh ${story.writer}`, en: `by ${story.writer}` });
    $('.reader-pages', dialog).innerHTML = story.pages
      .map((n) => `<img src="issue/p${n}.jpg" alt="${t({ ms: 'Halaman', en: 'Page' })} ${n}" width="1000" height="1415" loading="lazy">`)
      .join('');
    dialog.showModal();
    dialog.scrollTop = 0;
  };
};

export const initStories = (player: Player, scroll: Scroll): void => {
  const read = reader();

  // ---- shorts rail
  const reel = $('.reel');
  reel.innerHTML = STORIES.map(
    (s) => `<button type="button" class="short" data-play="${s.id}">
      <span class="short-pic"><img src="shorts/${s.id}.jpg" alt="" loading="lazy" draggable="false" width="540" height="960"></span>
      <span class="short-t">${bi(s.title)}</span><small>${bi(HOUSES[s.house])}</small>
    </button>`,
  ).join('');
  let moved = 0;
  if (finePointer.matches) {
    let from = 0;
    let start = 0;
    let down = false;
    reel.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      moved = 0;
      from = e.clientX;
      start = reel.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      moved = Math.max(moved, Math.abs(e.clientX - from));
      if (moved > 6) {
        reel.classList.add('dragging');
        reel.scrollLeft = start - (e.clientX - from) * 1.25;
      }
    });
    addEventListener('pointerup', () => {
      down = false;
      // Let the click that ends a drag pass before cards respond again.
      setTimeout(() => {
        reel.classList.remove('dragging');
        moved = 0;
      });
    });
  }
  reel.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-play]')?.dataset.play;
    if (id && moved <= 6) player.open(id);
  });

  // ---- contents page
  const list = $('.contents');
  list.innerHTML = STORIES.map(
    (s) => `<li class="entry" data-id="${s.id}" data-house="${s.house}">
      <h3>${bi(s.title)}</h3><q>${bi(s.saying)}</q><span class="entry-by">${s.writer}</span>
      <span class="entry-do"><button type="button" data-do="watch">${bi({ ms: 'Tonton', en: 'Watch' })}</button><button type="button" data-do="read"></button></span>
    </li>`,
  ).join('');
  const entries = $$('.entry', list);
  watch('unlocked', (unlocked) =>
    $$('[data-do="read"]', list).forEach((b) => (b.innerHTML = unlocked ? bi({ ms: 'Baca kisah penuh', en: 'Read in full' }) : bi({ ms: 'Buka untuk baca', en: 'Unlock to read' }))),
  );
  const feature = $('.feature');
  watch('unlocked', (unlocked) => {
    $('[data-do="read"]', feature).innerHTML = `<span>${bi(unlocked ? { ms: 'Baca kisah penuh', en: 'Read the full story' } : { ms: 'Buka Edisi Penuh', en: 'Read Full Issue' })}</span>`;
  });
  const act = (e: Event): void => {
    const button = (e.target as Element).closest<HTMLElement>('[data-do]');
    const id = button?.closest<HTMLElement>('[data-id]')?.dataset.id;
    if (!button || !id) return;
    if (button.dataset.do === 'watch') player.open(id);
    else if (get('unlocked')) read(id);
    else scroll.to($('#unlock'));
  };
  list.addEventListener('click', act);
  feature.addEventListener('click', act);

  const filters = $('.filters');
  const options: [House | 'all', { ms: string; en: string }][] = [
    ['all', { ms: 'Semua 25', en: 'All 25' }],
    ...(Object.entries(HOUSES) as [House, { ms: string; en: string }][]),
  ];
  filters.innerHTML = options.map(([k, label], i) => `<button type="button" data-filter="${k}" aria-pressed="${i === 0}">${bi(label)}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const chosen = (e.target as Element).closest<HTMLElement>('[data-filter]');
    if (!chosen) return;
    $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)));
    entries.forEach((el) => (el.hidden = chosen.dataset.filter !== 'all' && el.dataset.house !== chosen.dataset.filter));
  });

  // ---- a poster that rides beside the pointer
  if (finePointer.matches) {
    const peek = $('.peek');
    const img = $<HTMLImageElement>('img', peek);
    list.addEventListener('pointermove', (e) => {
      const entry = (e.target as Element).closest<HTMLElement>('.entry');
      if (!entry) return;
      const src = `shorts/${entry.dataset.id}.jpg`;
      if (!img.src.endsWith(src)) img.src = src;
      const x = Math.min(e.clientX + 36, innerWidth - 210);
      const y = Math.max(16, Math.min(e.clientY - 130, innerHeight - 290));
      peek.style.transform = `translate(${x}px, ${y}px)`;
      peek.classList.toggle('on', !(e.target as Element).closest('button'));
    });
    list.addEventListener('pointerleave', () => peek.classList.remove('on'));
    addEventListener('scroll', () => peek.classList.remove('on'), { passive: true });
  }
};
