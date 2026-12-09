import { router } from 'expo-router';
import { AdminGate } from '@/components/AdminGate';
import { Body, Card, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@/lib/useQuery';

const LINKS = [
  { href: '/admin/orders', title: 'Orders', sub: 'Mark orders packed, shipped or ready for pickup' },
  { href: '/admin/products', title: 'Products', sub: 'Hardcopies and merch: prices, stock, photos' },
  { href: '/admin/issues', title: 'Magazine issues', sub: 'Online editions: pages, price, release date' },
  { href: '/admin/submissions', title: 'Submissions', sub: 'Review reader stories and set the theme' },
  { href: '/admin/settings', title: 'Store settings', sub: 'Delivery fee, pickup location, word limits' },
] as const;

export default function AdminHome() {
  const { data } = useQuery(async () => {
    const [o, s] = await Promise.all([
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'paid'),
      supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('status', 'received'),
    ]);
    return { toPack: o.count ?? 0, newStories: s.count ?? 0 };
  });

  return (
    <AdminGate>
      <Screen>
        <Title>Inkspire admin</Title>
        <Body muted style={{ marginBottom: 16 }}>
          {data ? `${data.toPack} paid orders to pack · ${data.newStories} new stories to review` : ' '}
        </Body>
        {LINKS.map((l) => (
          <Card key={l.href} onPress={() => router.push(l.href)}>
            <Body style={{ fontWeight: '800' }}>{l.title}</Body>
            <Body muted>{l.sub}</Body>
          </Card>
        ))}
      </Screen>
    </AdminGate>
  );
}
