import { router } from 'expo-router';
import { VideoView, type VideoPlayer } from 'expo-video';
import { useState } from 'react';
import { Image, Linking, Platform, Pressable, Text, View, ViewStyle } from 'react-native';
import { colors, fonts, space } from '@/constants/theme';
import { SHOW, toSeconds, youtubeId, type Episode } from '@/lib/podcast';
import { readingMinutes, type Story } from '@/lib/stories';
import { storyDek, storyTitle } from '@/lib/storiesEn';
import { RatingLine } from './reading';
import { Gradient, Kicker, Tag } from './ui';
import { useCategoryLabel, useLang } from '@/lib/i18n';

const CATEGORY_COLOR: Record<string, string> = {
  'Malay Chronicles': colors.plum,
  'Chinese Chronicles': '#8A2F22',
  'Indian Chronicles': '#7A5A1C',
};
export const categoryColor = (c: string) => CATEGORY_COLOR[c] ?? colors.plum;

/** Story teaser: category tag, serif headline, dek, read time. */
export function StoryCard({
  s,
  style,
  compact,
  rating,
}: {
  s: Story;
  style?: ViewStyle;
  compact?: boolean;
  /** Reader rating to show under the teaser (Read tab). */
  rating?: { avg: number; votes: number } | null;
}) {
  const { t, lang } = useLang();
  const catLabel = useCategoryLabel();
  return (
    <Pressable
      onPress={() => router.push(`/article/${s.id}`)}
      style={({ pressed }) => [
        { borderTopWidth: 1, borderTopColor: colors.ink, paddingTop: space.md, paddingBottom: space.lg },
        style,
        pressed && { opacity: 0.7 },
      ]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm }}>
        <Tag label={catLabel(s.category)} color={categoryColor(s.category)} />
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11, color: colors.muted, letterSpacing: 0.6 }}>
          {readingMinutes(s)} {t('min read', 'min baca')}
        </Text>
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: compact ? 19 : 22, lineHeight: compact ? 24 : 28, color: colors.ink }}>
        {storyTitle(s, lang)}
      </Text>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 14, lineHeight: 20, color: colors.plum, marginTop: 6 }}>
        “{s.saying}”
      </Text>
      {!compact && (
        <Text numberOfLines={3} style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.muted, marginTop: 6 }}>
          {storyDek(s, lang)}
        </Text>
      )}
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.2, color: colors.ink, textTransform: 'uppercase', marginTop: space.sm }}>
        {t('By', 'Oleh')} {s.author}
      </Text>
      {rating !== undefined && (
        <View style={{ marginTop: space.sm }}>
          <RatingLine s={rating ?? undefined} />
        </View>
      )}
    </Pressable>
  );
}

/** Square cover art for an episode. Uses the uploaded image if there is one, else a designed cover. */
export function PodcastCover({ ep, size = 160 }: { ep: Episode; size?: number }) {
  const { t } = useLang();
  if (ep.cover) return <Image source={ep.cover} style={{ width: size, height: size }} />;
  const s = size / 160;
  return (
    <Gradient
      style={{
        width: size,
        height: size,
        padding: 10 * s,
        justifyContent: 'center',
        borderRadius: 18 * s,
        overflow: 'hidden',
      }}>
      <View
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: 'rgba(198,161,91,0.45)',
          borderRadius: 12 * s,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 8 * s,
        }}>
        <Text style={{ fontFamily: fonts.sansSemi, color: colors.gold, fontSize: 7 * s, letterSpacing: 2 * s }}>{SHOW.name}</Text>
        <Text style={{ color: colors.gold, fontSize: 12 * s, marginVertical: 4 * s }}>✦</Text>
        <Text style={{ fontFamily: fonts.sansSemi, color: colors.parchment, fontSize: 8 * s, letterSpacing: 2 * s }}>
          {t('EPISODE', 'EPISOD')} {ep.number}
        </Text>
        <Text
          numberOfLines={3}
          style={{
            fontFamily: fonts.displayItalic,
            color: colors.parchment,
            fontSize: 17 * s,
            lineHeight: 21 * s,
            textAlign: 'center',
            marginTop: 4 * s,
          }}>
          {ep.status === 'upcoming' ? t('Coming soon', 'Akan datang') : t(ep.title, ep.titleMs ?? ep.title)}
        </Text>
      </View>
    </Gradient>
  );
}

function open(url: string) {
  Linking.openURL(url).catch(() => {});
}

/**
 * Episode player. On the web, a YouTube link plays inside the app. Otherwise it shows the
 * player controls and opens the episode on YouTube / Spotify / TikTok.
 */
