import { BIM } from '../data/bim';
import { get, watch } from '../state/store';
import type { Lang } from '../types';
import { bi, t } from '../ui/i18n';
import { notice } from './cues';
import { markIdioms } from './idioms';
import { pref, watchPrefs } from './prefs';

export interface Cue {
  from: number;
  to: number;
  who: string;
  text: string;
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'ms', label: 'Bahasa Melayu' },
  { lang: 'en', label: 'English' },
];
const file = (id: string, lang: Lang): string => `captions/${id}.${lang}.vtt`;

const seconds = (stamp: string): number => stamp.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);

const parse = (vtt: string): Cue[] =>
  vtt.replace(/\r/g, '').split('\n\n').flatMap((block) => {
    const [head, ...lines] = block.trim().split('\n');
    const time = /^([\d:.]+) --> ([\d:.]+)/.exec(head ?? '');
    if (!time) return [];
    const [, who = '', text = ''] = /^(?:<v ([^>]+)>)?([\s\S]*)$/.exec(lines.join('\n')) ?? [];
    return [{ from: seconds(time[1]), to: seconds(time[2]), who, text: text.replace(/\n/g, ' ') }];
  });

const kept = new Map<string, Promise<Cue[]>>();
const load = (id: string, lang: Lang): Promise<Cue[]> => {
  const url = file(id, lang);
  let cues = kept.get(url);
  if (!cues) {
    cues = fetch(url).then((r) => (r.ok ? r.text().then(parse) : Promise.reject(new Error(`${r.status} ${url}`))));
    kept.set(url, cues);
    cues.catch(() => kept.delete(url));
  }
  return cues;
};

/** The browser's own captions, on a <video> or <audio> with controls. */
export class Tracks {
  private readonly media: HTMLMediaElement;

  constructor(media: HTMLMediaElement) {
    this.media = media;
    // The browser makes its own choice of track once a clip has loaded.
    media.addEventListener('loadeddata', () => this.pick());
    watch('lang', () => this.pick());
    watchPrefs(() => this.pick());
  }

  show(id: string): void {
    this.media.querySelectorAll('track').forEach((el) => el.remove());
    for (const { lang, label } of LANGS) {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = lang;
      track.label = label;
      track.src = file(id, lang);
      this.media.append(track);
    }
    this.pick();
  }

  /** The reels already carry Malay words in the picture, so those only double up when asked. */
  private pick(): void {
    for (const track of this.media.textTracks) {
      const on = track.language === get('lang') && (track.language === 'en' || pref('captions') || pref('deaf'));
      track.mode = on ? 'showing' : 'disabled';
    }
  }
}

/** One line of captions beside a clip the browser can't caption itself. */
export class LiveCue {
  private readonly el: HTMLElement;
  private cues: Cue[] = [];
  private id = '';
  private at: Cue | null = null;
  private readonly always: boolean;

  private readonly media: HTMLMediaElement;

  constructor(el: HTMLElement, media: HTMLMediaElement, always: boolean) {
    this.el = el;
    this.media = media;
    this.always = always;
    const tick = (): void => this.write(media.paused && (!always || !media.currentTime) ? null : this.find(media.currentTime));
    for (const e of ['timeupdate', 'seeked', 'pause'] as const) media.addEventListener(e, tick);
    watch('lang', () => void this.show(this.id));
    watchPrefs(() => {
      this.at = null;
      tick();
    });
  }

  async show(id: string): Promise<void> {
    this.id = id;
    this.cues = [];
    this.write(null);
    if (!id) return;
    const lang = get('lang');
    const cues = await load(id, lang).catch(() => []);
    if (id === this.id && lang === get('lang')) this.cues = cues;
  }

  private find(time: number): Cue | null {
    return this.cues.find((c) => time >= c.from && time < c.to) ?? null;
  }

  private write(cue: Cue | null): void {
    const now = cue && (this.always || get('lang') === 'en' || pref('captions') || pref('deaf')) ? cue : null;
    if (now === this.at && now !== null) return;
    this.at = now;
    // Once an episode is going the row keeps its place between lines, so nothing below it jumps.
    this.el.hidden = !now && !(this.always && this.media.currentTime > 0);
    this.el.lang = get('lang');
    this.el.textContent = now ? (now.who ? `${now.who}: ` : '') + now.text : '';
  }
}

const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** "Read transcript", under a clip or an episode. The words are fetched the first time it is opened. */
export class Transcript {
  private readonly el: HTMLDetailsElement;
  private readonly body: HTMLElement;
  private readonly seek: ((time: number) => void) | null;
  private id = '';
  private written = '';

