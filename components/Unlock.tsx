import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import { Button, Gradient, Kicker } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { MockCheckout } from '@/components/MockCheckout';
import { useDemoUnlock } from '@/lib/demoUnlock';
import { MOCK_ISSUE_ID, MOCK_PAGES } from '@/lib/mockIssue';
import { STORIES } from '@/lib/stories';

// ✏️  Price to unlock the full online SIRAT 01. Same price as the website's "Unlock full issue" section.
export const SIRAT01_PRICE = 'RM13.90';

/**
 * "Read more / Unlock full issue" card. The shorts and openings are free; the full stories and
 * the whole magazine are behind RM13.90. Real payment isn't switched on yet: the button opens the
 * demo checkout (components/MockCheckout.tsx), which unlocks SIRAT 01 on this device. Once unlocked,
 * the card turns into a short "unlocked" note with a link to the full issue.
 */
export function UnlockCard({ showCover = true }: { showCover?: boolean }) {
  const { t } = useLang();
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [open, setOpen] = useState(false);
  const [paid, setPaid] = useState(false);
  const { unlocked, unlock } = useDemoUnlock();
  const n = STORIES.length;
  if (unlocked && !open)
    return (
      <Gradient style={{ borderRadius: 16, padding: space.xl, marginTop: space.xl, gap: space.sm }}>
        <Kicker color={colors.gold}>{t('SIRAT 01 · Unlocked', 'SIRAT 01 · Telah dibuka')}</Kicker>
        <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.parchment }}>
          {t(`All ${n} stories are open`, `Kesemua ${n} kisah telah dibuka`)}
        </Text>
        <Button
          title={t('Read the full issue', 'Baca isu penuh')}
          variant="gold"
          onPress={() => router.push(`/reader/${MOCK_ISSUE_ID}`)}
          style={{ alignSelf: wide ? 'flex-start' : 'stretch', marginTop: space.sm }}
        />
      </Gradient>
    );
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
            t(`${n} full stories across the Malay, Chinese and Indian Chronicles`, `${n} kisah penuh daripada Nukilan Melayu, Cina dan India`),
            t('Read on your phone or computer, any time', 'Baca di telefon atau komputer, bila-bila masa'),
            t(
              'Published by INKSPIRE — an independent Malaysian culture & folklore magazine',
              'Diterbitkan oleh INKSPIRE — penerbitan majalah budaya & cerita rakyat Malaysia',
            ),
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
          onPress={() => setOpen(true)}
          style={{ marginTop: space.md, alignSelf: wide ? 'flex-start' : 'stretch' }}
        />
        <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: 'rgba(246,241,231,0.7)', marginTop: space.sm }}>
          {t('Demo checkout: no real payment is taken.', 'Pembayaran demo: tiada bayaran sebenar diambil.')}
        </Text>
        <MockCheckout
          visible={open}
          kind="issue"
          lines={[{ label: t('SIRAT 01 · Full issue (online)', 'SIRAT 01 · Isu penuh (dalam talian)'), amount_cents: 1390 }]}
          onPaid={() => setPaid(true)}
          onClose={() => {
            // Unlock when the sheet closes, so the success screen isn't swept away mid-view.
            setOpen(false);
            if (paid) unlock();
          }}
          onDone={() => {
            setOpen(false);
            unlock();
            router.push(`/reader/${MOCK_ISSUE_ID}`);
          }}
          doneLabel={t('Start reading', 'Mula membaca')}
        />
      </View>
    </Gradient>
  );
}
