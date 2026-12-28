import { router } from 'expo-router';
import { Body, Button, Card } from './ui';
import { useLang } from '@/lib/i18n';

export function RequireSignIn({ message }: { message: string }) {
  const { t } = useLang();
  return (
    <Card>
      <Body style={{ marginBottom: 12 }}>{message}</Body>
      <Button title={t('Sign in or create account', 'Log masuk atau daftar akaun')} onPress={() => router.push('/sign-in')} />
    </Card>
  );
}