  constructor(el: HTMLDetailsElement, seek: ((time: number) => void) | null = null) {
    this.el = el;
    this.seek = seek;
    el.classList.add('script');
    el.innerHTML = `<summary><span>${bi({ ms: 'Baca Transkrip', en: 'Read Transcript' })}</span><i aria-hidden="true"></i></summary><div class="script-body" tabindex="0" role="region" data-label-ms="Transkrip" data-label-en="Transcript"></div>`;
    this.body = el.querySelector('.script-body') as HTMLElement;
    el.addEventListener('toggle', () => void this.write());
    this.body.addEventListener('click', (e) => {
      const at = (e.target as Element).closest<HTMLElement>('[data-at]')?.dataset.at;
      if (at !== undefined) this.seek?.(Number(at));
    });
    watch('lang', () => void this.write());
  }

  show(id: string): void {
    this.id = id;
    void this.write();
  }

  private async write(): Promise<void> {
    const lang = get('lang');
    const want = `${this.id}.${lang}`;
    if (!this.el.open || !this.id || this.written === want) return;
    try {
      const cues = await load(this.id, lang);
      if (want !== `${this.id}.${get('lang')}`) return;
      this.written = want;
      let who = '';
      this.body.lang = lang;
      this.body.innerHTML = this.note() + cues.map((c) => {
        const name = c.who && c.who !== who ? `<b>${c.who}</b> ` : '';
        who = c.who;
        const text = c.text.replace(/\[[^\]]+\]/g, '<i>$&</i>');
        const time = this.seek
          ? `<button type="button" data-at="${c.from}" aria-label="${t({ ms: 'Main dari', en: 'Play from' })} ${clock(c.from)}">${clock(c.from)}</button>`
          : `<span>${clock(c.from)}</span>`;
        return `<div class="script-line">${time}<p>${name}${text}</p></div>`;
      }).join('');
      this.body.scrollTop = 0;
      markIdioms(this.body);
    } catch {
      this.body.innerHTML = `<p class="script-note">${t({ ms: 'Transkrip tidak dapat dimuatkan. Semak sambungan internet anda, kemudian buka semula.', en: 'The transcript could not be loaded. Check your connection, then open it again.' })}</p>`;
      notice({ ms: 'Transkrip tidak dapat dimuatkan.', en: 'The transcript could not be loaded.' });
    }
  }

  /** Says where the words came from, as they haven't all been checked by a person. */
  private note(): string {
    const text = this.id.startsWith('episode')
      ? { ms: 'Draf daripada transkripsi automatik, belum disemak oleh penutur. Bahagian yang kurang jelas ditanda [tidak jelas].', en: 'A draft translated from a machine transcript, not yet checked by the speakers. Parts that couldn’t be made out are marked [unclear].' }
      : { ms: 'Klip ini tidak mempunyai suara. Kata-katanya ialah kapsyen dalam gambar, diiringi muzik.', en: 'This reel has no voice. Its words are the captions in the picture, over music. Translated from Malay.' };
    return `<p class="script-note">${t(text)}</p>`;
  }
}

/** The picture-in-picture place for a BIM interpreter. Only in Deaf-friendly view. */
export class Interpreter {
  private readonly el: HTMLElement;
  private readonly media: HTMLMediaElement;
  private readonly video = document.createElement('video');
  private id = '';

  constructor(el: HTMLElement, media: HTMLMediaElement) {
    this.el = el;
    this.media = media;
    el.classList.add('bim');
    this.video.muted = this.video.playsInline = true;
    this.video.preload = 'metadata';
    const follow = (): void => {
      if (!this.video.isConnected) return;
      if (Math.abs(this.video.currentTime - media.currentTime) > 0.3) this.video.currentTime = media.currentTime;
      this.video.playbackRate = media.playbackRate;
      if (media.paused) this.video.pause();
      else if (this.video.paused) this.video.play().catch(() => undefined);
    };
    for (const e of ['play', 'pause', 'seeked', 'timeupdate', 'ratechange'] as const) media.addEventListener(e, follow);
    watchPrefs(() => this.show(this.id));
  }

  show(id: string): void {
    this.id = id;
    this.el.hidden = !pref('deaf') || !id;
    if (this.el.hidden) return this.video.pause();
    const src = BIM[id];
    if (!src) {
      this.el.innerHTML = `<p><b>BIM</b> ${bi({ ms: 'Ruang jurubahasa isyarat. Videonya belum ada.', en: 'Sign interpreter space. No video yet.' })}</p>`;
      return;
    }
    if (this.video.getAttribute('src') !== src) this.video.src = src;
    this.video.setAttribute('aria-label', t({ ms: 'Jurubahasa Bahasa Isyarat Malaysia', en: 'Bahasa Isyarat Malaysia interpreter' }));
    this.el.replaceChildren(this.video);
    this.video.currentTime = this.media.currentTime;
  }
}
