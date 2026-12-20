import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors, fonts, space } from '@/constants/theme';
import { SPEEDS, VOICE_STYLES, type VoiceStyle, useNarrator } from '@/lib/narrator';
import { rateStory, REACTION_TAGS, saveQuizScore, type MyRating, type Summary, type Verdict } from '@/lib/ratings';
import type { Prompt, QuizQuestion } from '@/lib/storyExtras';
import { Button, Gradient, Kicker } from './ui';

const faint = 'rgba(246,241,231,0.62)';
const goldLine = 'rgba(198,161,91,0.4)';

function Pill({ label, on, onPress, dark }: { label: string; on?: boolean; onPress: () => void; dark?: boolean }) {
  const fg = dark ? colors.parchment : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityState={{ selected: !!on }}
      style={({ pressed }) => ({
        borderWidth: 1,
        borderColor: on ? colors.gold : dark ? goldLine : colors.line,
        backgroundColor: on ? colors.gold : 'transparent',
        paddingVertical: 6,
        paddingHorizontal: 11,
        opacity: pressed ? 0.75 : 1,
      })}>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: on ? colors.plumDeep : fg }}>{label}</Text>
    </Pressable>
  );
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ── 1. Listen to story ─────────────────────────────────────────────

export function VoicePlayer({ narrator }: { narrator: ReturnType<typeof useNarrator> }) {
  const n = narrator;
  const playing = n.status === 'playing';
  return (
    <View style={{ backgroundColor: colors.plumDeep, padding: space.lg, borderWidth: 1, borderColor: goldLine, marginTop: space.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
        <Pressable
          accessibilityLabel={playing ? 'Pause story' : 'Listen to story'}
          onPress={playing ? n.pause : n.play}
          style={({ pressed }) => ({
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.gold,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}>
          <Text style={{ fontSize: playing ? 18 : 19, color: colors.plumDeep, marginLeft: playing ? 0 : 3, fontFamily: fonts.sansBold }}>
            {playing ? '❚❚' : '▶'}
          </Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Kicker color={colors.gold} style={{ marginBottom: 2 }}>
            AI voice · Listen to story
          </Kicker>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: faint }}>
            {n.status === 'idle'
              ? 'Tap play and we will read this story to you.'
              : n.status === 'done'
                ? 'Finished. Tap play to hear it again.'
                : `${playing ? 'Reading' : 'Paused'} · about ${mmss(n.secondsLeft)} left`}
          </Text>
          <View style={{ height: 3, backgroundColor: 'rgba(246,241,231,0.18)', marginTop: 10 }}>
            <View style={{ width: `${Math.round(n.progress * 100)}%`, height: 3, backgroundColor: colors.gold }} />
          </View>
        </View>
        {n.status !== 'idle' && (
          <Pressable accessibilityLabel="Start again" onPress={n.restart} hitSlop={8}>
            <Text style={{ fontSize: 18, color: colors.gold }}>↺</Text>
          </Pressable>
        )}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, marginTop: space.md }}>
        {SPEEDS.map((s) => (
          <Pill key={s} dark label={`${s}x`} on={n.speed === s} onPress={() => n.setSpeed(s)} />
        ))}
        <View style={{ width: 1, height: 20, backgroundColor: goldLine, marginHorizontal: 4 }} />
        {(Object.keys(VOICE_STYLES) as VoiceStyle[]).map((k) => (
          <Pill key={k} dark label={VOICE_STYLES[k].label} on={n.style === k} onPress={() => n.setStyle(k)} />
        ))}
      </View>
      {n.error && <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.gold, marginTop: space.sm }}>{n.error}</Text>}
    </View>
  );
}

// ── 2. Ask about this story ────────────────────────────────────────

const STOP = new Set('a an the is are was were do does did to of in on at for and or but why what how who when where this that it be with about i you me my your can'.split(' '));
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));

/** Finds the best ready answer or article passage for a typed question. */
function answerFor(question: string, prompts: Prompt[], paragraphs: string[]): string {
  const q = new Set(words(question));
  if (!q.size) return 'Try asking about the logic, the culture or where the belief comes from.';
  const score = (t: string) => words(t).filter((w) => q.has(w)).length;
  const sources = [
    ...prompts.map((p) => ({ text: p.answer, s: score(p.label + ' ' + p.answer) + 0.5 })),
    ...paragraphs.filter((p) => !p.startsWith('This is placeholder')).map((p) => ({ text: `From the article: “${p}”`, s: score(p) })),
  ].sort((a, b) => b.s - a.s);
  if (sources[0].s < 1)
    return 'I can only answer from this story for now, and I could not find that here. Try one of the suggested questions above.';
  return sources[0].text;
}

