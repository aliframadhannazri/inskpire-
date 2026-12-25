import { CHAMBERS } from '../data/content';
import { storyById } from '../data/stories';
import { get, set, watch } from '../state/store';
import { $, $$ } from './dom';
import { bi } from './i18n';
import type { Player } from './player';
import type { Scroll } from './scroll';

/** Text for the three houses. Scroll position decides which of three taboos is showing. */
export const initHouses = (scroll: Scroll, player: Player): (() => void) => {
  const sections = $$('.house');
  const ticks: HTMLButtonElement[][] = [];

  sections.forEach((section, h) => {
    const { beats } = CHAMBERS[h];
    section.style.setProperty('--still', `url("${new URL(`shorts/${beats[0].story}.jpg`, document.baseURI)}")`);
    $('.beats', section).innerHTML = beats
      .map(({ story, line }) => {
        const s = storyById(story);
        return `<article class="beat">
          <p class="beat-saying" lang="ms">${s.saying}</p>
          <p class="beat-line">${bi(line)}</p>
          <p class="beat-foot"><button type="button" class="link" data-play="${story}">${bi({ ms: 'Tonton kisah', en: 'Watch tale' })}</button><span>${bi({ ms: `Kisah oleh ${s.writer}`, en: `Story by ${s.writer}` })}</span></p>
        </article>`;
      })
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
    const buttons = $$<HTMLButtonElement>('button', nav);
    ticks.push(buttons);
    buttons.forEach((b, i) =>
      b.addEventListener('click', () => {
        const top = section.getBoundingClientRect().top + scrollY;
        scroll.to(top + (section.offsetHeight - innerHeight) * ((i + 0.5) / 3));
      }),
    );
    section.addEventListener('click', (e) => {
      const id = (e.target as Element).closest<HTMLElement>('[data-play]')?.dataset.play;
      if (id) player.open(id);
    });
  });

  watch('beats', (beats) => {
    sections.forEach((section, h) => $$('.beat', section).forEach((el, i) => el.classList.toggle('on', i === beats[h])));
  });

  return () => {
    const beats = [...get('beats')] as [number, number, number];
    let changed = false;
    sections.forEach((section, h) => {
      const box = section.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const p = Math.max(0, Math.min(0.9999, -box.top / (box.height - innerHeight)));
      const beat = Math.floor(p * 3);
      ticks[h].forEach((t, i) => t.style.setProperty('--fill', Math.max(0, Math.min(1, p * 3 - i)).toFixed(3)));
      if (beat !== beats[h]) {
        beats[h] = beat;
        changed = true;
      }
    });
    if (changed) set('beats', beats);
  };
};
