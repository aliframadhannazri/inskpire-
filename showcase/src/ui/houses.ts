import { isFlat } from '../a11y/prefs';
import { CHAMBERS } from '../data/houses';
import { storyById } from '../data/stories';
import { $, $$ } from './dom';
import { bi } from './i18n';
import type { Scroll } from './scroll';

/**
 * Words for the three houses. The scroll position decides which of three
 * taboos is showing, and each one leads to its reel in Lensa.
 */
export const initHouses = (scroll: Scroll): (() => void) => {
  const houses = $$('.house').map((section, h) => {
    const { beats } = CHAMBERS[h];
    section.style.setProperty('--still', `url("${new URL(`shorts/${beats[0].story}.jpg`, document.baseURI)}")`);
    $('.beats', section).innerHTML = beats
      .map(
        ({ story, saying, line }) => `<article class="beat">
          <p class="beat-saying">${bi(saying)}</p>
          <p class="beat-line">${bi(line)}</p>
          <button type="button" class="btn btn-white" data-watch="${story}" data-magnetic><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span>${bi({ ms: 'Tonton di Lensa', en: 'Watch in Reels' })}</span></button>
          <p class="beat-by">${bi({ ms: `Kisah oleh ${storyById(story).writer}`, en: `Story by ${storyById(story).writer}` })}</p>
        </article>`,
      )
      .join('');
    const nav = document.createElement('div');
    nav.className = 'beat-nav';
    nav.innerHTML = beats
      .map(({ story }) => {
        const { title } = storyById(story);
        return `<button type="button" data-label-ms="${title.ms}" data-label-en="${title.en}"></button>`;
      })
      .join('');
    $('.house-text', section).append(nav);
    const ticks = $$('button', nav);
    ticks.forEach((b, i) =>
      b.addEventListener('click', () => {
        const top = section.getBoundingClientRect().top + scrollY;
        scroll.to(top + (section.offsetHeight - innerHeight) * ((i + 0.5) / 3));
      }),
    );
    const cards = $$('.beat', section);
    cards[0].classList.add('on');
    return { section, ticks, cards, beat: 0 };
  });

  return () => {
    // On the flat page all three are on show, one after another.
    if (isFlat()) return;
    for (const house of houses) {
      const box = house.section.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const p = Math.max(0, Math.min(0.9999, -box.top / (box.height - innerHeight)));
      house.ticks.forEach((t, i) => t.style.setProperty('--fill', Math.max(0, Math.min(1, p * 3 - i)).toFixed(3)));
      const beat = Math.floor(p * 3);
      if (beat === house.beat) continue;
      house.beat = beat;
      house.cards.forEach((el, i) => el.classList.toggle('on', i === beat));
    }
  };
};
