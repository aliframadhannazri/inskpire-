import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { StoryCard } from '@/components/editorial';
import { ShortsStrip } from '@/components/shorts';
import { Stars } from '@/components/reading';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Button, Chip, Empty, ErrorText, Kicker, Loading, Row, Screen, SectionHeader } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { ownedIssueIds } from '@/lib/issues';
import { isMockIssue, issueCover } from '@/lib/mockIssue';
import { rm, shortDate } from '@/lib/money';
import { issueSummary, useRatings } from '@/lib/ratings';
import { CATEGORIES, readingMinutes, storiesFor, type Category } from '@/lib/stories';
import { SHORTS } from '@/lib/shorts';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function Read() {
  const { session } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [cat, setCat] = useState<Category | 'all'>('all');
  const { summaries } = useRatings();
  const { data, loading, error } = useQuery(async () => {
    const issues = must<Issue[]>(
      await supabase.from('issues').select('*').eq('published', true).order('issue_number', { ascending: false }),
    );
    return { issues, owned: await ownedIssueIds(session?.user.id) };
  }, [session?.user.id]);

  if (loading) return <Loading />;
  const [current, ...archive] = data?.issues ?? [];
  if (!current)
    return (
      <Screen>
        <ErrorText text={error} />
        <Empty text="No online issues yet." />
      </Screen>
    );

  const stories = storiesFor(current.id);
  const shown = stories.filter((s) => cat === 'all' || s.category === cat);
  const totalMin = stories.reduce((n, s) => n + readingMinutes(s), 0);
  const cover = issueCover(current);
  const canRead = isMockIssue(current.id) || data!.owned.has(current.id);
  const issueRating = issueSummary(summaries, stories.map((s) => s.id));

  return (
    <Screen>
      <ErrorText text={error} />
      {/* ── Cover ───────────────────────────────────── */}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 24, alignItems: wide ? 'flex-start' : 'center' }}>
        <Pressable onPress={() => router.push(`/issue/${current.id}`)} style={{ width: wide ? 300 : 230 }}>
          <View style={{ shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
            {cover ? (
              <Image source={cover} style={{ width: wide ? 300 : 230, height: (wide ? 300 : 230) / 0.7 }} />
            ) : (
              <Placeholder label="SIRAT" ratio={0.7} />
            )}
          </View>
        </Pressable>
        <View style={{ flex: wide ? 1 : undefined, alignSelf: 'stretch' }}>
          <Kicker>SIRAT · Issue {String(current.issue_number).padStart(2, '0')} · Now reading</Kicker>
          <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 50, color: colors.ink }}>{current.title.replace(/^SIRAT Issue \d+:\s*/i, '')}</Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: colors.muted, marginTop: space.sm }}>
            {current.description}
          </Text>
          <View style={{ flexDirection: 'row', gap: space.xl, marginTop: space.lg }}>
            <Stat n={String(stories.length)} label="Stories" />
            <Stat n={`${totalMin}`} label="Min to read" />
            <Stat n="3" label="Communities" />
            <Stat n={issueRating.votes ? issueRating.avg.toFixed(1) : '–'} label={issueRating.votes ? `Rating · ${issueRating.votes} votes` : 'Reader rating'} />
          </View>
          {issueRating.votes > 0 && (
            <View style={{ marginTop: space.sm }}>
              <Stars value={issueRating.avg} size={16} />
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl }}>
            {canRead ? (
              <Button title="Flip through the issue" onPress={() => router.push(`/reader/${current.id}`)} />
            ) : (
              <Button title="See the issue" onPress={() => router.push(`/issue/${current.id}`)} />
            )}
            <Button title="Get the hardcopy" variant="secondary" onPress={() => router.push('/shop')} />
          </View>
        </View>
      </View>

      {/* ── Contents ────────────────────────────────── */}
      <SectionHeader kicker="Contents" title="In this issue" />
      <Row style={{ flexWrap: 'wrap', marginBottom: space.lg }}>
        <Chip label="All" selected={cat === 'all'} onPress={() => setCat('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={cat === c} onPress={() => setCat(c)} />
        ))}
      </Row>
      {shown.length === 0 && <Empty text="No stories in this category yet." />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl }}>
        {shown.map((s) => (
          <StoryCard key={s.id} s={s} rating={summaries[s.id] ?? null} style={{ width: wide ? '47%' : '100%' }} />
        ))}
      </View>

      {/* ── Reels ───────────────────────────────────── */}
      {SHORTS.some((sh) => stories.some((s) => s.id === sh.storyId)) && (
        <>
          <SectionHeader kicker="Tonton · Wayang Kulit" title="Mistik ke logik? Shorts" action="Shorts" onAction={() => router.push('/shorts')} />
          <ShortsStrip items={SHORTS.filter((sh) => stories.some((s) => s.id === sh.storyId))} width={wide ? 180 : 140} />
        </>
      )}

      {/* ── Archive ─────────────────────────────────── */}
      {archive.length > 0 && (
        <>
          <SectionHeader kicker="Archive" title="Past issues" />
          {archive.map((i) => {
            const owned = data!.owned.has(i.id) || isMockIssue(i.id);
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
