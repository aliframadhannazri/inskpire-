import { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { Body, Loading, Screen } from './ui';

export function AdminGate({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (!profile?.is_admin)
    return (
      <Screen>
        <Body>This area is for the Inkspire team only.</Body>
      </Screen>
    );
  return <>{children}</>;
}
