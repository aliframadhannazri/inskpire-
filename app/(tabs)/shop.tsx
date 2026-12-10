import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { PageHead } from '@/components/editorial';
import { ProductCard } from '@/components/ProductCard';
import { Chip, Empty, ErrorText, Loading, Row, Rule, Screen } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'merch', label: 'Merch' },
  { key: 'hardcopy', label: 'Magazines' },
] as const;

export default function Shop() {
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
  const { data, loading, error } = useQuery(async () =>
    must<Product[]>(await supabase.from('products').select('*').eq('active', true).order('kind', { ascending: false }).order('created_at')),
  );

  if (loading) return <Loading />;
  const list = (data ?? [])
    .filter((p) => filter === 'all' || p.kind === filter)
    .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'merch' ? -1 : 1));
  const cols = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const inner = Math.min(width, maxWidth) - space.xl * 2;
  const gap = space.lg;
  const cardW = Math.floor((inner - gap * (cols - 1)) / cols);

  return (
    <Screen>
      <PageHead
        kicker="The Inkspire Studio · Lookbook"
        title="Objects for slow reading"
        intro="Small things made alongside SIRAT: for journaling, for writing by candlelight, for carrying a little warisan with you."
      />
      <Row style={{ marginBottom: space.xl, flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </Row>
      <ErrorText text={error} />
      {list.length === 0 && <Empty text="Nothing here yet. Check back soon." />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} width={cardW} />
        ))}
      </View>
      <Rule ornament />
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 15, color: colors.muted, textAlign: 'center' }}>
        Online ordering is coming soon. For now, get yours from the Inkspire team.
      </Text>
    </Screen>
  );
}
