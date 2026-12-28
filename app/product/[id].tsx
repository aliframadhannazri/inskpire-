import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import { MockCheckout } from '@/components/MockCheckout';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Body, Button, Chip, ErrorText, Heading, Loading, Row, Screen, Title } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { localize } from '@/lib/merch';
import { rm } from '@/lib/money';
import { productImage } from '@/lib/productImages';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_PRODUCTS, orOffline } from '@/lib/offline';

// Product page. "Buy" opens the demo checkout (components/MockCheckout.tsx): no real payment, nothing stored.
export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const side = Math.min(width, maxWidth, 560) - space.xl * 2;
  const { lang, t } = useLang();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);
  const { data: raw, loading, error } = useQuery(
    async () =>
      orOffline(
        async () => must<Product>(await supabase.from('products').select('*').eq('id', id).single()),
        OFFLINE_PRODUCTS.find((x) => x.id === id) ?? (null as unknown as Product),
      ),
    [id],
  );

  if (loading) return <Loading />;
  if (!raw) return <Screen><ErrorText text={error ?? t('Product not found', 'Produk tidak ditemui')} /></Screen>;
  const p = localize(raw, lang === 'en' ? 0 : 1);

  const soldOut = p.stock <= 0;
  const img = productImage(p);

  return (
    <Screen style={{ maxWidth: 608 }}>
      <Stack.Screen options={{ title: p.kind === 'hardcopy' ? t('Magazine', 'Majalah') : t('Merch', 'Barangan') }} />
      {img ? (
        <Image source={img} style={{ width: side, height: side, marginBottom: space.lg }} />
      ) : (
        <Placeholder label={p.kind === 'hardcopy' ? 'SIRAT' : 'MERCH'} />
      )}
      <Title>{p.name}</Title>
      <Text style={{ fontSize: 20, fontFamily: fonts.sansMedium, color: colors.rose, marginBottom: 8 }}>{rm(p.price_cents)}</Text>
      <Row style={{ marginBottom: 8 }}>
        {soldOut ? <Badge label={t('Sold out', 'Habis dijual')} tone="bad" /> : <Badge label={t('Available', 'Ada stok')} tone="good" />}
        {p.includes_digital && <Badge label={t('Includes online edition', 'Termasuk edisi dalam talian')} tone="good" />}
      </Row>
      <Body>{p.description}</Body>

      {p.variants.length > 0 && (
        <>
          <Heading>{t('Size', 'Saiz')}</Heading>
          <Row>
            {p.variants.map((v) => (
              <Chip key={v} label={v} selected={size === v} onPress={() => setSize(v)} />
            ))}
          </Row>
          {tried && !size && (
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.danger, marginTop: 6 }}>
              {t('Choose a size first.', 'Pilih saiz dahulu.')}
            </Text>
          )}
        </>
      )}

      <Heading>{t('Quantity', 'Kuantiti')}</Heading>
      <Row style={{ alignItems: 'center' }}>
        <Chip label="−" onPress={() => setQty((q) => Math.max(1, q - 1))} />
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 17, color: colors.ink, minWidth: 28, textAlign: 'center' }}>{qty}</Text>
        <Chip label="+" onPress={() => setQty((q) => Math.min(10, q + 1))} />
      </Row>

      <View style={{ marginTop: space.xl }}>
        <Button
          title={t(`Buy now · ${rm(p.price_cents * qty)}`, `Beli sekarang · ${rm(p.price_cents * qty)}`)}
          disabled={soldOut}
          onPress={() => {
            setTried(true);
            if (p.variants.length > 0 && !size) return;
            setOpen(true);
          }}
        />
        <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: space.sm, textAlign: 'center' }}>
          {t('Demo checkout: no real payment is taken and nothing is shipped.', 'Pembayaran demo: tiada bayaran sebenar diambil dan tiada barang dihantar.')}
        </Text>
      </View>

      <MockCheckout
        visible={open}
        kind="order"
        lines={[{ label: `${qty} × ${p.name}${size ? ` (${size})` : ''}`, amount_cents: p.price_cents * qty }]}
        onClose={() => setOpen(false)}
      />
    </Screen>
  );
}
