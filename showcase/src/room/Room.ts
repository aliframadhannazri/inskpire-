import { markIdioms } from '../a11y/idioms';
import { pulse } from '../a11y/cues';
import { isFlat, isStill } from '../a11y/prefs';
import { giveWay, sounding } from '../a11y/sound';
import { get, watch } from '../state/store';
import type { Bilingual, Lang } from '../types';
import { $, $$, closable } from '../ui/dom';
import { bi, relabel, t } from '../ui/i18n';
import { Book, PAGES, type Box } from './Book';
import { CHAPTERS } from './chapters';
import { Narrator, type Kind } from './Narrator';

interface Paragraph {
  ms: string;
  en: string;
  /** Where it is printed. Empty on pages that are one picture. */
  at: Box[];
}

interface Line extends Paragraph {
  page: number;
}

const PLACE = 'inkspire-place';
/** Long enough for a page to turn and settle. */
const TURNING = 1100;
const QUIET = 3500;

/**
 * The reading room: the whole issue as a book, and a narrator who reads it
 * aloud, marks the paragraph and turns the page.
 */
export class Room {
  private readonly dialog = $<HTMLDialogElement>('#room');
  private readonly script = $('#room-text', this.dialog);
  private readonly drawer = $('#room-chapters', this.dialog);
  private readonly note = $('.narrator-note', this.dialog);
  private readonly at = $('.narrator-at', this.dialog);
  private readonly go = $<HTMLButtonElement>('[data-room="play"]', this.dialog);
  private readonly narrator = new Narrator();
  private made: Book | null = null;
  /** WebGL failed here, so there are only flat pages. */
  private lost = false;
  private words: Promise<Paragraph[][]> | null = null;
  private page = 1;
  private lines: Line[] = [];
  private line = 0;
  private playing = false;
  private run = 0;
  private lang: Lang = get('lang');
  private kind: Kind = 'female';
  private rate = 1;
  private last = 0;
  private quiet = 0;

  constructor() {
    this.fillDrawer();
    giveWay('room', () => this.playing && this.hold());
    this.bind();
    this.narrator.onvoices = () => this.tellVoice();
    watch('lang', () => {
      this.label();
      this.tellVoice();
    });
  }

  /** The 3D book, or null while the page is flat. */
  private get book(): Book | null {
    return isFlat() ? null : this.made;
  }

  /** Bound the first time it is needed, so the flat view never pays for it. */
  private bindBook(): void {
    if (!isFlat() && !this.made && !this.lost) {
      try {
        const book = new Book($<HTMLCanvasElement>('#room-book', this.dialog));
        book.onturn = (page) => this.show(page, true);
        book.onzoom = (zoom) => ($<HTMLButtonElement>('[data-room="out"]', this.dialog).disabled = zoom <= 1);
        book.onzoom(1);
        this.made = book;
        if (import.meta.env.DEV) Object.assign(window, { book });
      } catch (error) {
        console.warn('The reading room shows flat pages here.', error);
        this.lost = true;
      }
    }
    $('.room-flat', this.dialog).hidden = this.book !== null;
    this.dialog.classList.toggle('is-flat', this.book === null);
  }

  /** One page as a picture, with its words beside it. */
  private flat(): void {
    if (this.book) return;
    const alt = t({ ms: `Halaman ${this.page} majalah SIRAT Isu 01. Teksnya ada di sebelah.`, en: `Page ${this.page} of SIRAT Issue 01. Its words are in the text beside it.` });
    $('.room-flat', this.dialog).innerHTML = `<img src="issue/p${this.page}.webp" width="900" height="1273" alt="${alt}">`;
  }

  open(page?: number): void {
    this.bindBook();
    const saved = Number(localStorage.getItem(PLACE)) || 1;
    if (this.lang !== get('lang')) this.setLang(get('lang'));
    this.pickCurrent();
    this.dialog.showModal();
    this.dialog.focus();
    // The pen follows the reader in. Nothing outside an open dialog can sit on top of it.
    this.dialog.append($('.ink'), document.querySelector('.pen')!);
    this.book?.enter();
    this.show(page ?? saved, false, true);
    this.last = performance.now();
    requestAnimationFrame(this.frame);
    this.stir();
  }

