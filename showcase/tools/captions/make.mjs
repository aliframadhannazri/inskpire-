// Writes public/captions/<id>.<ms|en>.vtt from the sources beside this file.
//   reels.ms.json     Malay captions and the times they are on screen, from the reels' own scripts
//   reels.en.txt      the English for each of those lines, in the same order
//   episode-N.txt     start|speaker|Malay|English for each podcast episode
// Run: node tools/captions/make.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const out = new URL('../../public/captions/', here);
mkdirSync(out, { recursive: true });
const read = (name) => readFileSync(new URL(name, here), 'utf8');

const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const two = (n) => String(n).padStart(2, '0');
  return `${two(Math.floor(ms / 3600000))}:${two(Math.floor(ms / 60000) % 60)}:${two(Math.floor(ms / 1000) % 60)}.${String(ms % 1000).padStart(3, '0')}`;
};
/** Short lines, as not every browser breaks a long caption by itself. */
const wrap = (text, max = 34) => text.split('\n').flatMap((line) => {
  const lines = [''];
  for (const word of line.split(' ')) {
    const last = lines.length - 1;
    if (lines[last] && lines[last].length + word.length >= max) lines.push(word);
    else lines[last] += (lines[last] && ' ') + word;
  }
  return lines;
}).join('\n');
const write = (id, lang, note, cues) => {
  // Above the Malay that is already part of the picture.
  const place = id.startsWith('episode') ? '' : ' line:68%';
  const body = cues.map(([from, to, text, who]) => `${stamp(from)} --> ${stamp(to)}${place}\n${who ? `<v ${who}>` : ''}${wrap(text)}`).join('\n\n');
  writeFileSync(new URL(`${id}.${lang}.vtt`, out), `WEBVTT\n\nNOTE ${note}\n\n${body}\n`);
};

const reels = JSON.parse(read('reels.ms.json'));
const english = {};
for (const block of read('reels.en.txt').split(/^# /m).slice(1)) {
  const [id, ...lines] = block.trim().split('\n');
  english[id] = lines;
}
const SOUND = {
  ms: { open: '[Gong berbunyi, diikuti gendang dan canang perlahan]', close: '[Gong terakhir, muzik beransur hilang]' },
  en: { open: '[A gong, then slow gendang drums and canang]', close: '[A last gong as the music fades]' },
};
for (const [id, { dur, caps }] of Object.entries(reels)) {
  if (english[id]?.length !== caps.length) throw new Error(`${id}: ${caps.length} Malay lines, ${english[id]?.length} English`);
  for (const lang of ['ms', 'en']) {
    const said = caps.map(([from, to, text], i) => [from, to, lang === 'ms' ? text : english[id][i]]);
    const first = caps[0][0];
    const last = caps[caps.length - 1][1];
    const cues = [...said];
    if (first > 1.5) cues.unshift([0.2, first - 0.1, SOUND[lang].open]);
    else cues[0] = [...cues[0].slice(0, 2), `${SOUND[lang].open}\n${cues[0][2]}`];
    if (dur - last > 1.5) cues.push([last + 0.2, dur - 0.1, SOUND[lang].close]);
    if (id === 'm-sapu-malam') {
      const brush = lang === 'ms' ? '[Bunyi penyapu lidi]' : '[A stick broom sweeping]';
      cues[1] = [...cues[1].slice(0, 2), `${brush}\n${cues[1][2]}`];
    }
    write(id, lang, lang === 'ms' ? 'Teks asal klip.' : 'Translated from the Malay captions in the reel.', cues);
  }
}

const GUEST = { Tetamu: { ms: 'Tetamu', en: 'Guests' } };
for (const [n, dur] of [[1, 1759], [2, 614]]) {
  const rows = read(`episode-${n}.txt`).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('|'));
  const at = (t) => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };
  for (const lang of ['ms', 'en']) {
    const cues = rows.map(([from, who, ms, en], i) => {
      const next = rows[i + 1] ? at(rows[i + 1][0]) : dur;
      return [at(from), Math.max(at(from) + 1, next - 0.05), lang === 'ms' ? ms : en, GUEST[who]?.[lang] ?? who];
    });
    write(`episode-${n}`, lang, lang === 'ms' ? 'Draf daripada transkripsi automatik. Belum disemak oleh penutur.' : 'Translated from a machine transcript. Not yet checked by the speakers.', cues);
  }
}
