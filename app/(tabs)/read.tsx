import { router } from 'expo-router';
import { Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { AnonShareCard } from '@/components/AnonShare';
import { UnlockCard } from '@/components/Unlock';
import { ShortsStrip } from '@/components/shorts';
import { Stars } from '@/components/reading';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Button, Empty, ErrorText, Kicker, Loading, Screen, SectionHeader } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { demoOwns, useDemoUnlock } from '@/lib/demoUnlock';
import { ownedIssueIds } from '@/lib/issues';
import { issueCover } from '@/lib/mockIssue';
import { rm, shortDate } from '@/lib/money';
import { issueSummary, useRatings } from '@/lib/ratings';
import { readingMinutes, storiesFor } from '@/lib/stories';
import { useLang } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_ISSUE, orOffline } from '@/lib/offline';

export default function Read() {
  const { session } = useAuth();
  const { unlocked } = useDemoUnlock();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const { t, lang } = useLang();
  const { summaries } = useRatings();
  const { data, loading, error } = useQuery(async () => {
    const issues = await orOffline(
      async () => must<Issue[]>(await supabase.from('issues').select('*').eq('published', true).order('issue_number', { ascending: false })),
      [OFFLINE_ISSUE],
    );
    return { issues, owned: await orOffline(() => ownedIssueIds(session?.user.id), new Set<string>()) };
  }, [session?.user.id]);

  if (loading) return <Loading />;
  const [current, ...archive] = data?.issues ?? [];
  if (!current)
    return (
      <Screen>
        <ErrorText text={error} />
        <Empty text={t('No online issues yet.', 'Belum ada isu dalam talian.')} />
      </Screen>
    );

  const stories = storiesFor(current.id);
  const totalMin = stories.reduce((n, s) => n + readingMinutes(s), 0);
  const cover = issueCover(current);
  const owned = data!.owned.has(current.id) || demoOwns(unlocked, current.id);
  const issueRating = issueSummary(summaries, stories.map((s) => s.id));

  return (
    <Screen>
      <ErrorText text={error} />
      {/* ── Cover ───────────────────────────────────── */}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 24, alignItems: wide ? 'flex-start' : 'center' }}>
        <Pressable onPress={() => router.push(`/issue/${current.id}`)} style={{ width: wide ? 300 : 230 }} accessibilityLabel={t('About SIRAT 01', 'Tentang SIRAT 01')}>
          <View style={{ shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
            {cover ? (
              <Image source={cover} style={{ width: wide ? 300 : 230, height: (wide ? 300 : 230) / 0.7 }} />
            ) : (
              <Placeholder label="SIRAT" ratio={0.7} />
            )}
          </View>
        </Pressable>
        <View style={{ flex: wide ? 1 : undefined, alignSelf: 'stretch' }}>
          <Kicker>SIRAT · {t('Issue', 'Isu')} {String(current.issue_number).padStart(2, '0')} · {t('Out now', 'Kini di pasaran')}</Kicker>
          <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 50, color: colors.ink }}>{current.title.replace(/^SIRAT Issue \d+:\s*/i, '')}</Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: colors.muted, marginTop: space.sm }}>
            {lang === 'en' && current.description === 'Dari Sirat ke Hakikat' ? 'From Sirat to the truth' : current.description}
          </Text>
          <View style={{ flexDirection: 'row', gap: space.xl, marginTop: space.lg }}>
            <Stat n={String(stories.length)} label={t('Stories', 'Kisah')} />
            <Stat n={`${totalMin}`} label={t('Min to read', 'Min bacaan')} />
            <Stat n="3" label={t('Communities', 'Komuniti')} />
            <Stat n={issueRating.votes ? issueRating.avg.toFixed(1) : '–'} label={issueRating.votes ? `${t('Rating', 'Penilaian')} · ${issueRating.votes} ${t('votes', 'undi')}` : t('Reader rating', 'Penilaian pembaca')} />
          </View>
          {issueRating.votes > 0 && (
            <View style={{ marginTop: space.sm }}>
              <Stars value={issueRating.avg} size={16} />
            </View>
          )}
          {owned && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl }}>
              <Button title={t('Read the full issue', 'Baca isu penuh')} onPress={() => router.push(`/reader/${current.id}`)} />
            </View>
          )}
        </View>
      </View>

      {/* ── Shorts: the free teaser ─────────────────── */}
      <SectionHeader kicker={t('SIRAT Shorts', 'Klip SIRAT')} title={t('Shadows behind the taboo.', 'Bayang di sebalik pantang.')} subtitle={t('Every taboo, a shadow. Sound on.', 'Setiap pantang, satu bayang. Hidupkan bunyi.')} action={t('Shorts', 'Klip')} onAction={() => router.push('/shorts')} />
      <ShortsStrip width={wide ? 180 : 140} />

      {/* ── Paywall: no free pages or contents list ─── */}
      {!owned && <UnlockCard showCover={false} />}

      <AnonShareCard />

      {/* ── Archive ─────────────────────────────────── */}
      {archive.length > 0 && (
        <>
          <SectionHeader kicker={t('Archive', 'Arkib')} title={t('Past issues', 'Isu lalu')} />
          {archive.map((i) => {
            const owned = data!.owned.has(i.id) || demoOwns(unlocked, i.id);
            const notYet = i.digital_release_date && new Date(i.digital_release_date) > new Date();
            const c = issueCover(i);
            return (
              <Pressable
                key={i.id}
                onPress={() => router.push(`/issue/${i.id}`)}
                style={{ flexDirection: 'row', gap: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <View style={{ width: 70 }}>
                  {c ? <Image source={c} style={{ width: 70, height: 100 }} /> : <Placeholder label={`${i.issue_number}`} ratio={0.7} />}
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Kicker style={{ marginBottom: 0 }}>Issue {i.issue_number}</Kicker>
                  <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: colors.ink }}>{i.title}</Text>
                  {owned ? (
                    <Badge label="In your library" tone="good" />
                  ) : notYet ? (
                    <Badge label={`Online from ${shortDate(i.digital_release_date)}`} tone="warn" />
                  ) : (
                    <Badge label={rm(i.digital_price_cents)} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </>
      )}
    </Screen>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <View>
      <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.plum }}>{n}</Text>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: 1.4, color: colors.muted, textTransform: 'uppercase' }}>
        {label}
      </Text>
    </View>
  );
}