  private readonly frame = (now: number): void => {
    if (!this.dialog.open) return;
    requestAnimationFrame(this.frame);
    this.book?.frame(Math.min((now - this.last) / 1000, 0.05));
    this.last = now;
  };

  // ---- pages ---------------------------------------------------------------

  private get showing(): number[] {
    return this.book ? this.book.showing : [this.page];
  }

  /** Shows a page. When someone turned it themselves, the narrator picks up from there. */
  private show(page: number, carryOn: boolean, instant = false): void {
    const was = this.playing;
    this.hold();
    this.page = Math.max(1, Math.min(PAGES, page));
    this.book?.go(this.page, instant);
    this.flat();
    try {
      localStorage.setItem(PLACE, String(this.page));
    } catch {
      // Private browsing: the place simply isn't kept.
    }
    this.label();
    const ready = this.load();
    if (was && carryOn) void ready.then(() => this.play(TURNING));
  }

  private step(by: 1 | -1): number {
    return this.book ? this.book.step(by) : this.page + by;
  }

  private async load(): Promise<void> {
    this.words ??= fetch('issue/narration.json').then((r) => r.json() as Promise<Paragraph[][]>);
    const pages = this.showing;
    try {
      const all = await this.words;
      if (pages[0] !== this.showing[0]) return;
      this.lines = pages.flatMap((page) => all[page - 1].map((p) => ({ ...p, page })));
    } catch {
      this.words = null;
      this.lines = [];
      this.say({ ms: 'Teks halaman ini tidak dapat dimuatkan. Semak sambungan internet anda.', en: 'The text of this page could not be loaded. Check your connection.' });
    }
    this.line = 0;
    this.write();
  }

  private write(): void {
    const { lang } = this;
    const head = lang === 'en' ? `<p class="script-note">${bi({ ms: 'Terjemahan Inggeris untuk didengar. Majalah ini ditulis dalam bahasa Melayu.', en: 'An English translation for listening. The magazine is written in Malay.' })}</p>` : '';
    let page = 0;
    this.script.innerHTML = head + this.lines.map((l, i) => {
      const title = l.page === page ? '' : `<h3>${t({ ms: 'Halaman', en: 'Page' })} ${l.page}</h3>`;
      page = l.page;
      return `${title}<p lang="${lang}" data-line="${i}">${l[lang]}</p>`;
    }).join('');
    this.script.scrollTop = 0;
    markIdioms(this.script);
  }

  private label(): void {
    const seen = this.showing;
    this.at.innerHTML = bi(
      seen.length > 1
        ? { ms: `Halaman ${seen[0]} dan ${seen[1]} / ${PAGES}`, en: `Pages ${seen[0]} and ${seen[1]} / ${PAGES}` }
        : { ms: `Halaman ${seen[0]} / ${PAGES}`, en: `Page ${seen[0]} / ${PAGES}` },
    );
    // Read out to screen readers, but never over the narrator.
    this.at.setAttribute('aria-live', this.playing ? 'off' : 'polite');
    this.go.setAttribute('aria-label', this.playing ? t({ ms: 'Jeda pencerita', en: 'Pause the narrator' }) : t({ ms: 'Dengar halaman ini', en: 'Listen to these pages' }));
    this.go.classList.toggle('is-on', this.playing);
    $<HTMLButtonElement>('[data-room="prev"]', this.dialog).disabled = this.page <= 1;
    $<HTMLButtonElement>('[data-room="next"]', this.dialog).disabled = seen[seen.length - 1] >= PAGES;
    let current: Element | null = null;
    for (const b of $$('[data-page]', this.drawer)) {
      b.removeAttribute('aria-current');
      if (Number(b.dataset.page) <= seen[seen.length - 1] && Number(b.dataset.page) > Number((current as HTMLElement | null)?.dataset.page ?? 0)) current = b;
    }
    current?.setAttribute('aria-current', 'true');
  }

  // ---- narrator ------------------------------------------------------------

