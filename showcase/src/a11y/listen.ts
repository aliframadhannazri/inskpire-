import { Narrator, pieces } from '../room/Narrator';
import { get, watch } from '../state/store';
import type { Bilingual } from '../types';
import { $, $$ } from '../ui/dom';
import { bi, relabel, t } from '../ui/i18n';
import { notice } from './cues';
import { isStill } from './prefs';
import { giveWay, sounding } from './sound';

const RATES = [0.8, 1, 1.25];
const SPEED = 'inkspire-speed';
let rate = 1;
try {
  const saved = Number(localStorage.getItem(SPEED));
  if (RATES.includes(saved)) rate = saved;
} catch {
  // Private browsing.
}

/** One voice for every bar on the page, made the first time somebody listens. */
let voice: Narrator | null = null;
let current: ListenBar | null = null;

/** The words of a block in the language on screen, without the other language or anything decorative. */
const words = (el: Element): string => {
  const lang = get('lang');
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll(`[lang]:not([lang="${lang}"]), [aria-hidden="true"], svg`).forEach((n) => n.remove());
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
};

/**
 * "Listen" at the top of an article. Reads its headings and paragraphs with a
 * voice on the reader's own device and marks each one as it goes.
 */
class ListenBar {
  private readonly blocks: HTMLElement[];
  private readonly go: HTMLButtonElement;
  private readonly end: HTMLButtonElement;
  private readonly note: HTMLElement;
  private block = 0;
  private piece = 0;
  private run = 0;
  private playing = false;

  constructor(article: HTMLElement, place: Element, before: Element | null) {
    this.blocks = $$(article.dataset.listen || 'h2, h3, p', article);
    const el = document.createElement('div');
    el.className = 'listenbar';
    el.setAttribute('role', 'group');
    el.dataset.labelMs = 'Dengar artikel';
    el.dataset.labelEn = 'Listen to the article';
    const name = `rate-${article.id}`;
    el.innerHTML = `
      <button type="button" class="listenbar-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5l11 7-11 7z"/><path class="i-pause" d="M8 5v14M16 5v14"/></svg><span></span></button>
      <button type="button" class="listenbar-end" data-label-ms="Henti" data-label-en="Stop" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg></button>
      <fieldset class="pick"><legend>${bi({ ms: 'Kelajuan', en: 'Speed' })}</legend>${RATES.map((r) => `<label><input type="radio" name="${name}" value="${r}"><span>${r === 1 ? '1.0' : r}x</span></label>`).join('')}</fieldset>
      <p class="listenbar-note" role="status"></p>`;
    place.insertBefore(el, before);
    this.go = $('.listenbar-go', el);
    this.end = $('.listenbar-end', el);
    this.note = $('.listenbar-note', el);
    this.go.addEventListener('click', () => (this.playing ? this.pause() : void this.play()));
    this.end.addEventListener('click', () => {
      this.stop();
      this.go.focus();
    });
    el.addEventListener('change', (e) => {
      rate = Number((e.target as HTMLInputElement).value);
      try {
        localStorage.setItem(SPEED, String(rate));
      } catch {
        // Private browsing.
      }
      ListenBar.speed();
      if (this.playing) void this.play();
    });
    relabel(el);
    this.label();
  }

  static speed(): void {
    for (const input of $$<HTMLInputElement>('.listenbar input')) input.checked = Number(input.value) === rate;
  }

  /** Keeps its place, so play carries on from the same sentence. */
  pause(): void {
    this.run++;
    if (this.playing) voice?.stop();
    this.playing = false;
    this.label();
  }

  stop(): void {
    this.pause();
    this.block = this.piece = 0;
    this.light(null);
    this.end.disabled = true;
    this.note.textContent = '';
  }

  /** The language changed: the same paragraph again, in the other one. */
  turn(): void {
    this.piece = 0;
    this.label();
    if (this.playing) void this.play();
  }

