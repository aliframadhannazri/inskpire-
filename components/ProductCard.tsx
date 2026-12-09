import { Image, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/constants/theme';
import { rm } from '@/lib/money';
import { productImage } from '@/lib/productImages';
import type { Product } from '@/lib/types';
import { Badge, Body, Card } from './ui';

export function ProductCard({ p, width }: { p: Product; width?: number | `${number}%` }) {
  const img = productImage(p);
  return (
    <Card style={{ width: width ?? '48%', padding: 0, overflow: 'hidden' }} onPress={() => router.push(`/product/${p.id}`)}>
      {img ? (
        <Image source={img} style={{ width: '100%', aspectRatio: 1 }} />
      ) : (
        <Placeholder label={p.kind === 'hardcopy' ? 'SIRAT' : 'MERCH'} />
      )}
      <Body style={{ fontWeight: '700', paddingHorizontal: 12, paddingTop: 10 }}>{p.name}</Body>
      <Body style={{ color: colors.accent, fontWeight: '700', paddingHorizontal: 12, paddingBottom: 6 }}>{rm(p.price_cents)}</Body>
      <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
        {p.stock <= 0 ? <Badge label="Sold out" tone="bad" /> : p.includes_digital ? <Badge label="+ Online" tone="good" /> : null}
      </View>
    </Card>
  );
}

export function Placeholder({ label, ratio = 1 }: { label: string; ratio?: number }) {
  return (
    <View
      style={{ width: '100%', aspectRatio: ratio, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 20, letterSpacing: 3 }}>{label}</Text>
    </View>
  );
}