export function AskStory({ prompts, paragraphs }: { prompts: Prompt[]; paragraphs: string[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [chat, setChat] = useState<{ q: string; a: string }[]>([]);
  if (!prompts.length) return null;
  const ask = (question: string, answer?: string) => {
    if (!question.trim()) return;
    setChat((c) => [...c, { q: question, a: answer ?? answerFor(question, prompts, paragraphs) }]);
    setQ('');
  };
  return (
    <View style={{ borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, marginTop: space.md }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md, opacity: pressed ? 0.7 : 1 })}>
        <Text style={{ fontSize: 16, color: colors.gold }}>✦</Text>
        <Text style={{ flex: 1, fontFamily: fonts.sansSemi, fontSize: 14, color: colors.ink }}>Ask about this story</Text>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.plum }}>{open ? 'Close ▴' : 'Open ▾'}</Text>
      </Pressable>
      {open && (
        <View style={{ paddingHorizontal: space.lg, paddingBottom: space.lg }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {prompts.map((p) => (
              <Pill key={p.label} label={p.label} onPress={() => ask(p.label, p.answer)} />
            ))}
          </View>
          {chat.map((m, i) => (
            <View key={i} style={{ marginTop: space.lg }}>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.plum }}>You asked: {m.q}</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.ink, marginTop: 4 }}>{m.a}</Text>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.lg }}>
            <TextInput
              value={q}
              onChangeText={setQ}
              onSubmitEditing={() => ask(q)}
              placeholder="Ask a question about this story…"
              placeholderTextColor="#A39886"
              style={{ flex: 1, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.sans, fontSize: 14, color: colors.ink }}
            />
            <Button title="Ask" onPress={() => ask(q)} />
          </View>
          <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: space.sm }}>
            Answers come from this article only.
          </Text>
        </View>
      )}
    </View>
  );
}

// ── 3. Mistik atau Logik? quiz ─────────────────────────────────────

export function StoryQuiz({ storyId, questions }: { storyId: string; questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const score = picked.reduce<number>((n, p, i) => n + (p === questions[i].answer ? 1 : 0), 0);
  const finished = answered === questions.length;
  if (!questions.length) return null;

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return;
    const next = picked.map((p, i) => (i === qi ? oi : p));
    setPicked(next);
    if (next.every((p) => p !== null)) {
      const s = next.reduce<number>((n, p, i) => n + (p === questions[i].answer ? 1 : 0), 0);
      saveQuizScore(storyId, s, questions.length);
    }
  };

  const badge = score === questions.length ? 'Warisan Explorer' : score >= questions.length - 1 ? 'Penjaga Cerita' : 'Pencinta Warisan';

  return (
    <View style={{ marginTop: space.xxl }}>
      <Kicker>Quick quiz</Kicker>
      <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: colors.ink }}>Mistik atau Logik? Check</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.muted, marginTop: 4 }}>
        {questions.length} quick questions on what you just read.
      </Text>
      {questions.map((q, qi) => {
        const p = picked[qi];
        return (
          <View key={qi} style={{ marginTop: space.xl }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, lineHeight: 22, color: colors.ink }}>
              {qi + 1}. {q.q}
            </Text>
            <View style={{ gap: space.sm, marginTop: space.sm }}>
              {q.options.map((o, oi) => {
                const isRight = oi === q.answer;
                const show = p !== null;
                const bg = show && isRight ? '#E1ECE3' : show && p === oi ? '#F4DEDB' : colors.card;
                const border = show && isRight ? colors.success : show && p === oi ? colors.danger : colors.line;
                return (
                  <Pressable
                    key={oi}
                    disabled={show}
                    onPress={() => choose(qi, oi)}
                    style={({ pressed }) => ({
                      borderWidth: 1,
                      borderColor: border,
                      backgroundColor: bg,
                      paddingVertical: 11,
                      paddingHorizontal: 14,
                      flexDirection: 'row',
                      gap: space.sm,
                      opacity: pressed ? 0.75 : show && !isRight && p !== oi ? 0.55 : 1,
                    })}>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.ink, flex: 1 }}>{o}</Text>
                    {show && isRight && <Text style={{ color: colors.success, fontFamily: fonts.sansBold }}>✓</Text>}
                    {show && p === oi && !isRight && <Text style={{ color: colors.danger, fontFamily: fonts.sansBold }}>✗</Text>}
                  </Pressable>
                );
              })}
            </View>
            {p !== null && (
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: p === q.answer ? colors.success : colors.danger, marginTop: space.sm }}>
                {p === q.answer ? 'Betul! ' : 'Not quite. '}
                <Text style={{ color: colors.muted }}>{q.why}</Text>
              </Text>
            )}
          </View>
        );
      })}
      {finished && (
        <Gradient style={{ marginTop: space.xl, padding: space.xl, alignItems: 'center', borderRadius: 16 }}>
          <Text style={{ fontSize: 22, color: colors.gold }}>✦</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.parchment, marginTop: 4 }}>
            {badge}: {score}/{questions.length}
          </Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 14, color: faint, marginTop: 4, textAlign: 'center' }}>
            {score === questions.length ? 'Full marks. Your nenek would be proud.' : 'Read it again or try another story.'}
          </Text>
          <Pressable onPress={() => setPicked(questions.map(() => null))} style={{ marginTop: space.md }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: colors.gold, textTransform: 'uppercase' }}>
              Try again
            </Text>
          </Pressable>
        </Gradient>
      )}
    </View>
  );
}