  private async play(): Promise<void> {
    voice ??= new Narrator();
    if (current !== this) current?.stop();
    current = this;
    if (!voice.available) return this.fail({ ms: 'Pelayar ini tidak mempunyai suara. Cuba Edge, Chrome atau Safari.', en: 'This browser has no voices. Try Edge, Chrome or Safari.' });
    const mine = ++this.run;
    voice.stop();
    const begun = this.playing;
    this.playing = true;
    this.end.disabled = false;
    this.label();
    await voice.ready();
    if (mine !== this.run) return;
    this.tell();
    if (!begun) sounding('listen', { ms: 'Suara: Artikel sedang dibacakan', en: 'Voice: The article is being read aloud' });
    for (; this.block < this.blocks.length; this.block++, this.piece = 0) {
      const block = this.blocks[this.block];
      const parts = pieces(words(block));
      if (!parts.some((p) => p.trim())) continue;
      this.light(block);
      for (; this.piece < parts.length; this.piece++) {
        const done = await voice.say(parts[this.piece], get('lang'), 'female', rate);
        if (mine !== this.run) return;
        if (!done) return this.fail({ ms: 'Suara pada peranti ini terhenti. Tekan Dengar untuk cuba semula.', en: 'The voice on this device stopped. Press Listen to try again.' });
      }
    }
    this.stop();
  }

  private fail(text: Bilingual): void {
    this.pause();
    this.note.innerHTML = bi(text);
    notice(text);
  }

  private light(block: HTMLElement | null): void {
    this.blocks.forEach((b) => b.classList.toggle('is-heard', b === block));
    if (!block) return;
    // One of three beats in a pinned house: bring it on first.
    const beat = block.closest('.beat:not(.on)');
    if (beat && !document.documentElement.classList.contains('flat')) {
      const all = [...(beat.parentElement?.children ?? [])];
      beat.closest('.house')?.querySelectorAll<HTMLButtonElement>('.beat-nav button')[all.indexOf(beat)]?.click();
    } else {
      const { top, bottom } = block.getBoundingClientRect();
      if (top < 90 || bottom > innerHeight - 40) block.scrollIntoView({ block: 'center', behavior: isStill() ? 'instant' : 'smooth' });
    }
    dispatchEvent(new CustomEvent('inkspire:reading', { detail: block }));
  }

  /** Honest about the voice, which depends on the reader's device. */
  private tell(): void {
    if (!voice) return;
    const lang = get('lang');
    const { voice: found, neighbour } = voice.choose(lang, 'female');
    if (found && !neighbour) this.note.textContent = '';
    else if (found) this.note.innerHTML = bi({ ms: 'Tiada suara Melayu pada peranti ini, jadi suara Indonesia digunakan.', en: 'This device has no Malay voice, so an Indonesian one is used.' });
    else if (lang === 'ms') this.note.innerHTML = bi({ ms: 'Tiada suara Melayu pada peranti ini. Suara biasa peranti digunakan, jadi sebutannya mungkin kurang tepat.', en: 'This device has no Malay voice. Its standard voice is used, so the pronunciation may be off.' });
  }

  private label(): void {
    this.go.classList.toggle('is-on', this.playing);
    const text = this.playing ? { ms: 'Jeda', en: 'Pause' } : this.block || this.piece ? { ms: 'Sambung', en: 'Resume' } : { ms: 'Dengar Artikel', en: 'Listen' };
    $('span', this.go).innerHTML = bi(text);
    this.go.setAttribute('aria-label', t(text));
  }
}

/** Every element marked data-listen gets a bar. Its value picks what is read; the bar goes in .listen-here or at the top. */
export const initListen = (): void => {
  const bars = $$('[data-listen]').map((article) => {
    const place = article.querySelector('.listen-here') ?? article;
    return new ListenBar(article, place, place.firstElementChild);
  });
  ListenBar.speed();
  giveWay('listen', () => current?.pause());
  watch('lang', () => bars.forEach((b) => b.turn()));
  addEventListener('pagehide', () => current?.stop());
};
