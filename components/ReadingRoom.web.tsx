import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReadingRoomProps } from './ReadingRoom';
import { colors, fonts, palette } from '@/constants/theme';
import { Narrator, type Kind } from '@/lib/bookVoice';
import { CHAPTERS } from '@/lib/chapters';
import { useLang, type Lang } from '@/lib/i18n';
import narration from '@/lib/narration.json';
import type { Book, Box } from '@/lib/three';
import { assetUrl, hasWebGL } from '@/lib/web3d';

// The website's reading room (showcase/src/room): the issue as a 3D book you turn by hand, and a
// narrator who reads it aloud with the device's own voices, marks the paragraph and turns the page.
//
// "place" below is a page's position in this book, from 1. The number shown to the reader is always
// the printed one, which runs ahead because the app leaves some pages out (lib/siratPages.ts).

export const canOpenRoom = hasWebGL;

type Paragraph = { ms: string; en: string; at: Box[] };
type Line = Paragraph & { place: number };
type Voice = { lang: Lang; kind: Kind; rate: number };

const WORDS = narration as unknown as Record<string, Paragraph[]>;
const PLACE_KEY = 'inkspire-reading-place';
const RATES = [0.85, 1, 1.25];
/** Long enough for a page to turn and settle. */
const TURNING = 1100;
const QUIET = 3500;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function savedPage(): number {
  try {
    return Number(localStorage.getItem(PLACE_KEY)) || 1;
  } catch {
    return 1;
  }
}