// ── 4. Rate this story ─────────────────────────────────────────────

export function Stars({ value, size = 14, color = colors.gold }: { value: number; size?: number; color?: string }) {
  return (
    <Text style={{ fontSize: size, color, letterSpacing: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (i <= Math.round(value) ? '★' : '☆')).join('')}
    </Text>
  );
}

/** "★★★★☆ 4.2 · 12 votes", or "Be the first to rate" when empty. */
export function RatingLine({ s, light }: { s?: { avg: number; votes: number }; light?: boolean }) {
  const muted = light ? faint : colors.muted;
  if (!s || !s.votes) return <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: muted }}>No ratings yet</Text>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Stars value={s.avg} size={12} />
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: light ? colors.parchment : colors.ink }}>{s.avg.toFixed(1)}</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: muted }}>
        · {s.votes} {s.votes === 1 ? 'vote' : 'votes'}
      </Text>
    </View>
  );
}

export function RateStory({ storyId, summary, mine }: { storyId: string; summary?: Summary; mine?: MyRating }) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [verdict, setVerdict] = useState<Verdict | null>(mine?.verdict ?? null);
  const [tags, setTags] = useState<string[]>(mine?.tags ?? []);
  const [comment, setComment] = useState(mine?.comment ?? '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(mine ? (mine.synced ? 'You rated this story. You can change it any time.' : 'Saved on this device.') : null);

  const meter = useMemo(() => {
    const t = (summary?.logik ?? 0) + (summary?.mistik ?? 0);
    return t ? Math.round(((summary?.logik ?? 0) / t) * 100) : null;
  }, [summary]);

  const submit = async () => {
    setSaving(true);
    const ok = await rateStory(storyId, { stars, verdict, tags, comment: comment.trim() });
    setSaving(false);
    setMsg(ok ? 'Terima kasih! Your rating is saved.' : 'Saved on this device. It will count here, and we will try the server again next time.');
  };

  return (
    <View style={{ marginTop: space.xxl, borderTopWidth: 2, borderTopColor: colors.ink, paddingTop: space.lg }}>
      <Kicker>Reader reaction</Kicker>
      <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: colors.ink }}>Rate this story</Text>
      <View style={{ marginTop: space.sm }}>
        <RatingLine s={summary} />
        {meter !== null && (
          <View style={{ marginTop: space.sm }}>
            <View style={{ flexDirection: 'row', height: 6 }}>
              <View style={{ flex: 100 - meter || 0.001, backgroundColor: colors.plum }} />
              <View style={{ flex: meter || 0.001, backgroundColor: colors.gold }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: colors.plum }}>Mistik {100 - meter}%</Text>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: '#7A6234' }}>Logik {meter}%</Text>
            </View>
          </View>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 6, marginTop: space.lg }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Pressable key={i} accessibilityLabel={`${i} star${i > 1 ? 's' : ''}`} onPress={() => setStars(i)} hitSlop={4}>
            <Text style={{ fontSize: 34, color: i <= stars ? colors.gold : colors.line }}>★</Text>
          </Pressable>
        ))}
      </View>

      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink, marginTop: space.lg }}>Your verdict</Text>
      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
        <Pill label="Mistik" on={verdict === 'mistik'} onPress={() => setVerdict(verdict === 'mistik' ? null : 'mistik')} />
        <Pill label="Logik" on={verdict === 'logik'} onPress={() => setVerdict(verdict === 'logik' ? null : 'logik')} />
      </View>

      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink, marginTop: space.lg }}>How did it feel?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm }}>
        {REACTION_TAGS.map((t) => {
          const on = tags.includes(t);
          const n = summary?.tags?.[t];
          return (
            <Pill key={t} label={n ? `${t} · ${n}` : t} on={on} onPress={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])} />
          );
        })}
      </View>

      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="A short note for the editors (optional)"
        placeholderTextColor="#A39886"
        maxLength={500}
        multiline
        style={{
          marginTop: space.lg,
          minHeight: 80,
          textAlignVertical: 'top',
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: '#fff',
          padding: 12,
          fontFamily: fonts.sans,
          fontSize: 14,
          color: colors.ink,
        }}
      />
      <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 4 }}>
        Only the SIRAT editors see comments. No sign-in needed.
      </Text>
      <Button title={mine ? 'Update my rating' : 'Send rating'} onPress={submit} disabled={!stars} loading={saving} style={{ marginTop: space.md, alignSelf: 'flex-start' }} />
      {msg && <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.success, marginTop: space.sm }}>{msg}</Text>}
    </View>
  );
}