  private async play(after = 0): Promise<void> {
    if (!this.narrator.available) {
      return this.say({ ms: 'Pelayar ini tidak mempunyai suara. Buka tapak ini dalam Edge, Chrome atau Safari untuk mendengar.', en: 'This browser has no voices. Open the site in Edge, Chrome or Safari to listen.' });
    }
    const mine = ++this.run;
    if (!this.playing) sounding('room', { ms: 'Suara: Pencerita membacakan halaman ini', en: 'Voice: The narrator is reading these pages' });
    this.playing = true;
    this.label();
    if (after) await wait(after);
    while (mine === this.run) {
      for (; this.line < this.lines.length; this.line++) {
        const l = this.lines[this.line];
        this.light(l);
        const done = await this.narrator.say(l[this.lang], this.lang, this.kind, this.rate);
        if (mine !== this.run) return;
        if (!done) {
          this.hold();
          pulse();
          return this.say({ ms: 'Suara pada peranti ini terhenti. Tekan main untuk cuba semula.', en: 'The voice on this device stopped. Press play to try again.' });
        }
      }
      const seen = this.showing;
      if (seen[seen.length - 1] >= PAGES) return this.hold();
      // The spread is finished: turn over and carry on.
      this.page = this.step(1);
      this.book?.go(this.page);
      this.flat();
      this.label();
      await Promise.all([this.load(), wait(TURNING)]);
      if (!this.lines.length) return this.hold();
    }
  }

  /** Pauses, keeping the paragraph so that play starts it again. */
  private hold(): void {
    this.run++;
    this.playing = false;
    this.narrator.stop();
    this.label();
    this.dialog.classList.remove('is-quiet');
  }

  private toggle(): void {
    if (this.playing) this.hold();
    else {
      if (this.line >= this.lines.length) this.line = 0;
      void this.play();
    }
  }

  private restart(): void {
    if (this.playing) void this.play();
  }

  private light(l: Line): void {
    this.book?.mark(l.at.map((at) => ({ page: l.page, at })));
    for (const p of $$('[data-line]', this.script)) {
      const on = Number(p.dataset.line) === this.line;
      p.classList.toggle('is-read', on);
      if (on && (this.script.classList.contains('is-open') || !this.book)) p.scrollIntoView({ block: 'center', behavior: isStill() ? 'instant' : 'smooth' });
    }
  }

  private setLang(lang: Lang): void {
    this.lang = lang;
    if (this.lines.length) this.write();
    this.tellVoice();
  }

  private say(text: Bilingual): void {
    this.note.innerHTML = bi(text);
  }

  /** Honest about which voice will be heard: it depends on the reader's device. */
  private tellVoice(): void {
    const { voice, exact, neighbour } = this.narrator.choose(this.lang, this.kind);
    if (!voice) {
      this.say(this.lang === 'ms'
        ? { ms: 'Peranti ini belum ada suara bahasa Melayu. Edge pada komputer mempunyai kedua-dua suara.', en: 'This device has no Malay voice yet. Edge on a computer has both.' }
        : { ms: 'Suara biasa peranti anda akan digunakan.', en: 'Your device’s standard voice will be used.' });
      return;
    }
    const name = voice.name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s*(Online|\().*$/, '');
    if (neighbour) this.say({ ms: `Suara ${name}. Tiada suara Melayu pada peranti ini, jadi suara Indonesia digunakan.`, en: `Voice: ${name}. This device has no Malay voice, so an Indonesian one is used.` });
    else if (!exact) this.say({ ms: `Suara ${name}, dilaraskan nadanya.`, en: `Voice: ${name}, with its pitch adjusted.` });
    else this.say({ ms: `Suara ${name}`, en: `Voice: ${name}` });
  }

  // ---- controls ------------------------------------------------------------

  private fillDrawer(): void {
    this.drawer.innerHTML = CHAPTERS.map(
      ({ heading, chapters }) =>
        `${heading ? `<h3>${bi(heading)}</h3>` : ''}<ul>${chapters
          .map((c) => `<li><button type="button" data-page="${c.page}"><span>${bi(c.title)}</span><b>${c.page}</b></button></li>`)
          .join('')}</ul>`,
    ).join('');
  }

  private pickCurrent(): void {
    for (const [name, value] of [['voice-lang', this.lang], ['voice-kind', this.kind], ['voice-rate', String(this.rate)]]) {
      const input = this.dialog.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
      if (input) input.checked = true;
    }
  }