export function ReadingRoom({ pages, mark, onClose, onFail }: ReadingRoomProps) {
  const { t, lang: appLang } = useLang();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const narrow = width < 900;

  const canvas = useRef<HTMLCanvasElement>(null);
  const book = useRef<Book | null>(null);
  const [narrator] = useState(() => new Narrator());
  const [ready, setReady] = useState(false);
  /** Places the reader can see: one on a phone, two on a wide screen. */
  const [seen, setSeen] = useState<number[]>([1]);
  const [zoom, setZoom] = useState(1);
  const [panel, setPanel] = useState<'chapters' | 'text' | null>(null);
  const [playing, setPlaying] = useState(false);
  const [reading, setReading] = useState(-1);
  const [voice, setVoice] = useState<Voice>({ lang: appLang, kind: 'female', rate: 1 });
  const [voices, setVoices] = useState(0);
  const [problem, setProblem] = useState<'none' | 'stopped' | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [hint, setHint] = useState(true);

  const linesOf = useCallback(
    (places: number[]): Line[] => places.flatMap((place) => (WORDS[String(pages[place - 1]?.page)] ?? []).map((p) => ({ ...p, place }))),
    [pages],
  );
  const lines = useMemo(() => linesOf(seen), [linesOf, seen]);

  // What the narrator needs between renders. `run` is bumped by every stop, so an older reading ends itself.
  const now = useRef({ run: 0, line: 0, playing: false, voice });

  const follow = useCallback(() => {
    if (!book.current) return;
    const places = book.current.showing;
    setSeen((was) => (was.join() === places.join() ? was : places));
    try {
      localStorage.setItem(PLACE_KEY, String(pages[places[0] - 1].page));
    } catch {
      // Private browsing: the place simply isn't kept.
    }
  }, [pages]);

  /** Pauses, keeping the paragraph so that play starts it again. */
  const hold = useCallback(() => {
    now.current.run++;
    now.current.playing = false;
    narrator.stop();
    book.current?.mark([]);
    setPlaying(false);
  }, [narrator]);

  const play = useCallback(
    async (after = 0) => {
      if (!narrator.available) return setProblem('none');
      narrator.stop();
      const mine = ++now.current.run;
      now.current.playing = true;
      setPlaying(true);
      setProblem(null);
      if (after) await wait(after);
      while (mine === now.current.run && book.current) {
        const all = linesOf(book.current.showing);
        for (; now.current.line < all.length; now.current.line++) {
          const l = all[now.current.line];
          setReading(now.current.line);
          book.current?.mark(l.at.map((at) => ({ page: l.place, at })));
          const v = now.current.voice;
          const done = await narrator.say(l[v.lang], v.lang, v.kind, v.rate);
          if (mine !== now.current.run) return;
          if (!done) {
            hold();
            return setProblem('stopped');
          }
        }
        const showing = book.current?.showing ?? [];
        if (!book.current || showing[showing.length - 1] >= pages.length) {
          now.current.line = 0;
          return hold();
        }
        // This page is finished: turn over and carry on.
        now.current.line = 0;
        book.current.go(book.current.step(1));
        follow();
        setReading(-1);
        await wait(TURNING);
      }
    },
    [follow, hold, linesOf, narrator, pages.length],
  );

  /** Shows a page. When someone turned it themselves, the narrator picks up from there. */
  const show = useCallback(
    (place: number, instant = false) => {
      const was = now.current.playing;
      hold();
      now.current.line = 0;
      setReading(-1);
      setHint(false);
      book.current?.go(place, instant);
      follow();
      if (was) void play(TURNING);
    },
    [follow, hold, play],
  );
  const turn = useCallback((by: 1 | -1) => book.current && show(book.current.step(by)), [show]);
  const toggle = useCallback(() => (now.current.playing ? hold() : void play()), [hold, play]);

  const live = useRef({ show, follow, onFail });
  useEffect(() => {
    live.current = { show, follow, onFail };
  });

  // Bind the book, draw it, and put everything away when the reader leaves.
  useEffect(() => {
    let gone = false;
    let id = 0;
    const state = now.current;
    (async () => {
      const three = await import('@/lib/three');
      if (gone || !canvas.current) return;
      const made = new three.Book(
        canvas.current,
        pages.map((p) => assetUrl(p.source as number)),
      );
      book.current = made;
      made.onturn = (place) => live.current.show(place);
      made.onzoom = setZoom;
      made.onlayout = () => live.current.follow();
      const at = pages.findIndex((p) => p.page === savedPage());
      made.enter();
      made.go(at + 1 || 1, true);
      live.current.follow();
      setReady(true);
      let last = performance.now();
      const draw = (time: number) => {
        id = requestAnimationFrame(draw);
        made.frame(Math.min((time - last) / 1000, 0.05));
        last = time;
      };
      id = requestAnimationFrame(draw);
    })().catch((error) => {
      if (gone) return;
      console.warn('The reading room shows flat pages here.', error);
      live.current.onFail();
    });
    return () => {
      gone = true;
      state.run++;
      state.playing = false;
      narrator.stop();
      cancelAnimationFrame(id);
      book.current?.dispose();
      book.current = null;
    };
  }, [narrator, pages]);

  // The browser's voices arrive a moment late, and a page in the background would go on talking.
  useEffect(() => {
    narrator.onvoices = () => setVoices((n) => n + 1);
    const stop = () => hold();
    window.addEventListener('pagehide', stop);
    return () => {
      narrator.onvoices = () => undefined;
      window.removeEventListener('pagehide', stop);
    };
  }, [hold, narrator]);

  const choose = (change: Partial<Voice>) => {
    const next = { ...voice, ...change };
    now.current.voice = next;
    setVoice(next);
    if (now.current.playing) void play();
  };

  // Controls fade while the narrator reads and nobody is touching anything.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stir = useCallback(() => {
    setQuiet(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => now.current.playing && setQuiet(true), QUIET);
  }, []);
  useEffect(() => {
    if (playing) timer.current = setTimeout(() => setQuiet(true), QUIET);
    return () => clearTimeout(timer.current);
  }, [playing]);
  useEffect(() => {
    const id = setTimeout(() => setHint(false), 7000);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      stir();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onButton = (e.target as Element | null)?.closest?.('button, [role="button"], [role="radio"]');
      if (e.key === ' ' && !onButton) {
        e.preventDefault();
        toggle();
      } else if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'ArrowLeft') turn(-1);
      else if (e.key === '+' || e.key === '=') book.current?.zoomBy(1.45);
      else if (e.key === '-') book.current?.zoomBy(1 / 1.45);
      else if (e.key === 'Escape') {
        if (panel) setPanel(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose, panel, stir, toggle, turn]);

  // ---- words

  const printed = seen.map((p) => pages[p - 1].page);
  const lastPage = pages[pages.length - 1].page;
  const where =
    printed.length > 1
      ? t(`Pages ${printed[0]} and ${printed[1]} / ${lastPage}`, `Halaman ${printed[0]} dan ${printed[1]} / ${lastPage}`)
      : t(`Page ${printed[0]} / ${lastPage}`, `Halaman ${printed[0]} / ${lastPage}`);

  /** Honest about which voice will be heard: it depends on the reader's device. */
  const note = useMemo(() => {
    if (problem === 'none' || !narrator.available)
      return t('This browser has no voices. Open the app in Edge, Chrome or Safari to listen.', 'Pelayar ini tidak mempunyai suara. Buka aplikasi ini dalam Edge, Chrome atau Safari untuk mendengar.');
    if (problem === 'stopped') return t('The voice on this device stopped. Press play to try again.', 'Suara pada peranti ini terhenti. Tekan main untuk cuba semula.');
    const { voice: v, exact, neighbour } = narrator.choose(voice.lang, voice.kind);
    if (!v)
      return voice.lang === 'ms'
        ? t('This device has no Malay voice yet. Edge on a computer has both.', 'Peranti ini belum ada suara bahasa Melayu. Edge pada komputer mempunyai kedua-dua suara.')
        : t('Your device’s standard voice will be used.', 'Suara biasa peranti anda akan digunakan.');
    const name = v.name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s*(Online|\().*$/, '');
    if (neighbour)
      return t(`Voice: ${name}. This device has no Malay voice, so an Indonesian one is used.`, `Suara ${name}. Tiada suara Melayu pada peranti ini, jadi suara Indonesia digunakan.`);
    if (!exact) return t(`Voice: ${name}, with its pitch adjusted.`, `Suara ${name}, dilaraskan nadanya.`);
    return t(`Voice: ${name}`, `Suara ${name}`);
    // `voices` changes when the browser's list arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrator, problem, t, voice, voices]);

  const fade = { opacity: quiet && playing && !panel ? 0 : 1, transitionProperty: 'opacity', transitionDuration: '600ms' } as object;
  const [bar, setBar] = useState(0);
  const top = insets.top + 10;
  const bottom = Math.max(insets.bottom, 12);
  useEffect(() => {
    if (!book.current || !bar) return;
    book.current.clear.top = top + 54;
    book.current.clear.bottom = bar + bottom + 12;
  }, [bar, bottom, ready, top]);

  const current = CHAPTERS.flatMap((g) => g.chapters).reduce((best, c) => (c.page <= printed[printed.length - 1] && c.page > best ? c.page : best), 0);

  return (
    <View
      onPointerDown={stir}
      onPointerMove={stir}
      accessibilityLabel={t('SIRAT Issue 01 reading room', 'Bilik Baca SIRAT Isu 01')}
      style={
        {
          flex: 1,
          overflow: 'hidden',
          backgroundColor: palette.ink,
          backgroundImage: `radial-gradient(90vmax 70vmax at 50% 44%, ${palette.burgundy}, #1D0206 46%, ${palette.ink} 82%)`,
        } as object
      }>
      <canvas ref={canvas} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none' }} />

      {!!mark && (
        <Text pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '48%', color: 'rgba(90,20,20,0.28)', fontFamily: fonts.sans, fontSize: 12 }}>
          {t(`Licensed to ${mark}`, `Dilesenkan kepada ${mark}`)}
        </Text>
      )}

      {/* Top: chapters, text, zoom, leave. */}
      <View pointerEvents="box-none" style={[{ position: 'absolute', top, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }, fade]}>
        <TextButton title={t('Chapters', 'Bab')} on={panel === 'chapters'} onPress={() => setPanel(panel === 'chapters' ? null : 'chapters')} />
        <TextButton title={t('Text', 'Teks')} on={panel === 'text'} onPress={() => setPanel(panel === 'text' ? null : 'text')} />
        <View pointerEvents="none" style={{ flex: 1 }} />
        <Round icon="remove" label={t('Zoom out', 'Zum keluar')} disabled={zoom <= 1} onPress={() => book.current?.zoomBy(1 / 1.45)} />
        <Round icon="add" label={t('Zoom in', 'Zum masuk')} onPress={() => book.current?.zoomBy(1.45)} />
        <Round icon="close" label={t('Leave the reading room', 'Keluar dari bilik baca')} onPress={onClose} />
      </View>

      {hint && ready && !panel && !!bar && (
        <Text
          pointerEvents="none"
          style={{
            position: 'absolute',
            alignSelf: 'center',
            bottom: bar + bottom + 14,
            paddingVertical: 8,
            paddingHorizontal: 18,
            borderRadius: 20,
            overflow: 'hidden',
            backgroundColor: 'rgba(9,9,11,0.86)',
            color: colors.parchment,
            fontFamily: fonts.sansMedium,
            fontSize: 14,
          }}>
          {t('Drag a page corner to turn it', 'Tarik hujung halaman untuk menyelak')}
        </Text>
      )}

      {/* Bottom: the narrator. */}
      <View
        role="group"
        accessibilityLabel={t('Audiobook narrator', 'Pencerita buku audio')}
        onLayout={(e) => setBar(e.nativeEvent.layout.height)}
        style={[
          {
            position: 'absolute',
            bottom,
            alignSelf: 'center',
            width: narrow ? width - 20 : undefined,
            maxWidth: narrow ? 560 : undefined,
            flexDirection: narrow ? 'column' : 'row',
            alignItems: narrow ? 'stretch' : 'center',
            columnGap: 22,
            rowGap: 2,
            paddingHorizontal: 14,
            paddingVertical: 10,
            backgroundColor: palette.ink,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.2)',
            borderRadius: 22,
          },
          fade,
        ]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Round icon="chevron_left" label={t('Previous page', 'Halaman sebelum')} disabled={seen[0] <= 1} onPress={() => turn(-1)} />
          <Round
            icon={playing ? 'pause' : 'play_arrow'}
            big
            label={playing ? t('Pause the narrator', 'Jeda pencerita') : t('Listen to these pages', 'Dengar halaman ini')}
            onPress={toggle}
          />
          <Round icon="chevron_right" label={t('Next page', 'Halaman seterusnya')} disabled={seen[seen.length - 1] >= pages.length} onPress={() => turn(1)} />
          <Text
            accessibilityLiveRegion={playing ? 'none' : 'polite'}
            style={{ marginLeft: narrow ? 'auto' : 8, fontFamily: fonts.sansSemi, fontSize: 14, color: colors.parchment }}>
            {where}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', columnGap: narrow ? 4 : 22 }}>
          <Pick label={t('Language', 'Bahasa')} value={voice.lang} options={[['ms', 'BM'], ['en', 'EN']]} onPick={(lang) => choose({ lang })} />
          <Pick
            label={t('Voice', 'Suara')}
            value={voice.kind}
            options={[['female', t('Female', 'Perempuan')], ['male', t('Male', 'Lelaki')]]}
            onPick={(kind) => choose({ kind })}
          />
          {!narrow && <Rate value={voice.rate} label={t('Speed', 'Kelajuan')} onPick={(rate) => choose({ rate })} />}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          {narrow && <Rate value={voice.rate} label={t('Speed', 'Kelajuan')} onPick={(rate) => choose({ rate })} />}
          <Text role="status" style={{ flexShrink: 1, maxWidth: narrow ? undefined : 230, textAlign: 'right', fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: colors.parchment, opacity: 0.85 }}>
            {note}
          </Text>
        </View>
      </View>

      {panel && (
        <Panel top={top + 54} bottom={bar + bottom + 10} narrow={narrow}>
          {panel === 'chapters'
            ? CHAPTERS.map((group, g) => (
                <View key={g}>
                  {group.heading && <Heading>{t(group.heading[0], group.heading[1])}</Heading>}
                  {group.chapters.map((c) => {
                    const on = c.page === current;
                    return (
                      <Pressable
                        key={c.page}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        onPress={() => {
                          setPanel(null);
                          show(pages.findIndex((p) => p.page === c.page) + 1);
                        }}
                        style={({ pressed }) => ({
                          minHeight: 44,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 16,
                          padding: 9,
                          borderBottomWidth: 1,
                          borderBottomColor: 'rgba(9,9,11,0.12)',
                          backgroundColor: on ? palette.crimson : pressed ? '#F3E9E7' : 'transparent',
                        })}>
                        <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 14, lineHeight: 19, color: on ? colors.parchment : palette.ink }}>{t(c.title[0], c.title[1])}</Text>
                        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 15, color: on ? colors.parchment : palette.ink }}>{c.page}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))
            : [
                voice.lang === 'en' && (
                  <Text key="note" style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.muted }}>
                    {t('An English translation for listening. The magazine is written in Malay.', 'Terjemahan Inggeris untuk didengar. Majalah ini ditulis dalam bahasa Melayu.')}
                  </Text>
                ),
                ...lines.map((l, i) => {
                  const on = i === reading;
                  return (
                    <View key={`${l.place}-${i}`}>
                      {l.place !== lines[i - 1]?.place && <Heading>{`${t('Page', 'Halaman')} ${pages[l.place - 1].page}`}</Heading>}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityHint={t('Listen from here', 'Dengar dari sini')}
                        onPress={() => {
                          now.current.line = i;
                          void play();
                        }}
                        style={{ paddingVertical: 9, paddingHorizontal: 12, marginHorizontal: -12, backgroundColor: on ? palette.crimson : 'transparent' }}>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: on ? colors.parchment : palette.ink }}>{l[voice.lang]}</Text>
                      </Pressable>
                    </View>
                  );
                }),
              ]}
        </Panel>
      )}
    </View>
  );
}

