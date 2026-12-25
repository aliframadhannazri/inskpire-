import { Image, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts, space } from '@/constants/theme';
import { rm } from '@/lib/money';
import { productImage } from '@/lib/productImages';
import type { Product } from '@/lib/types';
import { Badge } from './ui';
import { useLang } from '@/lib/i18n';
import { localize } from '@/lib/merch';

/** Lookbook card: tall photo, issue-style number, serif name, price. */
export function ProductCard({ p: raw, width, index }: { p: Product; width: number; index?: number }) {
  const { lang, t } = useLang();
  const p = localize(raw, lang === 'en' ? 0 : 1);
  const img = productImage(p);
  const imgH = Math.round((width - 2) * 1.25);
  return (
    <Pressable
      onPress={() => router.push(`/product/${p.id}`)}
      style={({ pressed }) => ({ width, marginBottom: space.xl, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line }}>
        {img ? (
          <Image source={img} style={{ width: width - 2, height: imgH }} resizeMode="cover" />
        ) : (
          <Placeholder label={p.kind === 'hardcopy' ? 'SIRAT' : 'MERCH'} ratio={4 / 5} />
        )}
        {p.stock <= 0 && (
          <View style={{ position: 'absolute', top: 8, left: 8 }}>
            <Badge label={t('Sold out', 'Habis dijual')} tone="bad" />
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: 1.6, color: colors.gold }}>
          {index !== undefined ? `NO. ${String(index + 1).padStart(2, '0')}` : p.kind === 'hardcopy' ? t('MAGAZINE', 'MAJALAH') : t('MERCH', 'BARANGAN')}
        </Text>
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.ink }}>{rm(p.price_cents)}</Text>
      </View>
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 17, lineHeight: 22, color: colors.ink, marginTop: 4 }}>{p.name}</Text>
      {p.includes_digital && (
        <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 }}>{t('Includes online edition', 'Termasuk edisi dalam talian')}</Text>
      )}
    </Pressable>
  );
}

export function Placeholder({ label, ratio = 1 }: { label: string; ratio?: number }) {
  return (
    <View
      style={{ width: '100%', aspectRatio: ratio, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.gold, fontFamily: fonts.display, fontSize: 22, letterSpacing: 4 }}>{label}</Text>
    </View>
  );
}
