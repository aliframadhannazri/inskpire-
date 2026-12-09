import { useState } from 'react';
import { View } from 'react-native';
import { ProductCard } from '@/components/ProductCard';
import { Chip, Empty, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'hardcopy', label: 'Magazines' },
  { key: 'merch', label: 'Merch' },
] as const;

export default function Shop() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
  const { data, loading, error } = useQuery(async () =>
    must<Product[]>(await supabase.from('products').select('*').eq('active', true).order('kind').order('created_at')),
  );

  if (loading) return <Loading />;
  const list = (data ?? []).filter((p) => filter === 'all' || p.kind === filter);

  return (
    <Screen>
      <Row style={{ marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </Row>
      <ErrorText text={error} />
      {list.length === 0 && <Empty text="Nothing here yet. Check back soon!" />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {list.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </View>
    </Screen>
  );
}
