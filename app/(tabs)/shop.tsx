import { Editions } from '@/components/showcase';
import { Text, useWindowDimensions, View } from 'react-native';
import { PageHead } from '@/components/editorial';
import { Merch3D } from '@/components/Merch3D';
import { MerchShowcase } from '@/components/MerchShowcase';
import { ProductCard } from '@/components/ProductCard';
import { localize, MERCH, merchOrder } from '@/lib/merch';
import { Empty, ErrorText, Loading, Rule, Screen } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_PRODUCTS, orOffline } from '@/lib/offline';

// Same five items as the website's shop (lib/merch.ts). Print-magazine rows in the database aren't sold here.
const SHOP_IDS = new Set(MERCH.map((m) => m.id));

export default function Shop() {
  const { width } = useWindowDimensions();
  const { t, lang } = useLang();
  const { data, loading, error } = useQuery(async () =>
    orOffline(async () => must<Product[]>(await supabase.from('products').select('*').eq('active', true).order('kind', { ascending: false }).order('created_at')), OFFLINE_PRODUCTS),
  );

  if (loading) return <Loading />;
  const list = (data ?? [])
    .filter((p) => SHOP_IDS.has(p.id))
    .sort(merchOrder);
  const merch = list.filter((p) => p.kind === 'merch').map((p) => localize(p, lang === 'en' ? 0 : 1));
  const cols = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const inner = Math.min(width, maxWidth) - space.xl * 2;
  const gap = space.lg;
  const cardW = Math.floor((inner - gap * (cols - 1)) / cols);

  return (
    <Screen>
      <PageHead
        kicker={t('Collection', 'Koleksi')}
        title={t('The SIRAT Collection', 'Koleksi Eksklusif SIRAT')}
      />
      <ErrorText text={error} />
      <Editions />
      <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.ink, marginTop: space.xxl, marginBottom: space.xs }}>{t('SIRAT Companion Collectibles', 'Koleksi Pendamping SIRAT')}</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.muted, marginBottom: space.lg }}>
        {t('Objects drawn from the stories in the magazine: a jacket, a hand mirror, a journal, a candle and a pen.', 'Objek pilihan yang lahir daripada kisah-kisah dalam majalah ini: jaket, cermin tangan, diari, lilin dan pena.')}
      </Text>
      {merch.length > 0 && <MerchShowcase items={merch} width={inner} />}
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.rose, textTransform: 'uppercase', marginTop: space.xl, marginBottom: space.sm }}>
        {t('3D studio · drag to spin', 'Studio 3D · seret untuk pusing')}
      </Text>
      <Merch3D />
      <View style={{ height: space.xl }} />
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
