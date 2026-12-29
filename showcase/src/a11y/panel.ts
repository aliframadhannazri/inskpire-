import type { Bilingual } from '../types';
import { $, $$ } from '../ui/dom';
import { bi, relabel } from '../ui/i18n';
import { allTogether, change, isFlat, pref, reset, TOGETHER, watchPrefs, type Prefs, type Size } from './prefs';

type Toggle = Exclude<keyof Prefs, 'size'>;

interface Row {
  key: Toggle;
  name: Bilingual;
  hint: Bilingual;
}

const GROUPS: { title: Bilingual; size?: true; rows: Row[] }[] = [
  {
    title: { ms: 'Penglihatan dan bacaan', en: 'Sight and reading' },
    size: true,
    rows: [
      { key: 'contrast', name: { ms: 'Kontras tinggi', en: 'High contrast' }, hint: { ms: 'Putih dan kuning di atas hitam, tanpa bayang dan tekstur.', en: 'White and yellow on black, with no shadows or texture.' } },
      { key: 'dyslexia', name: { ms: 'Mod disleksia', en: 'Dyslexia mode' }, hint: { ms: 'Huruf ringkas, baris dan perkataan lebih renggang.', en: 'Plain letters, with more room between lines and words.' } },
      { key: 'ruler', name: { ms: 'Pembaris bacaan', en: 'Reading ruler' }, hint: { ms: 'Menerangi beberapa baris dan mengikut penunjuk anda.', en: 'Keeps a few lines lit and follows your pointer.' } },
    ],
  },
  {
    title: { ms: 'Pendengaran', en: 'Hearing' },
    rows: [
      { key: 'captions', name: { ms: 'Kapsyen jelas', en: 'Clear captions' }, hint: { ms: 'Tulisan putih atas hitam pada setiap klip.', en: 'White on black for every reel.' } },
      { key: 'cues', name: { ms: 'Lencana bunyi', en: 'Sound badges' }, hint: { ms: 'Memberitahu bunyi yang sedang dimainkan.', en: 'Tells you what sound is playing.' } },
      { key: 'pulse', name: { ms: 'Denyut tepi skrin', en: 'Screen edge pulse' }, hint: { ms: 'Tepi skrin menyala apabila ada bunyi, mesej atau ralat.', en: 'The edge lights up for sounds, messages and errors.' } },
      { key: 'deaf', name: { ms: 'Mod Mesra Pekak', en: 'Deaf-Friendly View' }, hint: { ms: 'Menerangkan kiasan dalam ayat mudah dan membuka ruang jurubahasa BIM.', en: 'Explains sayings in plain words and opens a space for a BIM interpreter.' } },
    ],
  },
  {
    title: { ms: 'Pergerakan', en: 'Movement' },
    rows: [
      { key: 'still', name: { ms: 'Paparan rata', en: 'Flat view' }, hint: { ms: 'Kad biasa menggantikan 3D dan animasi. Mudah dengan papan kekunci.', en: 'Plain cards in place of 3D and animation. Easy to use with a keyboard.' } },
    ],
  },
];

const row = (key: string, name: Bilingual, hint: Bilingual): string =>
  `<li><button type="button" role="switch" aria-checked="false" data-pref="${key}" aria-labelledby="oku-${key}" aria-describedby="oku-${key}-hint">
    <span class="oku-words"><b id="oku-${key}">${bi(name)}</b><small id="oku-${key}-hint">${bi(hint)}</small></span><i aria-hidden="true"></i>
  </button></li>`;

/** The OKU button in the bar and the drawer it opens. */
export const initPanel = (): void => {
  const button = $<HTMLButtonElement>('.bar-oku');
  const panel = $('#oku');
  panel.innerHTML = `
    <div class="oku-head"><h2 id="oku-title" tabindex="-1">${bi({ ms: 'Mod Mesra OKU', en: 'Accessibility' })}</h2>
      <button type="button" class="round" data-oku-close data-label-ms="Tutup" data-label-en="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="oku-body">
      <ul class="oku-all">${row('all', { ms: 'Hidupkan Mod OKU', en: 'Turn on OKU Mode' }, { ms: 'Paparan rata, kapsyen, lencana bunyi, denyut tepi dan Mod Mesra Pekak sekali gus.', en: 'Flat view, captions, sound badges, edge pulse and Deaf-Friendly View together.' })}</ul>
      ${GROUPS.map((g) => `<section><h3>${bi(g.title)}</h3>
        ${g.size ? `<fieldset class="oku-size"><legend>${bi({ ms: 'Saiz teks', en: 'Text size' })}</legend>${[100, 125, 150].map((s) => `<label><input type="radio" name="oku-size" value="${s}"><span>${s}%</span></label>`).join('')}</fieldset><small>${bi({ ms: 'Saiz 150% dan kontras tinggi turut menggunakan paparan rata.', en: '150% and high contrast also use the flat view.' })}</small>` : ''}
        <ul>${g.rows.map((r) => row(r.key, r.name, r.hint)).join('')}</ul></section>`).join('')}
    </div>
    <div class="oku-foot"><button type="button" class="btn btn-white" data-oku-reset><span>${bi({ ms: 'Set Semula', en: 'Reset All' })}</span></button><p role="status"></p></div>`;
  relabel(panel);
  const said = $('.oku-foot p', panel);

  const toggle = (open: boolean, back = true): void => {
    if (Boolean(panel.hidden) !== open) return;
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    said.textContent = '';
    if (open) $('#oku-title', panel).focus({ preventScroll: true });
    else if (back) button.focus({ preventScroll: true });
  };
  button.addEventListener('click', () => toggle(Boolean(panel.hidden)));
  $('[data-oku-close]', panel).addEventListener('click', () => toggle(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle(false);
  });
  document.addEventListener('pointerdown', (e) => {
    const target = e.target as Element;
    if (!panel.hidden && !target.closest('#oku, .bar-oku, .bar-lang')) toggle(false, false);
  });
  // Tabbing out of the drawer closes it, so focus is never hidden underneath.
  panel.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Element | null;
    if (to && !to.closest('#oku, .bar-oku, .bar-lang')) toggle(false, false);
  });

  panel.addEventListener('click', (e) => {
    const key = (e.target as Element).closest<HTMLElement>('[data-pref]')?.dataset.pref;
    if (!key) return;
    if (key === 'all') {
      const on = !allTogether();
      // Sound badges stay on by themselves when the rest is switched off.
      change(Object.fromEntries(TOGETHER.map((k) => [k, on || k === 'cues'])));
    } else change({ [key]: !pref(key as Toggle) });
  });
  $('.oku-size', panel).addEventListener('change', (e) => change({ size: Number((e.target as HTMLInputElement).value) as Size }));
  $('[data-oku-reset]', panel).addEventListener('click', () => {
    reset();
    said.innerHTML = bi({ ms: 'Semua tetapan kembali asal.', en: 'All settings are back to normal.' });
  });

  watchPrefs((now) => {
    $$('[data-pref]', panel).forEach((b) => {
      const key = b.dataset.pref ?? '';
      b.setAttribute('aria-checked', String(key === 'all' ? allTogether() : now[key as Toggle]));
    });
    $$<HTMLInputElement>('.oku-size input', panel).forEach((i) => (i.checked = Number(i.value) === now.size));
    button.classList.toggle('is-on', isFlat() || now.size > 100 || now.dyslexia || now.ruler || now.captions || now.pulse || now.deaf);
  });
};
