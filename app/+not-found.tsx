import { Link, Stack } from 'expo-router';
import { Screen, Title } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useLang } from '@/lib/i18n';

export default function NotFound() {
  const { t } = useLang();
  return (
    <Screen>
      <Stack.Screen options={{ title: t('Not found', 'Tidak ditemui') }} />
      <Title>{t("This page doesn't exist.", 'Halaman ini tidak wujud.')}</Title>
      <Link href="/" style={{ color: colors.accent, fontWeight: '700', marginTop: 12 }}>
        {t('Go to Home', 'Ke Utama')}
      </Link>
    </Screen>
  );
}
