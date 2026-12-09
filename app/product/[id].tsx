import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Text } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Body, Button, Chip, ErrorText, Heading, Loading, Row, Screen, Title } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useCart } from '@/lib/cart';
import { rm } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cart = useCart();
  const [variant, setVariant] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);
  const { data: p, loading, error } = useQuery(
    async () => must<Product>(await supabase.from('products').select('*').eq('id', id).single()),
    [id],
  );

  if (loading) return <Loading />;
  if (!p) return <Screen><ErrorText text={error ?? 'Product not found'} /></Screen>;

  const needsVariant = p.variants.length > 0;
  const soldOut = p.stock <= 0;

  function add() {
    if (needsVariant && !variant) return setMsg('Please choose an option first.');
    cart.add(p!, variant, qty);
    setMsg(null);
    router.push('/cart');
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: p.kind === 'hardcopy' ? 'Magazine' : 'Merch' }} />
      {p.image_url ? (
        <Image source={{ uri: p.image_url }} style={{ width: '100%', aspectRatio: 1, borderRadius: 12 }} />
      ) : (
        <Placeholder label={p.kind === 'hardcopy' ? 'SIRAT' : 'MERCH'} />
      )}
      <Title>{p.name}</Title>
      <Text style={{ fontSize: 22, fontWeight: '800', color: colors.accent, marginBottom: 8 }}>{rm(p.price_cents)}</Text>
      <Row style={{ marginBottom: 8 }}>
        {soldOut ? <Badge label="Sold out" tone="bad" /> : <Badge label={`${p.stock} in stock`} tone={p.stock < 10 ? 'warn' : 'good'} />}
        {p.includes_digital && <Badge label="Includes online edition" tone="good" />}
      </Row>
      <Body>{p.description}</Body>

      {needsVariant && (
        <>
          <Heading>Choose an option</Heading>
          <Row style={{ flexWrap: 'wrap' }}>
            {p.variants.map((v) => (
              <Chip key={v} label={v} selected={variant === v} onPress={() => setVariant(v)} />
            ))}
          </Row>
        </>
      )}

      <Heading>Quantity</Heading>
      <Row>
        <Chip label="−" onPress={() => setQty(Math.max(1, qty - 1))} />
        <Text style={{ fontSize: 18, fontWeight: '700', minWidth: 32, textAlign: 'center' }}>{qty}</Text>
        <Chip label="+" onPress={() => setQty(Math.min(p.stock, qty + 1))} />
      </Row>

      <ErrorText text={msg} />
      <Button title={soldOut ? 'Sold out' : `Add to cart · ${rm(p.price_cents * qty)}`} onPress={add} disabled={soldOut} style={{ marginTop: 16 }} />
    </Screen>
  );
}
