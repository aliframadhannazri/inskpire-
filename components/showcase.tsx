import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { MockCheckout } from '@/components/MockCheckout';
import { openShort } from '@/components/shorts';
import { Button, Column, Gradient, Kicker } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { MOCK_PAGES } from '@/lib/mockIssue';
import { DIGITAL_PRICE, FEATURE, FEATURE_STORY_ID, HERO, HOUSES, NEXT_ISSUES, PIN, PRINT_REGIONS, type House } from '@/lib/showcase';

const PAPER = colors.parchment;
const PAPER_SOFT = 'rgba(245,242,235,0.82)';
const PAPER_FAINT = 'rgba(245,242,235,0.6)';

type T = (en: string, ms: string) => string;
const pick = (t: T, p: readonly [string, string]) => t(p[0], p[1]);

/** Opening screen: the cover, the question, and the line under it. Same words as the website hero. */
export function ShowcaseHero() {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const coverW = wide ? 300 : Math.min(230, width * 0.58);
  return (
    <Gradient style={{ paddingTop: wide ? 64 : 36, paddingBottom: wide ? 64 : 40 }}>
      <Column style={{ flexDirection: wide ? 'row-reverse' : 'column', gap: wide ? 56 : 28, alignItems: 'center' }}>
        <Pressable onPress={() => router.push('/read')} accessibilityLabel={t('SIRAT Issue 01 cover', 'Kulit SIRAT Isu 01')}>
          <Image
            source={MOCK_PAGES[0]}
            style={{ width: coverW, height: coverW / 0.707, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(245,242,235,0.18)' }}
          />
        </Pressable>
        <View style={{ flex: wide ? 1 : undefined, alignSelf: 'stretch' }}>
          <Kicker color={colors.gold}>{pick(t, HERO.kicker)}</Kicker>
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.display, fontSize: wide ? 64 : 44, lineHeight: wide ? 70 : 50, color: PAPER }}>
            {pick(t, HERO.headline)}
          </Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: wide ? 19 : 17, lineHeight: wide ? 30 : 27, color: PAPER_SOFT, marginTop: space.lg, maxWidth: 520 }}>
            {pick(t, HERO.tag)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl }}>
            <Button title={t('Unlock Full Issue', 'Buka Edisi Penuh')} variant="gold" onPress={() => router.push('/read')} />
            <Button title={t('Watch Reels', 'Tonton Lensa')} variant="light" onPress={() => router.push('/shorts')} />
          </View>
        </View>
      </Column>
    </Gradient>
  );
}

/** The one story the public side previews: Sapu Sampah. Reading it needs the full issue. */
export function FeatureStory() {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const imgW = wide ? 420 : Math.min(width, 960) - space.xl * 2;
  return (
    <View style={{ marginTop: space.xxl, flexDirection: wide ? 'row' : 'column', gap: wide ? space.xxl : space.lg, alignItems: wide ? 'center' : 'stretch' }}>
      <Image
        source={FEATURE.image}
        accessibilityLabel={t('Two stick brooms leaning against an old wall', 'Dua batang penyapu lidi bersandar pada dinding lama')}
        style={{ width: imgW, height: imgW / 1.5, borderRadius: 4 }}
      />
      <View style={{ flex: wide ? 1 : undefined }}>
        <Kicker color={colors.crimson}>{t('Featured story', 'Kisah pilihan')}</Kicker>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: wide ? 36 : 30, lineHeight: wide ? 42 : 36, color: colors.ink }}>
          {pick(t, FEATURE.title)}
        </Text>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 25, color: colors.burgundy, marginTop: space.sm }}>
          {pick(t, FEATURE.subtitle)}
        </Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: colors.ink, marginTop: space.md }}>{pick(t, FEATURE.body)}</Text>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: colors.muted, marginTop: space.md, textTransform: 'uppercase' }}>
          {pick(t, FEATURE.byline)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.lg, marginTop: space.lg }}>
          <Button title={t('Unlock Full Issue', 'Buka Edisi Penuh')} onPress={() => router.push('/read')} />
          <Pressable onPress={() => router.push(`/article/${FEATURE_STORY_ID}`)} hitSlop={8}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: colors.ink }}>{t('Read the opening', 'Baca permulaan')} →</Text>
          </Pressable>
          <Pressable onPress={() => openShort(FEATURE.story)} hitSlop={8}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: colors.crimson }}>▶ {t('Watch the reel', 'Tonton klip')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** One card per culture: burgundy, crimson, black. Each taboo has a button into Lensa. */
function HouseCard({ house, width }: { house: House; width: number }) {
  const { t } = useLang();
  const [at, setAt] = useState(0);
  const beat = house.beats[at];
  return (
    <View style={{ width, backgroundColor: house.color, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(245,242,235,0.14)' }}>
      <Image source={beat.art} accessibilityIgnoresInvertColors style={{ width: width - 2, height: (width - 2) / 1.5 }} />
      <View style={{ padding: space.xl, gap: space.sm, flex: 1 }}>
        <Kicker color={PAPER_FAINT} style={{ marginBottom: 0 }}>
          {pick(t, house.name)}
        </Kicker>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 33, color: PAPER }}>
          {pick(t, house.title)}
        </Text>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 15, lineHeight: 22, color: PAPER_SOFT }}>{pick(t, house.lead)}</Text>

        <View style={{ flexDirection: 'row', gap: 6, marginTop: space.md }} accessibilityRole="tablist">
          {house.beats.map((b, i) => (
            <Pressable
              key={b.story}
              onPress={() => setAt(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: i === at }}
              accessibilityLabel={pick(t, b.title)}
              hitSlop={{ top: 14, bottom: 14 }}
              style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i === at ? PAPER : 'rgba(245,242,235,0.28)' }}
            />
          ))}
        </View>

        <Text style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 27, color: PAPER, marginTop: space.sm }}>{pick(t, beat.saying)}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: PAPER_SOFT }}>{pick(t, beat.line)}</Text>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.md }}>
          <Button title={`▶  ${t('Watch in Reels', 'Tonton di Lensa')}`} variant="light" onPress={() => openShort(beat.story)} />
          <Pressable
            onPress={() => setAt((at + 1) % house.beats.length)}
            accessibilityLabel={t('Next taboo', 'Pantang seterusnya')}
            hitSlop={8}
            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(245,242,235,0.5)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: PAPER, fontSize: 18 }}>›</Text>
          </Pressable>
        </View>
        <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: PAPER_FAINT }}>
          {t(`Story by ${beat.writer}`, `Kisah oleh ${beat.writer}`)}
        </Text>
      </View>
    </View>
  );
}

