import { Link, Stack } from 'expo-router';
import { Body, Screen, Title } from '@/components/ui';
import { colors } from '@/constants/theme';

export default function NotFound() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Not found' }} />
      <Title>This page doesn't exist.</Title>
      <Link href="/" style={{ color: colors.accent, fontWeight: '700', marginTop: 12 }}>
        Go to Home
      </Link>
    </Screen>
  );
}
