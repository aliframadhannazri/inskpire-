import * as WebBrowser from 'expo-web-browser';
import { Text, View } from 'react-native';
import { Button, Gradient, Kicker } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';

// ✏️  The anonymous story form (Jotform), same as the website's "Share my story" button.
//     Paste a new link here if the form changes. Use the PUBLIC form link (form.jotform.com/...),
//     never the builder link.
export const ANON_FORM_URL = 'https://form.jotform.com/263422969777071';

export function openAnonForm() {
  WebBrowser.openBrowserAsync(ANON_FORM_URL).catch(() => {});
}

/** Plum card: share a pantang larang anonymously, by voice or chat. */
export function AnonShareCard() {
  const { t } = useLang();
  return (
    <Gradient style={{ padding: space.xl, borderWidth: 1.5, borderColor: 'rgba(198,161,91,0.4)', borderRadius: 16, marginTop: space.xl }}>
      <Kicker color={colors.gold}>{t('Anonymous · No sign-in needed', 'Tanpa nama · Tak perlu log masuk')}</Kicker>
      <Text style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: colors.parchment }}>
        {t('Got a pantang larang story? Tell us, no name needed.', 'Ada kisah pantang larang? Ceritakan, tanpa nama.')}
      </Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: 'rgba(246,241,231,0.82)', marginTop: space.sm }}>
        {t(
          'Answer three short questions by voice or by chat. We never ask who you are. Stories may be picked for the next SIRAT issue.',
          'Jawab tiga soalan pendek melalui suara atau sembang. Kami tidak bertanya siapa anda. Kisah terpilih mungkin masuk isu SIRAT seterusnya.',
        )}
      </Text>
      <Button title={t('Share my story anonymously ↗', 'Kongsi kisah saya tanpa nama ↗')} variant="gold" onPress={openAnonForm} style={{ marginTop: space.lg, alignSelf: 'flex-start' }} />
    </Gradient>
  );
}
