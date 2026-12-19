import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { PageHead } from '@/components/editorial';
import { Merch3D } from '@/components/Merch3D';
import { ProductCard } from '@/components/ProductCard';
import { Chip, Empty, ErrorText, Loading, Row, Rule, Screen } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const FILTERS = [
  { key: 'all', label: ['All', 'Semua'] },
  { key: 'merch', label: ['Merch', 'Merch'] },
  { key: 'hardcopy', label: ['Magazines', 'Majalah'] },
] as const;

export default function Shop() {
  const { width } = useWindowDimensions();
  const { t } = useLang();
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
        kicker={t('The Inkspire Studio · Lookbook', 'Studio Inkspire · Katalog')}
        title={t('Objects for slow reading', 'Barangan untuk bacaan santai')}
        intro={t(
          'Small things made alongside SIRAT: for journaling, for writing by candlelight, for carrying a little warisan with you.',
          'Barangan kecil yang dibuat bersama SIRAT: untuk berjurnal, menulis di bawah cahaya lilin, dan membawa sedikit warisan bersama anda.',
        )}
      />
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.plum, textTransform: 'uppercase', marginBottom: space.sm }}>
        {t('3D studio · drag to spin', 'Studio 3D · seret untuk pusing')}
      </Text>
      <Merch3D />
      <View style={{ height: space.xl }} />
      <Row style={{ marginBottom: space.xl, flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={t(f.label[0], f.label[1])} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </Row>
      <ErrorText text={error} />
      {list.length === 0 && <Empty text={t('Nothing here yet. Check back soon.', 'Belum ada lagi. Datang semula nanti.')} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} width={cardW} />
        ))}
      </View>
      <Rule ornament />
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 15, color: colors.muted, textAlign: 'center' }}>
        {t('Online ordering is coming soon. For now, get yours from the Inkspire team.', 'Tempahan dalam talian akan datang. Buat masa ini, dapatkan daripada pasukan Inkspire.')}
      </Text>
    </Screen>
  );
}
