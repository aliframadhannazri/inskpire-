import { Stack, useLocalSearchParams } from 'expo-router';
import { Image, Text, useWindowDimensions } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Body, Card, ErrorText, Heading, Loading, Row, Screen, Title } from '@/components/ui';
import { colors, fonts, maxWidth, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { localize } from '@/lib/merch';
import { rm } from '@/lib/money';
import { productImage } from '@/lib/productImages';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_PRODUCTS, orOffline } from '@/lib/offline';

// Draft version: the shop only shows items. Online ordering and payment are not part of this draft.
export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const side = Math.min(width, maxWidth, 560) - space.xl * 2;
  const { lang } = useLang();
  const { data: raw, loading, error } = useQuery(
    async () =>
      orOffline(
        async () => must<Product>(await supabase.from('products').select('*').eq('id', id).single()),
        OFFLINE_PRODUCTS.find((x) => x.id === id) ?? (null as unknown as Product),
      ),
    [id],
  );

  if (loading) return <Loading />;
  if (!raw) return <Screen><ErrorText text={error ?? 'Product not found'} /></Screen>;
  const p = localize(raw, lang === 'en' ? 0 : 1);

  const soldOut = p.stock <= 0;
  const img = productImage(p);

  return (
    <Screen style={{ maxWidth: 608 }}>
      <Stack.Screen options={{ title: p.kind === 'hardcopy' ? 'Magazine' : 'Merch' }} />
      {img ? (
        <Image source={img} style={{ width: side, height: side, marginBottom: space.lg }} />
      ) : (
        <Placeholder label={p.kind === 'hardcopy' ? 'SIRAT' : 'MERCH'} />
      )}
      <Title>{p.name}</Title>
      <Text style={{ fontSize: 20, fontFamily: fonts.sansMedium, color: colors.rose, marginBottom: 8 }}>{rm(p.price_cents)}</Text>
      <Row style={{ marginBottom: 8 }}>
        {soldOut ? <Badge label="Sold out" tone="bad" /> : <Badge label="Available" tone="good" />}
        {p.includes_digital && <Badge label="Includes online edition" tone="good" />}
      </Row>
      <Body>{p.description}</Body>

      {p.variants.length > 0 && (
        <>
          <Heading>Options</Heading>
          <Body>{p.variants.join(' · ')}</Body>
        </>
      )}

      <Card style={{ marginTop: 16 }}>
        <Body>Online ordering is coming soon. For now, get yours from the Inkspire team.</Body>
      </Card>
    </Screen>
  );
}
