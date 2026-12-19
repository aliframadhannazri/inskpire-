import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Pressable, Text, View } from 'react-native';
import { Gradient, Kicker } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { rm } from '@/lib/money';
import { productImage } from '@/lib/productImages';
import type { Product } from '@/lib/types';

/**
 * Rotating 3D showcase of the real product photos: the photos sit on a ring that turns when you
 * drag it (or tap the arrows). The photo at the front is named below with its price.
 */
export function MerchShowcase({ items, width }: { items: Product[]; width: number }) {
  const { t } = useLang();
  const n = items.length;
  const step = 360 / Math.max(n, 1);
  const [angle, setAngle] = useState(0);
  const start = useRef(0);
  const angleRef = useRef(0);
  angleRef.current = angle;

  const cardW = Math.min(220, width * 0.46);
  const cardH = cardW * 1.25;
  const radius = Math.min(width * 0.36, cardW * 1.25);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: () => {
          start.current = angleRef.current;
        },
        onPanResponderMove: (_e, g) => setAngle(start.current + g.dx * 0.5),
        onPanResponderRelease: () => setAngle((a) => Math.round(a / step) * step),
        onPanResponderTerminate: () => setAngle((a) => Math.round(a / step) * step),
      }),
    [step],
  );

  if (!n) return null;
  // Which item is at the front: the one whose angle is closest to 0.
  const front = (((Math.round(-angle / step) % n) + n) % n) as number;
  const p = items[front];

  const turn = (dir: 1 | -1) => setAngle((a) => Math.round(a / step) * step + dir * step);

  return (
    <Gradient style={{ borderRadius: 16, paddingVertical: space.xl, marginBottom: space.xl, overflow: 'hidden' }}>
      <Kicker color={colors.gold} style={{ textAlign: 'center' }}>
        {t('Drag to spin', 'Seret untuk pusing')}
      </Kicker>
      <View {...pan.panHandlers} style={{ height: cardH + 40, alignItems: 'center', justifyContent: 'center' }}>
        {items.map((it, i) => {
          const a = angle + i * step;
          const rad = (a * Math.PI) / 180;
          const z = Math.cos(rad); // 1 = front, -1 = back
          const depth = (z + 1) / 2;
          const img = productImage(it);
          return (
            <Pressable
              key={it.id}
              onPress={() => (i === front ? router.push(`/product/${it.id}`) : setAngle(-i * step))}
              accessibilityLabel={it.name}
              style={{
                position: 'absolute',
                width: cardW,
                height: cardH,
                zIndex: Math.round(depth * 100),
                opacity: 0.3 + 0.7 * depth,
                transform: [
                  { perspective: 1200 },
                  { translateX: Math.sin(rad) * radius },
                  { rotateY: `${a}deg` },
                  { scale: 0.62 + 0.38 * depth },
                ],
                borderRadius: 12,
                overflow: 'hidden',
                borderWidth: 1.5,
                borderColor: 'rgba(198,161,91,0.5)',
                backgroundColor: colors.plumDeep,
                backfaceVisibility: 'hidden',
              }}>
              {img && <Image source={img} style={{ width: cardW, height: cardH }} resizeMode="cover" />}
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.lg, paddingHorizontal: space.lg }}>
        <Arrow label="‹" a11y={t('Previous', 'Sebelum')} onPress={() => turn(1)} />
        <View style={{ flex: 1, maxWidth: 420, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: colors.parchment, textAlign: 'center' }}>{p.name}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.gold, marginTop: 2 }}>{rm(p.price_cents)}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: 'rgba(246,241,231,0.8)', textAlign: 'center', marginTop: 4 }}>
            {p.description}
          </Text>
        </View>
        <Arrow label="›" a11y={t('Next', 'Seterusnya')} onPress={() => turn(-1)} />
      </View>
    </Gradient>
  );
}

function Arrow({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: colors.gold,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}>
      <Text style={{ color: colors.gold, fontSize: 24, lineHeight: 26 }}>{label}</Text>
    </Pressable>
  );
}