export function HouseCards() {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const cardW = wide ? Math.floor((Math.min(width, maxWidth) - space.xl * 2 - space.lg * 2) / 3) : Math.min(330, width - 64);
  return (
    <View style={{ marginTop: space.xxl }}>
      <Kicker color={colors.crimson}>{t('Three segments', 'Tiga segmen')}</Kicker>
      <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: colors.ink }}>
        {t('Find the best of each culture', 'Pilihan terbaik setiap budaya')}
      </Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 4, marginBottom: space.lg }}>
        {t('Three taboos from each house. Tap Watch to see its reel in Reels.', 'Tiga pantang dari setiap rumah. Tekan Tonton untuk melihat klipnya di Lensa.')}
      </Text>
      <ScrollView
        horizontal={!wide}
        scrollEnabled={!wide}
        showsHorizontalScrollIndicator={false}
        snapToInterval={wide ? undefined : cardW + space.lg}
        decelerationRate="fast"
        style={{ marginHorizontal: wide ? 0 : -space.xl }}
        contentContainerStyle={{ gap: space.lg, paddingHorizontal: wide ? 0 : space.xl, flexDirection: 'row', alignItems: 'stretch' }}>
        {HOUSES.map((h) => (
          <HouseCard key={h.id} house={h} width={cardW} />
        ))}
      </ScrollView>
    </View>
  );
}

