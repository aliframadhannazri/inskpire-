import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';
import { Chapters, PlatformLinks, PodcastCover, PodcastPlayer } from '@/components/editorial';
import { Button, Column, Gradient, Kicker, PlaceholderNote, Screen, SectionHeader } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { latestEpisode, pastEpisodes, SHOW, upcomingEpisodes, type Episode } from '@/lib/podcast';
import { shortDate } from '@/lib/money';

// Episodes live in lib/podcast.ts: edit that file to add links, timestamps and new episodes.
export default function Podcast() {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const ep = latestEpisode();
  const upcoming = upcomingEpisodes();
  const past = pastEpisodes();

  return (
    <Screen wide>
      {/* ── Hero episode ────────────────────────────── */}
      <Gradient style={{ paddingVertical: wide ? 48 : 32 }}>
        <Column>
        <Kicker color={colors.gold}>{SHOW.name}</Kicker>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 24, marginTop: space.sm }}>
          <View style={{ alignSelf: wide ? 'flex-start' : 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 14 }, elevation: 10 }}>
            <PodcastCover ep={ep} size={wide ? 240 : 220} />
          </View>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 2, color: colors.gold }}>
              EPISOD {ep.number}
              {ep.duration ? ` · ${ep.duration}` : ''}
              {ep.releaseDate ? ` · ${shortDate(ep.releaseDate)}` : ''}
            </Text>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 48 : 38, lineHeight: wide ? 54 : 44, color: colors.parchment, marginTop: space.sm }}>
              {ep.title}
            </Text>
            {ep.guests ? (
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: 16, color: 'rgba(246,241,231,0.8)', marginTop: space.sm }}>
                With {ep.guests}
              </Text>
            ) : null}
            <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: 'rgba(246,241,231,0.85)', marginTop: space.lg, maxWidth: 560 }}>
              {ep.description}
            </Text>
            <View style={{ marginTop: space.xl }}>
              <PlatformLinks ep={ep} dark />
            </View>
          </View>
        </View>
        </Column>
      </Gradient>

      <Column>
        {/* ── Player ──────────────────────────────── */}
        <SectionHeader kicker="Watch & listen" title="Now playing" />
        <PodcastPlayer ep={ep} />
        {ep.placeholder && (
          <PlaceholderNote text="Placeholder: add the YouTube, Spotify and TikTok links, duration and real timestamps in lib/podcast.ts." />
        )}

        {/* ── Timestamps ──────────────────────────── */}
        {ep.chapters.length > 0 && (
          <>
            <SectionHeader kicker="In this episode" title="Topics & timestamps" />
            <Chapters ep={ep} />
          </>
        )}

        {/* ── Queue ───────────────────────────────── */}
        {upcoming.length > 0 && (
          <>
            <SectionHeader kicker="Up next" title="Coming episodes" />
            {upcoming.map((e) => (
              <EpisodeRow key={e.number} e={e} />
            ))}
          </>
        )}
        {past.length > 0 && (
          <>
            <SectionHeader kicker="Archive" title="Earlier episodes" />
            {past.map((e) => (
              <EpisodeRow key={e.number} e={e} />
            ))}
          </>
        )}

        <View style={{ backgroundColor: colors.goldSoft, padding: space.xl, marginTop: space.xxl, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.ink, textAlign: 'center' }}>
            Mistik atau logik? Tell us yours.
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: colors.muted, textAlign: 'center', marginTop: space.sm }}>
            Send us a pantang larang from your family and it could be discussed in a future episode.
          </Text>
          <Button title="Share a story" onPress={() => router.push('/submit')} style={{ marginTop: space.lg }} />
        </View>
      </Column>
    </Screen>
  );
}

function EpisodeRow({ e }: { e: Episode }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.line, alignItems: 'center' }}>
      <PodcastCover ep={e} size={72} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.gold }}>
          EPISOD {e.number}
          {e.status === 'upcoming' ? (e.releaseDate ? ` · ${shortDate(e.releaseDate)}` : ' · COMING SOON') : ''}
        </Text>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: colors.ink, marginTop: 2 }}>{e.title}</Text>
        <Text numberOfLines={2} style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 2 }}>
          {e.description}
        </Text>
      </View>
    </View>
  );
}
