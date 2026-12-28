import * as Speech from 'expo-speech';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Reads a story aloud with the device's own text-to-speech voice (the browser's Web Speech
// voices on the web, the phone's voices on iOS/Android). No account or API key needed.
// Text is spoken one sentence at a time so pause, speed changes and progress stay accurate.

export const SPEEDS = [1, 1.25, 1.5] as const;

export const VOICE_STYLES = {
  warm: {
    label: ['Warm Storyteller', 'Pencerita Mesra'],
    pitch: 0.92,
    rate: 0.92,
    prefer: ['Yasmin', 'Amira', 'Google Bahasa Indonesia', 'Gadis', 'Damayanti', 'Female'],
    lang: 'ms-MY',
  },
  clear: {
    label: ['Clear Narrator', 'Narator Jelas'],
    pitch: 1.0,
    rate: 1.0,
    prefer: ['Osman', 'Google Bahasa Indonesia', 'Ardi', 'Andika', 'Male'],
    lang: 'ms-MY',
  },
} as const;
export type VoiceStyle = keyof typeof VOICE_STYLES;

export type Chunk = { para: number; text: string };

/** Splits paragraphs into sentences, remembering which paragraph each came from. */
export function toChunks(paragraphs: string[]): Chunk[] {
  const out: Chunk[] = [];
  paragraphs.forEach((p, para) => {
    const parts = p.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [p];
    parts.map((t) => t.trim()).filter(Boolean).forEach((text) => out.push({ para, text }));
  });
  return out;
}

let voicesCache: Speech.Voice[] | null = null;
async function voices(): Promise<Speech.Voice[]> {
  if (voicesCache?.length) return voicesCache;
  for (let i = 0; i < 6; i++) {
    try {
      const v = await Speech.getAvailableVoicesAsync();
      if (v.length) return (voicesCache = v);
    } catch {}
    await new Promise((r) => setTimeout(r, 250)); // browsers load voices a moment after start
  }
  return [];
}

// The stories are in Bahasa Melayu, so a Malay voice is used first, then Indonesian
// (close enough to read BM well), and only then whatever English voice the device has.
async function pickVoice(style: VoiceStyle): Promise<string | undefined> {
  const list = await voices();
  const s = VOICE_STYLES[style];
  for (const prefix of ['ms', 'id', 'en']) {
    const all = list.filter((v) => v.language?.toLowerCase().startsWith(prefix));
    if (!all.length) continue;
    for (const name of s.prefer) {
      const hit = all.find((v) => v.name?.includes(name));
      if (hit) return hit.identifier;
    }
    return all[0].identifier;
  }
  return undefined;
}

export type NarratorStatus = 'idle' | 'playing' | 'paused' | 'done';

export function useNarrator(paragraphs: string[]) {
  const chunks = useMemo(() => toChunks(paragraphs), [paragraphs]);
  const totalChars = useMemo(() => chunks.reduce((n, c) => n + c.text.length, 0), [chunks]);

  const [status, setStatus] = useState<NarratorStatus>('idle');
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [style, setStyle] = useState<VoiceStyle>('warm');
  const [error, setError] = useState<string | null>(null);

  // Live values for callbacks.
  const gen = useRef(0);
  const pos = useRef({ index: 0, offset: 0 });
  const opts = useRef({ speed, style });
  opts.current = { speed, style };

  const speakFrom = useCallback(
    async (i: number, from: number) => {
      const g = ++gen.current;
      await Speech.stop();
      if (g !== gen.current) return;
      if (i >= chunks.length) {
        setStatus('done');
        setIndex(chunks.length);
        setOffset(0);
        pos.current = { index: chunks.length, offset: 0 };
        return;
      }
      pos.current = { index: i, offset: from };
      setIndex(i);
      setOffset(from);
      setStatus('playing');
      const { speed: sp, style: st } = opts.current;
      const v = VOICE_STYLES[st];
      const text = chunks[i].text.slice(from);
      Speech.speak(text, {
        voice: await pickVoice(st),
        language: v.lang,
        pitch: v.pitch,
        rate: v.rate * sp,
        onBoundary: (ev: { charIndex: number }) => {
          if (g !== gen.current) return;
          const o = from + (ev?.charIndex ?? 0);
          pos.current = { index: i, offset: o };
          setOffset(o);
        },
        onDone: () => {
          if (g === gen.current) speakFrom(i + 1, 0);
        },
        onError: () => {
          if (g !== gen.current) return;
          setError('voice');
          setStatus('paused');
        },
      });
    },
    [chunks],
  );

  const play = useCallback(() => {
    setError(null);
    const { index: i, offset: o } = pos.current;
    if (status === 'done' || i >= chunks.length) speakFrom(0, 0);
    else speakFrom(i, o);
  }, [chunks.length, speakFrom, status]);

  const pause = useCallback(() => {
    gen.current++;
    Speech.stop();
    setStatus('paused');
  }, []);

  const restart = useCallback(() => speakFrom(0, 0), [speakFrom]);

  // Changing speed or voice while playing picks up from the current word.
  useEffect(() => {
    if (status === 'playing') speakFrom(pos.current.index, pos.current.offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed, style]);

  // Stop talking when the reader leaves the article.
  useEffect(
    () => () => {
      gen.current++;
      Speech.stop();
    },
    [],
  );

  const doneChars = chunks.slice(0, index).reduce((n, c) => n + c.text.length, 0) + offset;
  const progress = status === 'done' ? 1 : totalChars ? Math.min(1, doneChars / totalChars) : 0;
  // ~15 characters a second at 1x is a comfortable reading voice.
  const secondsLeft = Math.round(((totalChars - doneChars) / 15) / (speed * VOICE_STYLES[style].rate));

  return {
    status,
    play,
    pause,
    restart,
    speed,
    setSpeed,
    style,
    setStyle,
    progress,
    secondsLeft: Math.max(0, secondsLeft),
    /** Paragraph being read right now, or -1. */
    currentPara: status === 'playing' || status === 'paused' ? chunks[index]?.para ?? -1 : -1,
    error,
  };
}