/** The publication: SIRAT 01 in print and digital, the free pin for the first 100, and what comes next. */
export function Editions() {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<(typeof PRINT_REGIONS)[number]>(PRINT_REGIONS[0]);
  return (
    <View style={{ marginTop: space.xxl }}>
      <Kicker color={colors.crimson}>{t('The Publication', 'Naskhah Penerbitan')}</Kicker>
      <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.muted, marginBottom: space.lg, maxWidth: 640 }}>
        {t(
          'SIRAT is the culture magazine published by INKSPIRE. Each issue gathers one big theme to read, keep and talk about.',
          'SIRAT ialah majalah budaya terbitan INKSPIRE. Setiap isu mengumpulkan satu tema besar untuk dibaca, disimpan dan dibualkan.',
        )}
      </Text>

      <Gradient style={{ borderRadius: 16, padding: wide ? space.xxl : space.xl, flexDirection: wide ? 'row' : 'column', gap: space.xl, alignItems: wide ? 'center' : 'stretch' }}>
        <Image source={MOCK_PAGES[0]} style={{ width: wide ? 200 : 150, height: (wide ? 200 : 150) / 0.707, borderRadius: 3, alignSelf: 'center' }} />
        <View style={{ flex: wide ? 1 : undefined }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: PAPER }}>{t('SIRAT, Issue 01', 'SIRAT, Isu 01')}</Text>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.4, color: colors.gold, textTransform: 'uppercase', marginTop: 6 }}>
            {t('Print & Digital Edition. Available now.', 'Edisi Cetak & Digital. Kini di pasaran.')}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: PAPER_SOFT, marginTop: space.sm }}>
            {t('25 Malay, Chinese and Indian taboos, unpacked across 72 pages.', '25 pantang larang Melayu, Cina dan India, dikupas dalam 72 halaman.')}
          </Text>
          <View style={{ marginTop: space.md, borderTopWidth: 1, borderTopColor: 'rgba(245,242,235,0.2)' }}>
            {[
              ...PRINT_REGIONS.map((r) => [`${t('Hardcopy', 'Naskhah bercetak')}, ${pick(t, r.name)}`, r.price]),
              [t('Full digital issue', 'Edisi digital penuh'), DIGITAL_PRICE],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,235,0.2)' }}>
                <Text style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 15, color: PAPER }}>{k}</Text>
                <Text style={{ fontFamily: fonts.display, fontSize: 18, color: PAPER }}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg }}>
            <Button title={t('Order Now', 'Dapatkan Sekarang')} variant="light" onPress={() => setOpen(true)} />
            <Button title={t(`Unlock digital · ${DIGITAL_PRICE}`, `Buka digital · ${DIGITAL_PRICE}`)} variant="gold" onPress={() => router.push('/read')} />
          </View>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: PAPER_FAINT, marginTop: space.sm }}>
            {t('Hardcopy price depends on where it is delivered.', 'Harga naskhah bercetak mengikut kawasan penghantaran.')}
          </Text>
        </View>
      </Gradient>

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: space.lg, alignItems: 'center', marginTop: space.lg, padding: space.lg, borderWidth: 1, borderColor: colors.line, borderRadius: 16, backgroundColor: colors.card }}>
        <Image source={PIN.image} accessibilityLabel={t('SIRAT moth enamel pin', 'Pin enamel rama-rama SIRAT')} style={{ width: wide ? 180 : 200, height: ((wide ? 180 : 200) * 560) / 900, borderRadius: 8 }} />
        <View style={{ flex: wide ? 1 : undefined }}>
          <Kicker color={colors.crimson} style={{ marginBottom: 4 }}>{t('Free gift', 'Hadiah percuma')}</Kicker>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: colors.ink }}>{pick(t, PIN.title)}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: colors.muted, marginTop: 4 }}>{pick(t, PIN.body)}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: space.lg, marginTop: space.lg }}>
        {NEXT_ISSUES.map((n) => (
          <View key={n.n} style={{ flex: 1, backgroundColor: colors.ink, borderRadius: 16, padding: space.lg, gap: space.sm }}>
            <Image source={n.image} style={{ width: 96, height: (96 * 600) / 462, alignSelf: 'center' }} />
            <Text style={{ fontFamily: fonts.display, fontSize: 18, color: PAPER }}>{t(`SIRAT, Issue ${n.n}`, `SIRAT, Isu ${n.n}`)}</Text>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.4, color: colors.gold, textTransform: 'uppercase' }}>
              🔒 {t('Coming Soon', 'Akan Datang')}
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: PAPER_SOFT }}>{pick(t, n.body)}</Text>
          </View>
        ))}
      </View>

      <MockCheckout
        visible={open}
        kind="order"
        lines={[
          { label: t('SIRAT Issue 01 in print', 'SIRAT Isu 01, edisi bercetak'), amount_cents: region.cents },
          { label: t('SIRAT Moth Enamel Pin (first 100 readers)', 'Pin Enamel Rama-rama SIRAT (100 pembeli terawal)'), amount_cents: 0 },
        ]}
        options={
          <View style={{ marginBottom: space.lg }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink, marginBottom: 6 }}>{t('Deliver to', 'Hantar ke')}</Text>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: space.sm }}>
              {PRINT_REGIONS.map((r) => {
                const on = r.id === region.id;
                return (
                  <Pressable
                    key={r.id}
                    onPress={() => setRegion(r)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={{ flex: 1, minHeight: 58, borderRadius: 12, borderWidth: 1.5, borderColor: on ? colors.rose : colors.line, backgroundColor: on ? colors.accentSoft : 'transparent', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                    <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: on ? colors.rose : colors.ink, textAlign: 'center' }}>{pick(t, r.name)}</Text>
                    <Text style={{ fontFamily: fonts.sansBold, fontSize: 14, color: on ? colors.rose : colors.ink }}>{r.price}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        onClose={() => setOpen(false)}
      />
    </View>
  );
}
