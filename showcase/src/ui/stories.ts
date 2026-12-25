import { FILTERS, HOUSES, ISSUE } from '../data/content';
import { STORIES, storyById } from '../data/stories';
import { get, watch } from '../state/store';
import type { Checkout } from './checkout';
import { $, $$, closable } from './dom';
import { bi } from './i18n';
import { enterRoom } from './issue';
import type { Player } from './player';

/**
 * Opens a chronicle: at its page in the reading room once the issue is
 * unlocked, and until then as a preview with the saying, the writer and where
 * it sits in the issue.
 */
const opener = (player: Player, checkout: Checkout): ((id: string) => void) => {
  const dialog = $<HTMLDialogElement>('#reader');
  const body = $('.reader-pages', dialog);
  closable(dialog);
  let current = STORIES[0];
  body.addEventListener('click', (e) => {
    const go = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go;
    if (!go) return;
    dialog.close();
    if (go === 'watch') player.open(current.id);
    else checkout.open({ kind: 'issue', ...ISSUE }, current.pages[0]);
  });
  return (id) => {
    const story = (current = storyById(id));
    const from = story.pages[0];
    if (get('unlocked')) return void enterRoom(from);
    $('h2', dialog).innerHTML = bi(story.title);
    $('p', dialog).innerHTML = bi({ ms: `Oleh ${story.writer}`, en: `By ${story.writer}` });
    body.innerHTML = `<img src="shorts/${id}.jpg" alt="" width="540" height="960">
      <div class="preview">
        <p class="preview-house">${bi(HOUSES[story.house])}</p>
        <blockquote>${bi(story.saying)}</blockquote>
        <p>${bi({ ms: `Baca kupasan penuh bermula di halaman ${from} dalam SIRAT Isu 01.`, en: `Read the full piece from page ${from} of SIRAT Issue 01.` })}</p>
        <div class="preview-do"><button type="button" class="btn btn-oxblood" data-go="unlock"><span>${bi({ ms: 'Buka Edisi Penuh • RM13.90', en: 'Read Full Issue • RM13.90' })}</span></button>
        <button type="button" class="link" data-go="watch">${bi({ ms: 'Tonton klip', en: 'Watch the reel' })}</button></div>
      </div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
  };
};

export const initStories = (player: Player, checkout: Checkout): void => {
  const read = opener(player, checkout);

  // ---- contents page
  const list = $('.contents');
  list.innerHTML = STORIES.map(
    (s) => `<li class="entry" data-id="${s.id}" data-house="${s.house}" data-tilt>
      <span class="entry-pic"><img src="shorts/${s.id}.jpg" alt="" loading="lazy" width="540" height="960"></span>
      <h3><button type="button" data-do="read">${bi(s.title)}</button></h3>
      <q>${bi(s.saying)}</q>
      <span class="entry-by">${bi({ ms: `Oleh ${s.writer}`, en: `By ${s.writer}` })}</span>
      <span class="entry-do"><button type="button" data-do="read" class="entry-read"></button><button type="button" data-do="watch">${bi({ ms: 'Tonton klip', en: 'Watch the reel' })}</button></span>
    </li>`,
  ).join('');
  const entries = $$('.entry', list);
  watch('unlocked', (unlocked) =>
    $$('.entry-read', list).forEach((b) => (b.innerHTML = unlocked ? bi({ ms: 'Baca nukilan', en: 'Read in full' }) : bi({ ms: 'Pratonton', en: 'Preview' }))),
  );
  const act = (e: Event): void => {
    const button = (e.target as Element).closest<HTMLElement>('[data-do]');
    const id = button?.closest<HTMLElement>('[data-id]')?.dataset.id;
    if (!button || !id) return;
    if (button.dataset.do === 'watch') player.open(id);
    else read(id);
  };
  list.addEventListener('click', act);
  $('.feature').addEventListener('click', act);

  const filters = $('.filters');
  filters.innerHTML = FILTERS.map(([k, label], i) => `<button type="button" data-filter="${k}" aria-pressed="${i === 0}">${bi(label)}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const chosen = (e.target as Element).closest<HTMLElement>('[data-filter]');
    if (!chosen) return;
    $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)));
    entries.forEach((el) => (el.hidden = chosen.dataset.filter !== 'all' && el.dataset.house !== chosen.dataset.filter));
  });
};
