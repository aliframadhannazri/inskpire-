import { router } from 'expo-router';
import { AdminGate } from '@/components/AdminGate';
import { Badge, Body, Button, Card, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { rm } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function AdminProducts() {
  const { data, loading, error } = useQuery(async () =>
    must<Product[]>(await supabase.from('products').select('*').order('kind').order('created_at')),
  );
  return (
    <AdminGate>
      <Screen>
        <Button title="Add product" onPress={() => router.push('/admin/product-edit')} />
        <ErrorText text={error} />
        {loading && <Loading />}
        {data?.map((p) => (
          <Card key={p.id} onPress={() => router.push({ pathname: '/admin/product-edit', params: { id: p.id } })}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body style={{ fontWeight: '700', flex: 1 }}>{p.name}</Body>
              <Body>{rm(p.price_cents)}</Body>
            </Row>
            <Row style={{ marginTop: 6 }}>
              <Badge label={p.kind === 'hardcopy' ? 'Magazine' : 'Merch'} />
              <Badge label={`Stock ${p.stock}`} tone={p.stock < 10 ? 'warn' : 'good'} />
              {!p.active && <Badge label="Hidden" tone="bad" />}
            </Row>
          </Card>
        ))}
      </Screen>
    </AdminGate>
  );
}
