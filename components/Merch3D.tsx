import * as WebBrowser from 'expo-web-browser';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';

// On phones the 3D studio opens the website's 3D section in the browser.
// (The web version of the app shows it inline: see Merch3D.web.tsx.)
const STUDIO_URL = 'https://claude.ai/artifact/2ShanKQedrwgvQDJ2hdVXp#studio';

export function Merch3D() {
  const { t } = useLang();
  return (
    <View style={{ backgroundColor: colors.plumDeep, padding: space.xl, borderRadius: 18, alignItems: 'center' }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.gold, textAlign: 'center' }}>
        {t('Spin the merch in 3D', 'Pusing merch dalam 3D')}
      </Text>
      <Button
        title={t('Open the 3D studio ↗', 'Buka studio 3D ↗')}
        variant="gold"
        onPress={() => WebBrowser.openBrowserAsync(STUDIO_URL).catch(() => {})}
        style={{ marginTop: space.lg }}
      />
    </View>
  );
}
