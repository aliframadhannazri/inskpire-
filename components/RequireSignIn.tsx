import { router } from 'expo-router';
import { Body, Button, Card } from './ui';

export function RequireSignIn({ message }: { message: string }) {
  return (
    <Card>
      <Body style={{ marginBottom: 12 }}>{message}</Body>
      <Button title="Sign in or create account" onPress={() => router.push('/sign-in')} />
    </Card>
  );
}
