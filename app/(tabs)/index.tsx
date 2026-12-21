import { router } from 'expo-router';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { PodcastCover } from '@/components/editorial';
import { ProductCard } from '@/components/ProductCard';
import { openShort, ShortCard, ShortsStrip } from '@/components/shorts';
import { UnlockCard } from '@/components/Unlock';
import { AnonShareCard } from '@/components/AnonShare';
import { Body, Button, Column, Gradient, ErrorText, Kicker, Loading, Rule, Screen, SectionHeader, Title } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { shortDate } from '@/lib/money';
import { epDescription, epTitle, latestEpisode, SHOW } from '@/lib/podcast';
import { SHORTS } from '@/lib/shorts';
import { merchOrder } from '@/lib/merch';
import { useLang } from '@/lib/i18n';
import { isConfigured, supabase } from '@/lib/supabase';
import { themeHeadline, type Issue, type Product, type Theme } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_ISSUE, OFFLINE_PRODUCTS, orOffline } from '@/lib/offline';

export default function Home() {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const { t } = useLang();
  const { data, loading, error } = useQuery(() =>
    orOffline(
      async () => {
        const [issues, products, themes] = await Promise.all([
          supabase.from('issues').select('*').eq('published', true).order('issue_number', { ascending: false }).limit(1),
          supabase.from('products').select('*').eq('active', true).order('created_at').limit(8),
          supabase.from('submission_themes').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1),
        ]);
        return {
          issue: must<Issue[]>(issues)[0] ?? null,
          products: must<Product[]>(products),
          theme: must<Theme[]>(themes)[0] ?? null,
        };
      },
      { issue: OFFLINE_ISSUE, products: OFFLINE_PRODUCTS, theme: null as Theme | null },
    ),
  );

  if (!isConfigured)
    return (
      <Screen>
        <Title>Almost there</Title>
        <Body>
          The app isn't connected to its database yet. Add your Supabase URL and key to the .env file (see README), then
          restart the app.
        </Body>
      </Screen>
    );
  if (loading) return <Loading />;

  const ep = latestEpisode();
  const merch = (data?.products ?? []).filter((p) => p.kind === 'merch').sort(merchOrder);
  // The first short is the hero; the rest follow the magazine's order.
  const ordered = SHORTS;
  const hero = ordered[0];

  return (
    <Screen wide>
      {/* ── Hero: the shorts are the hook ──────────────── */}
      <Gradient style={{ paddingVertical: wide ? 64 : 40 }}>
        <Column style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 48 : 28, alignItems: wide ? 'center' : 'stretch' }}>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Kicker color={colors.gold}>{t('SIRAT Shorts', 'Klip SIRAT')}</Kicker>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 60 : 44, lineHeight: wide ? 66 : 50, color: colors.parchment }}>
              {t('Real or ritual?', 'Benar atau bisikan?')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl }}>
              <Button title={t('Watch the shorts', 'Tonton klip')} variant="gold" onPress={() => openShort(hero.id)} />
              <Button title={t('Unlock SIRAT 01', 'Buka SIRAT 01')} variant="light" onPress={() => router.push('/read')} />
            </View>
          </View>
          <View style={{ alignSelf: 'center' }}>
            <ShortCard s={hero} width={wide ? 260 : 220} dark />
          </View>
        </Column>
      </Gradient>

      <Column>
        <ErrorText text={error} />

        {/* ── All the shorts ───────────────────────────── */}
        <SectionHeader kicker={t('SIRAT Shorts', 'Klip SIRAT')} title={t('Shadows behind the taboo.', 'Bayang di sebalik pantang.')} subtitle={t('Every taboo, a shadow. Sound on.', 'Setiap pantang, satu bayang. Hidupkan bunyi.')} action={t('All shorts', 'Semua klip')} onAction={() => router.push('/shorts')} />
        <ShortsStrip items={ordered.slice(1)} width={wide ? 190 : 150} />

        {/* ── Paywall: the full stories cost RM13.90 ───── */}
        <UnlockCard />

        {/* ── Podcast spotlight ────────────────────────── */}
        <SectionHeader kicker={t('New episode', 'Episod baharu')} title={t('On the podcast', 'Di podcast')} action="Podcast" onAction={() => router.push('/podcast')} />
        <Pressable onPress={() => router.push('/podcast')} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
          <Gradient
            style={{
              padding: space.lg,
              flexDirection: wide ? 'row' : 'column',
              gap: space.xl,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: 'rgba(198,161,91,0.4)',
            }}>
          <View style={{ alignSelf: wide ? 'auto' : 'center' }}>
            <PodcastCover ep={ep} size={wide ? 180 : 200} />
          </View>
          <View style={{ flex: wide ? 1 : undefined, justifyContent: 'center' }}>
            <Kicker color={colors.gold}>{SHOW.name} · {t('Episode', 'Episod')} {ep.number}</Kicker>
            <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: colors.parchment }}>{epTitle(ep, t)}</Text>
            <Text numberOfLines={3} style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: 'rgba(246,241,231,0.75)', marginTop: space.sm }}>
              {epDescription(ep, t)}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.lg }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.ink, fontSize: 14, marginLeft: 3 }}>▶</Text>
              </View>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.4, color: colors.parchment, textTransform: 'uppercase' }}>
                {t('Watch & listen', 'Tonton & dengar')}
              </Text>
            </View>
          </View>
          </Gradient>
        </Pressable>

        {/* ── Merch strip ──────────────────────────────── */}
        {merch.length > 0 && (
          <>
            <SectionHeader kicker={t('The Inkspire Studio · now in 3D', 'Studio Inkspire · kini dalam 3D')} title={t('Made for readers', 'Dibuat untuk pembaca')} action={t('Spin in 3D', 'Pusing 3D')} onAction={() => router.push('/shop')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.lg }}>
              {merch.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} width={wide ? 200 : 160} />
              ))}
            </ScrollView>
          </>
        )}

        {/* ── Submissions call-out ─────────────────────── */}
        <Rule ornament />
        <View style={{ alignItems: 'center', paddingHorizontal: space.lg }}>
          <Kicker>{t('Reader submissions · SIRAT 02', 'Kiriman pembaca · SIRAT 02')}</Kicker>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: colors.ink, textAlign: 'center' }}>
            {data?.theme?.title ? themeHeadline(data!.theme!.title) : t('Share your story', 'Kongsi kisah anda')}
          </Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 16, lineHeight: 24, color: colors.muted, textAlign: 'center', marginTop: space.sm, maxWidth: 520 }}>
            {data?.theme?.description ?? t('Tell us about a taboo that shaped your family.', 'Ceritakan pantang larang yang membentuk keluarga anda.')}
          </Text>
          {data?.theme?.deadline && (
            <Body muted style={{ marginTop: space.sm, fontSize: 13 }}>
              {t('Deadline:', 'Tarikh tutup:')} {shortDate(data.theme.deadline)}
            </Body>
          )}
          <Button title={t('Submit with your name', 'Hantar dengan nama')} variant="secondary" onPress={() => router.push('/submit')} style={{ marginTop: space.lg }} />
        </View>
        <AnonShareCard />
      </Column>
    </Screen>
  );
}

