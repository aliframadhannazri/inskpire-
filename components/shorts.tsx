import { router } from 'expo-router';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { SHORTS, type Short } from '@/lib/shorts';

function open(url: string) {
  Linking.openURL(url).catch(() => {});
}

/** Opens the Shorts tab at a given clip. */
export function openShort(id: string) {
  router.push({ pathname: '/shorts', params: { start: id } });
}

/** 9:16 thumbnail card: poster, play badge, duration and label. */
export function ShortCard({ s, width = 150, dark }: { s: Short; width?: number; dark?: boolean }) {
  const height = (width * 16) / 9;
  const { t } = useLang();
  return (
    <Pressable onPress={() => openShort(s.id)} style={({ pressed }) => ({ width, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ width, height, backgroundColor: colors.plumDeep, borderWidth: 1, borderColor: 'rgba(198,161,91,0.45)', overflow: 'hidden' }}>
        {s.poster ? (
          <Image source={s.poster} style={{ width, height }} resizeMode="cover" />
        ) : (
          <View style={{ flex: 1, padding: space.md, justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: colors.parchment }}>{s.title}</Text>
          </View>
        )}
        <View
          style={{
            position: 'absolute',
            left: 8,
            bottom: 8,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            height: 30,
            paddingHorizontal: 11,
            borderRadius: 15,
            backgroundColor: colors.gold,
          }}>
          <Text style={{ color: colors.ink, fontSize: 10 }}>▶</Text>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: colors.ink }}>{t('Watch Tale', 'Tonton Kisah')}</Text>
        </View>
        {s.duration ? (
          <View style={{ position: 'absolute', right: 8, top: 8, backgroundColor: 'rgba(28,25,23,0.75)', paddingHorizontal: 6, paddingVertical: 2 }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: colors.parchment }}>{s.duration}</Text>
          </View>
        ) : null}
      </View>
      <Text
        style={{
          fontFamily: fonts.sansSemi,
          fontSize: 10,
          letterSpacing: 1.4,
          textTransform: 'uppercase',
          color: colors.gold,
          marginTop: space.sm,
        }}>
        {t(s.label[0], s.label[1])}
      </Text>
      <Text numberOfLines={2} style={{ fontFamily: fonts.displaySemi, fontSize: 14, lineHeight: 19, color: dark ? colors.parchment : colors.ink, marginTop: 2 }}>
        {t(s.caption[0], s.caption[1])}
      </Text>
    </Pressable>
  );
}

/** Horizontal row of short thumbnails, for Home and Read. */
export function ShortsStrip({ items = SHORTS, width, dark }: { items?: Short[]; width?: number; dark?: boolean }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.lg }}>
      {items.map((s) => (
        <ShortCard key={s.id} s={s} width={width} dark={dark} />
      ))}
    </ScrollView>
  );
}

/** TikTok / Instagram / YouTube buttons. Missing links show as "soon". */
export function ShortLinks({ s, compact }: { s: Short; compact?: boolean }) {
  const { t } = useLang();
  const items = [
    { key: 'tiktok', label: 'TikTok', url: s.links.tiktok },
    { key: 'instagram', label: 'Instagram', url: s.links.instagram },
    { key: 'youtube', label: 'YouTube', url: s.links.youtube },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: compact ? 6 : space.sm }}>
      {items.map((i) => (
        <Pressable
          key={i.key}
          disabled={!i.url}
          onPress={() => i.url && open(i.url)}
          style={({ pressed }) => ({
            borderWidth: 1,
            borderColor: 'rgba(246,241,231,0.7)',
            paddingVertical: compact ? 9 : 7,
            paddingHorizontal: compact ? 8 : 11,
            opacity: !i.url ? 0.45 : pressed ? 0.7 : 1,
          })}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.1, color: colors.parchment, textTransform: 'uppercase' }}>
            {compact ? (i.url ? `${i.label} ↗` : i.label) : i.url ? `${i.label} ↗` : `${i.label} · ${t('soon', 'akan datang')}`}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