export function PodcastPlayer({ ep, player }: { ep: Episode; player?: VideoPlayer | null }) {
  const { t } = useLang();
  const [note, setNote] = useState<string | null>(null);
  if (ep.video && player) return <PodcastVideo ep={ep} player={player} />;
  const yt = youtubeId(ep.links.youtube);
  const firstLink = ep.links.youtube || ep.links.spotify || ep.links.tiktok;

  if (yt && Platform.OS === 'web')
    return (
      <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' }}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${yt}`}
          title={`${SHOW.name} ${t('Episode', 'Episod')} ${ep.number}`}
          style={{ width: '100%', height: '100%', border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </View>
    );

  return (
    <View style={{ backgroundColor: colors.plumDeep, padding: space.lg, borderWidth: 1, borderColor: 'rgba(198,161,91,0.35)' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
        <Pressable
          accessibilityLabel={t('Play episode', 'Main episod')}
          onPress={() => (firstLink ? open(firstLink) : setNote(t('This episode is coming soon.', 'Episod ini akan datang tidak lama lagi.')))}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.gold,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}>
          <Text style={{ fontSize: 20, color: colors.plumDeep, marginLeft: 4 }}>▶</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.sansSemi, color: colors.parchment, fontSize: 13 }}>
            {t('Episode', 'Episod')} {ep.number} · {t(ep.title, ep.titleMs ?? ep.title)}
          </Text>
          <View style={{ height: 3, backgroundColor: 'rgba(246,241,231,0.18)', marginTop: 10 }}>
            <View style={{ width: '0%', height: 3, backgroundColor: colors.gold }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: 'rgba(246,241,231,0.6)' }}>00:00</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: 'rgba(246,241,231,0.6)' }}>{ep.duration ?? ''}</Text>
          </View>
        </View>
      </View>
      {note && <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.gold, marginTop: space.md }}>{note}</Text>}
    </View>
  );
}

/** The episode video, played inside the app. Shows the poster until play is pressed. */
function PodcastVideo({ ep, player }: { ep: Episode; player: VideoPlayer }) {
  const { t } = useLang();
  const [started, setStarted] = useState(false);
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' }}>
      <VideoView
        player={player}
        style={{ width: '100%', height: '100%' }}
        contentFit="contain"
        nativeControls={started}
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
      />
      {!started && (
        <Pressable
          accessibilityLabel={`${t('Play episode', 'Main episod')} ${ep.number}`}
          onPress={() => {
            setStarted(true);
            player.play();
          }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {ep.poster && (
            <Image source={ep.poster} resizeMode="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />
          )}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(28,25,23,0.25)' }} />
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: colors.gold,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOpacity: 0.5,
              shadowRadius: 14,
            }}>
            <Text style={{ fontSize: 26, color: colors.plumDeep, marginLeft: 5 }}>▶</Text>
          </View>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 2, color: colors.parchment, marginTop: space.md }}>
            {t('WATCH EPISODE', 'TONTON EPISOD')} {ep.number}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** Watch / listen buttons. Missing links show as "soon". */
export function PlatformLinks({ ep, dark }: { ep: Episode; dark?: boolean }) {
  const { t } = useLang();
  const items = [
    { key: 'youtube', label: 'YouTube', url: ep.links.youtube },
    { key: 'spotify', label: 'Spotify', url: ep.links.spotify },
    { key: 'tiktok', label: 'TikTok', url: ep.links.tiktok },
  ];
  const fg = dark ? colors.parchment : colors.ink;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
      {items.map((i) => (
        <Pressable
          key={i.key}
          disabled={!i.url}
          onPress={() => i.url && open(i.url)}
          style={({ pressed }) => ({
            borderWidth: 1,
            borderColor: fg,
            paddingVertical: 9,
            paddingHorizontal: 14,
            opacity: !i.url ? 0.45 : pressed ? 0.7 : 1,
          })}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: fg, textTransform: 'uppercase' }}>
            {i.url ? `${i.label} ↗` : `${i.label} · ${t('soon', 'akan datang')}`}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Timestamped topics. Tapping one jumps the in-app video there, or opens YouTube at that moment. */
export function Chapters({ ep, player }: { ep: Episode; player?: VideoPlayer | null }) {
  const yt = youtubeId(ep.links.youtube);
  const local = !!(ep.video && player);
  return (
    <View>
      {ep.chapters.map((c, i) => (
        <Pressable
          key={i}
          disabled={!local && !yt}
          onPress={() => {
            if (local && player) {
              player.currentTime = toSeconds(c.time);
              player.play();
            } else if (yt) open(`https://www.youtube.com/watch?v=${yt}&t=${toSeconds(c.time)}s`);
          }}
          style={({ pressed }) => ({
            flexDirection: 'row',
            gap: space.lg,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.line,
            opacity: pressed ? 0.6 : 1,
          })}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.plum, width: 56 }}>{c.time}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 21, color: colors.ink, flex: 1 }}>{c.topic}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Masthead strip used at the top of each tab. */
export function PageHead({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Kicker>{kicker}</Kicker>
      <Text style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.ink }}>{title}</Text>
      {intro ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.muted, marginTop: space.sm, maxWidth: 560 }}>
          {intro}
        </Text>
      ) : null}
      <View style={{ height: 1, backgroundColor: colors.ink, marginTop: space.lg }} />
      <View style={{ height: 1, backgroundColor: colors.ink, marginTop: 2 }} />
    </View>
  );
}