function Panel({ top, bottom, narrow, children }: { top: number; bottom: number; narrow: boolean; children: ReactNode }) {
  return (
    <ScrollView
      style={{ position: 'absolute', top, bottom, left: 12, right: narrow ? 12 : undefined, width: narrow ? undefined : 440, backgroundColor: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}
      contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 14, paddingBottom: 26 }}>
      {children}
    </ScrollView>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 18, color: palette.crimson, marginTop: 16, marginBottom: 6 }}>
      {children}
    </Text>
  );
}

const line = 'rgba(255,255,255,0.4)';
const glass = 'rgba(9,9,11,0.6)';

function TextButton({ title, on, onPress }: { title: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: on }}
      style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: line, backgroundColor: on ? colors.parchment : glass }}>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: on ? palette.ink : colors.parchment }}>{title}</Text>
    </Pressable>
  );
}

function Round({ icon, label, onPress, disabled, big }: { icon: string; label: string; onPress: () => void; disabled?: boolean; big?: boolean }) {
  const size = big ? 54 : 44;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: big ? palette.crimson : line,
        backgroundColor: big ? palette.crimson : glass,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : pressed ? 0.7 : 1,
      })}>
      <SymbolView name={{ web: icon, android: icon } as SymbolViewProps['name']} tintColor={colors.parchment} size={big ? 30 : 24} />
    </Pressable>
  );
}

function Pick<T extends string>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row' }}>
      {options.map(([v, title]) => {
        const on = v === value;
        return (
          <Pressable
            key={v}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onPick(v)}
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderBottomWidth: 2, borderBottomColor: on ? palette.red : 'transparent' }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: colors.parchment, opacity: on ? 1 : 0.72 }}>{title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Rate({ label, value, onPick }: { label: string; value: number; onPick: (rate: number) => void }) {
  return <Pick label={label} value={String(value)} options={RATES.map((r) => [String(r), `${r === 1 ? '1.0' : r}x`])} onPick={(r) => onPick(Number(r))} />;
}
