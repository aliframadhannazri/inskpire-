import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { PageHead } from '@/components/editorial';
import { MerchShowcase } from '@/components/MerchShowcase';
import { ProductCard } from '@/components/ProductCard';
import { localize, merchOrder } from '@/lib/merch';
import { Chip, Empty, ErrorText, Loading, Row, Rule, Screen } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_PRODUCTS, orOffline } from '@/lib/offline';

const FILTERS = [
  { key: 'all', label: ['All', 'Semua'] },
  { key: 'merch', label: ['Merch', 'Merch'] },
  { key: 'hardcopy', label: ['Magazines', 'Majalah'] },
] as const;

export default function Shop() {
  const { width } = useWindowDimensions();
  const { t, lang } = useLang();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
  const { data, loading, error } = useQuery(async () =>
    orOffline(async () => must<Product[]>(await supabase.from('products').select('*').eq('active', true).order('kind', { ascending: false }).order('created_at')), OFFLINE_PRODUCTS),
  );

  if (loading) return <Loading />;
  const list = (data ?? [])
    .filter((p) => filter === 'all' || p.kind === filter)
    .sort((a, b) => (a.kind === b.kind ? merchOrder(a, b) : a.kind === 'merch' ? -1 : 1));
  const merch = list.filter((p) => p.kind === 'merch').map((p) => localize(p, lang === 'en' ? 0 : 1));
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
      <Row style={{ marginBottom: space.xl, flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={t(f.label[0], f.label[1])} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </Row>
      <ErrorText text={error} />
      {merch.length > 0 && <MerchShowcase items={merch} width={inner} />}
      {list.length === 0 && <Empty text={t('Nothing here yet. Check back soon.', 'Belum ada lagi. Datang semula nanti.')} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} width={cardW} />
        ))}
      </View>
      <Rule ornament />
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 15, color: colors.muted, textAlign: 'center' }}>
        {t('Tap an item to order it. Checkout is a demo for now: no real payment is taken.', 'Tekan satu barang untuk menempah. Pembayaran masih demo: tiada bayaran sebenar diambil.')}
      </Text>
    </Screen>
  );
}