  private panel(name: 'chapters' | 'text', open?: boolean): void {
    const chapters = name === 'chapters';
    const el = chapters ? this.drawer : this.script;
    const button = $(`[data-room="${name}"]`, this.dialog);
    const show = open ?? button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(show));
    // The text is always there for screen readers; the button only brings it into view.
    if (chapters) el.hidden = !show;
    else el.classList.toggle('is-open', show);
    if (show) this.panel(chapters ? 'text' : 'chapters', false);
    if (show && chapters) (el.querySelector<HTMLElement>('[aria-current]') ?? $('button', el)).focus();
  }

  private get panelOpen(): boolean {
    return !this.drawer.hidden || this.script.classList.contains('is-open');
  }

  /** Controls fade while the narrator reads and nobody is touching anything. */
  private stir(): void {
    this.dialog.classList.remove('is-quiet');
    clearTimeout(this.quiet);
    this.quiet = window.setTimeout(() => {
      if (this.playing && !this.panelOpen && !this.dialog.querySelector('.narrator :focus-visible, .room-top :focus-visible')) this.dialog.classList.add('is-quiet');
    }, QUIET);
  }

  private bind(): void {
    const { dialog } = this;
    closable(dialog);
    dialog.tabIndex = -1;
    dialog.addEventListener('close', () => {
      this.hold();
      this.panel('chapters', false);
      this.panel('text', false);
      document.body.append($('.ink'), document.querySelector('.pen')!);
    });
    dialog.addEventListener('cancel', (e) => {
      if (!this.panelOpen) return;
      e.preventDefault();
      this.panel('chapters', false);
      this.panel('text', false);
    });
    for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin'] as const) dialog.addEventListener(e, () => this.stir());
    dialog.addEventListener('click', (e) => {
      const target = e.target as Element;
      const act = target.closest<HTMLElement>('[data-room]')?.dataset.room;
      const page = Number(target.closest<HTMLElement>('[data-page]')?.dataset.page);
      const line = target.closest('.idiom') ? undefined : target.closest<HTMLElement>('[data-line]')?.dataset.line;
      if (act === 'play') this.toggle();
      if (act === 'stop') {
        this.hold();
        this.line = 0;
        this.book?.mark([]);
        $$('.is-read', this.script).forEach((p) => p.classList.remove('is-read'));
      }
      if (act === 'prev') this.show(this.step(-1), true);
      if (act === 'next') this.show(this.step(1), true);
      if (act === 'in') this.book?.zoomBy(1.45);
      if (act === 'out') this.book?.zoomBy(1 / 1.45);
      if (act === 'chapters' || act === 'text') this.panel(act);
      if (page) {
        this.panel('chapters', false);
        this.show(page, true);
      }
      if (line) {
        this.line = Number(line);
        void this.play();
      }
      // After a mouse click the keys go back to the book, so space always plays.
      if ((e as MouseEvent).detail > 0 && act !== 'chapters') dialog.focus();
    });
    dialog.addEventListener('change', (e) => {
      const { name, value } = e.target as HTMLInputElement;
      if (name === 'voice-lang') this.setLang(value as Lang);
      if (name === 'voice-kind') this.kind = value as Kind;
      if (name === 'voice-rate') this.rate = Number(value);
      this.tellVoice();
      this.restart();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as Element;
      const field = target.matches('input');
      if (e.key === ' ' && !field && !target.matches('button, .idiom')) {
        e.preventDefault();
        this.toggle();
      }
      if (field) return;
      if (e.key === 'ArrowRight') this.show(this.step(1), true);
      if (e.key === 'ArrowLeft') this.show(this.step(-1), true);
      if (e.key === '+' || e.key === '=') this.book?.zoomBy(1.45);
      if (e.key === '-') this.book?.zoomBy(1 / 1.45);
    });
    // A page left in the background would go on talking.
    addEventListener('pagehide', () => this.narrator.stop());
    addEventListener('resize', () => dialog.open && requestAnimationFrame(() => {
      this.label();
      void this.load();
    }));
    relabel(dialog);
  }
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
