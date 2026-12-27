import { router } from 'expo-router';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import { Button, Gradient, Kicker, Rule, Screen } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { LOGO, MISI, VISI } from '@/lib/brand';
import { EDITORIAL_NOTE, NOTE_TITLE } from '@/lib/editorialNote';
import { useLang } from '@/lib/i18n';

/** About Inkspire: the logo, Visi, Misi and the SIRAT 01 Editorial Note. */
export default function About() {
  const { t, lang } = useLang();
  const { width } = useWindowDimensions();
  const k = lang === 'en' ? 0 : 1;
  const logoW = Math.min(width - space.xl * 2, 320);
  return (
    <Screen style={{ maxWidth: 720 }}>
      <View style={{ alignItems: 'center', marginTop: space.lg }}>
        <Image source={LOGO} accessibilityLabel="Inkspire" style={{ width: logoW, height: logoW * (699 / 800) }} resizeMode="contain" />
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: colors.muted, textAlign: 'center', marginTop: space.lg, maxWidth: 520 }}>
          {t(
            'An indie magazine publisher on Malaysian culture and folklore: Malay, Chinese and Indian segments. SIRAT is our first issue.',
            'Penerbit majalah bebas tentang budaya dan cerita rakyat Malaysia: segmen Melayu, Cina dan India. SIRAT ialah isu pertama kami.',
          )}
        </Text>
      </View>

      <Rule ornament />

      <Statement label={t('Vision', 'Visi')} text={VISI[k]} />
      <Statement label={t('Mission', 'Misi')} text={MISI[k]} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl, justifyContent: 'center' }}>
        <Button title={t('Watch Reels', 'Tonton Lensa')} onPress={() => router.push('/shorts')} />
        <Button title={t('Unlock SIRAT 01', 'Buka SIRAT 01')} variant="secondary" onPress={() => router.push('/read')} />
      </View>

      <Rule />
      <Text accessibilityRole="header" style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: colors.ink, textAlign: 'center' }}>
        {NOTE_TITLE[k]}
      </Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 23, color: colors.muted, textAlign: 'center', marginTop: space.sm, marginBottom: space.xl, maxWidth: 560, alignSelf: 'center' }}>
        {EDITORIAL_NOTE[k]}
      </Text>
    </Screen>
  );
}

function Statement({ label, text }: { label: string; text: string }) {
  return (
    <Gradient style={{ borderRadius: 16, padding: space.xl, marginBottom: space.lg, borderWidth: 1.5, borderColor: 'rgba(239,68,68,0.4)' }}>
      <Kicker color={colors.gold}>{label}</Kicker>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 21, lineHeight: 31, color: colors.parchment }}>{text}</Text>
    </Gradient>
  );
}
