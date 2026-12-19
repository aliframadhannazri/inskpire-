import { useState } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import { Button, Gradient, Kicker } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { MOCK_PAGES } from '@/lib/mockIssue';
import { STORIES } from '@/lib/stories';

// ✏️  Price to unlock the full online SIRAT 01. Same price as the website's "Unlock full issue" section.
export const SIRAT01_PRICE = 'RM19.90';

/**
 * "Read more / Unlock full issue" card. The shorts and openings are free; the full stories and
 * the whole magazine are behind RM19.90. Online payment isn't switched on in this draft yet, so
 * the button explains that for now.
 */
export function UnlockCard({ showCover = true }: { showCover?: boolean }) {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [tapped, setTapped] = useState(false);
  const n = STORIES.length;
  return (
    <Gradient
      style={{
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: 'rgba(198,161,91,0.45)',
        padding: wide ? space.xxl : space.xl,
        marginTop: space.xl,
        flexDirection: wide ? 'row' : 'column',
        gap: wide ? space.xxl : space.xl,
        alignItems: wide ? 'center' : 'stretch',
      }}>
      {showCover && (
        <Image
          source={MOCK_PAGES[0]}
          accessibilityLabel={t('SIRAT 01 cover', 'Kulit SIRAT 01')}
          style={{ width: wide ? 200 : 150, height: (wide ? 200 : 150) / 0.7, borderRadius: 4, alignSelf: 'center' }}
        />
      )}
      <View style={{ flex: wide ? 1 : undefined }}>
        <Kicker color={colors.gold}>{t('SIRAT 01 · Full issue', 'SIRAT 01 · Isu penuh')}</Kicker>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 36 : 30, lineHeight: wide ? 42 : 36, color: colors.parchment }}>
          {t('Read more: unlock the full issue', 'Baca lagi: buka isu penuh')}
        </Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: 'rgba(246,241,231,0.85)', marginTop: space.sm }}>
          {t(
            'Every story in SIRAT 01, in full: what each pantang larang means, where it comes from, and whether it is mistik or logik.',
            'Setiap kisah dalam SIRAT 01, secara penuh: maksud setiap pantang larang, asal-usulnya, dan sama ada ia mistik atau logik.',
          )}
        </Text>
        <View style={{ marginTop: space.md, gap: 6 }}>
          {[
            t(`${n} full stories from Malay, Chinese and Indian heritage`, `${n} kisah penuh daripada warisan Melayu, Cina dan India`),
            t('Read on your phone or computer, any time', 'Baca di telefon atau komputer, bila-bila masa'),
            t('Supports the student writers behind SIRAT', 'Menyokong penulis pelajar di sebalik SIRAT'),
          ].map((line) => (
            <Text key={line} style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.parchment }}>
              <Text style={{ color: colors.gold }}>✦ </Text>
              {line}
            </Text>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.sm, marginTop: space.lg }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 40, color: colors.gold }}>{SIRAT01_PRICE}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: 'rgba(246,241,231,0.7)' }}>
            {t('One-time payment · read on the web and in the Inkspire app', 'Bayaran sekali · baca di web dan dalam aplikasi Inkspire')}
          </Text>
        </View>
        <Button
          title={t(`Unlock for ${SIRAT01_PRICE}`, `Buka dengan ${SIRAT01_PRICE}`)}
          variant="gold"
          onPress={() => setTapped(true)}
          style={{ marginTop: space.md, alignSelf: wide ? 'flex-start' : 'stretch' }}
        />
        {tapped && (
          <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 20, color: colors.gold, marginTop: space.sm }}>
            {t(
              'Checkout is coming soon. The app does not take payment yet.',
              'Pembayaran akan dibuka tidak lama lagi. Aplikasi ini belum menerima bayaran.',
            )}
          </Text>
        )}
      </View>
    </Gradient>
  );
}
