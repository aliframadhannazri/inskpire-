import type { Lang } from '../types';

export type Kind = 'male' | 'female';

/** Names used by the voices that ship with Windows, Edge, Chrome, Android, macOS and iOS. */
const MALE = /\b(osman|ardi|andika|rizwan|guy|ryan|george|david|mark|daniel|alex|fred|james|william|brian|andrew|christopher|eric|roger|steffan|thomas|aaron|arthur|gordon|rishi|oliver|evan|nathan|reed|rocko|male)\b/i;
const FEMALE = /\b(yasmin|amira|gadis|damayanti|aria|jenny|zira|samantha|sonia|libby|susan|hazel|karen|moira|tessa|emma|ava|michelle|catherine|martha|nicky|linda|heera|allison|serena|joelle|noelle|zoe|kate|fiona|female|google us english|google bahasa indonesia)\b/i;
const CLEAR = /natural|neural|premium|enhanced|online|siri/i;

export interface Choice {
  voice: SpeechSynthesisVoice | null;
  /** The device has a voice of the kind that was asked for. */
  exact: boolean;
  /** Malay is being read by an Indonesian voice. */
  neighbour: boolean;
  pitch: number;
}

/**
 * Reads paragraphs aloud with the voices already on the reader's device, and
 * says where it has got to so the page can follow.
 */
export class Narrator {
  private voices: SpeechSynthesisVoice[] = [];
  private readonly synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null;
  /** Bumped by every stop, so callbacks from an older reading are ignored. */
  private run = 0;
  /** Kept here because some browsers drop an utterance nobody holds, and its end event with it. */
  private speaking: SpeechSynthesisUtterance | null = null;
  onvoices: () => void = () => undefined;

  constructor() {
    if (!this.synth) return;
    const load = (): void => {
      this.voices = this.synth?.getVoices() ?? [];
      this.onvoices();
    };
    load();
    this.synth.addEventListener?.('voiceschanged', load);
  }

  get available(): boolean {
    return this.synth !== null;
  }

  /** Chrome fills its list of voices a moment after it is first asked. */
  async ready(): Promise<void> {
    if (!this.synth || this.voices.length) return;
    await new Promise<void>((resolve) => {
      const wait = window.setTimeout(resolve, 600);
      this.synth?.addEventListener?.('voiceschanged', () => (clearTimeout(wait), resolve()), { once: true });
    });
    this.voices = this.synth.getVoices();
  }

  choose(lang: Lang, kind: Kind): Choice {
    const speaks = (code: string) => this.voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(code));
    let pool = speaks(lang === 'ms' ? 'ms' : 'en');
    const neighbour = lang === 'ms' && pool.length === 0;
    // Indonesian is close enough to follow; an English voice reading Malay is not.
    if (neighbour) pool = speaks('id');
    const wanted = kind === 'male' ? MALE : FEMALE;
    const other = kind === 'male' ? FEMALE : MALE;
    const is = (v: SpeechSynthesisVoice) => wanted.test(v.name) && !(kind === 'male' && /female/i.test(v.name));
    const score = (v: SpeechSynthesisVoice) =>
      (is(v) ? 8 : other.test(v.name) ? 0 : 2) + (CLEAR.test(v.name) ? 3 : 0) + (/en-(gb|us|au|my|sg)/i.test(v.lang) ? 1 : 0);
    const voice = [...pool].sort((a, b) => score(b) - score(a))[0] ?? null;
    const exact = voice !== null && is(voice);
    // Without the right voice, the nearest one is pitched towards it.
    const pitch = exact ? (kind === 'male' ? 0.94 : 1) : kind === 'male' ? 0.7 : 1.15;
    return { voice, exact, neighbour: neighbour && voice !== null, pitch };
  }

  /** Reads one paragraph. Resolves true when it was read to the end, false when it was stopped. */
  async say(text: string, lang: Lang, kind: Kind, rate: number): Promise<boolean> {
    const { synth } = this;
    if (!synth) return false;
    this.stop();
    const mine = this.run;
    const { voice, pitch } = this.choose(lang, kind);
    for (const part of pieces(text)) {
      const ok = await new Promise<boolean>((resolve) => {
        const u = new SpeechSynthesisUtterance(part);
        u.voice = voice;
        u.lang = voice?.lang ?? (lang === 'ms' ? 'ms-MY' : 'en-GB');
        u.rate = rate;
        u.pitch = pitch;
        u.onend = () => resolve(true);
        u.onerror = () => resolve(false);
        this.speaking = u;
        synth.speak(u);
      });
      if (!ok || mine !== this.run) return false;
    }
    return true;
  }

  stop(): void {
    this.run++;
    if (this.speaking) this.speaking.onend = this.speaking.onerror = null;
    this.speaking = null;
    this.synth?.cancel();
  }
}

/** Some browsers cut a voice off after fifteen seconds, so long paragraphs go sentence by sentence. */
export const pieces = (text: string): string[] => {
  const out: string[] = [];
  for (const sentence of text.match(/[^.!?…]+[.!?…]*[”’"')]*\s*/g) ?? [text]) {
    const last = out.length - 1;
    if (last >= 0 && out[last].length + sentence.length < 180) out[last] += sentence;
    else out.push(sentence);
  }
  return out;
};
