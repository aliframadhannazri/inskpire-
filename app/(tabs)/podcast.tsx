import { router } from 'expo-router';
import { useVideoPlayer } from 'expo-video';
import { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Chapters, PlatformLinks, PodcastCover, PodcastPlayer } from '@/components/editorial';
import { Button, Column, Gradient, Kicker, PlaceholderNote, Screen, SectionHeader } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { latestEpisode, releasedEpisodes, SHOW, upcomingEpisodes, type Episode } from '@/lib/podcast';
import { useLang } from '@/lib/i18n';
import { shortDate } from '@/lib/money';

// Episodes live in lib/podcast.ts: edit that file to add links, timestamps and new episodes.
export default function Podcast() {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const { t } = useLang();
  const released = releasedEpisodes();
  const [selected, setSelected] = useState(latestEpisode().number);
  const ep = released.find((e) => e.number === selected) ?? latestEpisode();
  const upcoming = upcomingEpisodes();
  const title = t(ep.title, ep.titleMs ?? ep.title);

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
              {t('EPISODE', 'EPISOD')} {ep.number}
              {ep.duration ? ` · ${ep.duration}` : ''}
              {ep.releaseDate ? ` · ${shortDate(ep.releaseDate)}` : ''}
            </Text>
            <Text style={{ fontFamily: fonts.display, fontSize: wide ? 48 : 38, lineHeight: wide ? 54 : 44, color: colors.parchment, marginTop: space.sm }}>
              {title}
            </Text>
            {ep.guests ? (
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: 16, color: 'rgba(246,241,231,0.8)', marginTop: space.sm }}>
                {t('With', 'Bersama')} {t(ep.guests, ep.guestsMs ?? ep.guests)}
              </Text>
            ) : null}
            <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: 'rgba(246,241,231,0.85)', marginTop: space.lg, maxWidth: 560 }}>
              {t(ep.description, ep.descriptionMs ?? ep.description)}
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
        <SectionHeader kicker={t('Watch & listen', 'Tonton & dengar')} title={`${t('Episode', 'Episod')} ${ep.number}: ${title}`} />
        <NowPlaying key={ep.number} ep={ep} />

        {/* ── All episodes: tap one to play it above ── */}
        {released.length > 1 && (
          <>
            <SectionHeader kicker={t('Episodes', 'Episod')} title={t('All episodes', 'Semua episod')} />
            {released.map((e) => (
              <EpisodeRow key={e.number} e={e} active={e.number === ep.number} onPress={() => setSelected(e.number)} />
            ))}
          </>
        )}
        {upcoming.length > 0 && (
          <>
            <SectionHeader kicker={t('Up next', 'Akan datang')} title={t('Coming episodes', 'Episod seterusnya')} />
            {upcoming.map((e) => (
              <EpisodeRow key={e.number} e={e} />
            ))}
          </>
        )}

        <View style={{ backgroundColor: colors.goldSoft, padding: space.xl, marginTop: space.xxl, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.ink, textAlign: 'center' }}>
            {t('Myth or logic? Tell us yours.', 'Mistik atau logik? Kongsikan pendapat anda.')}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: colors.muted, textAlign: 'center', marginTop: space.sm }}>
            {t(
              'Send us a taboo from your family and it could be discussed in a future episode.',
              'Hantarkan pantang larang daripada keluarga anda, mungkin ia dibincangkan dalam episod akan datang.',
            )}
          </Text>
          <Button title={t('Share a story', 'Kongsi kisah')} onPress={() => router.push('/submit')} style={{ marginTop: space.lg }} />
        </View>
      </Column>
    </Screen>
  );
}

/** Video and timestamps for one episode. Keyed by episode, so switching gives a fresh player
 *  and the previous one stops. */
function NowPlaying({ ep }: { ep: Episode }) {
  const { t } = useLang();
  const player = useVideoPlayer(ep.video ?? null);
  return (
    <>
      <PodcastPlayer ep={ep} player={player} />
      {ep.placeholder && !ep.video && (
        <PlaceholderNote text="Placeholder: add the YouTube, Spotify and TikTok links in lib/podcast.ts." />
      )}
      {ep.chapters.length > 0 && (
        <>
          <SectionHeader kicker={t('In this episode', 'Dalam episod ini')} title={t('Topics & timestamps', 'Topik & masa')} />
          <Chapters ep={ep} player={player} />
        </>
      )}
    </>
  );
}

function EpisodeRow({ e, active, onPress }: { e: Episode; active?: boolean; onPress?: () => void }) {
  const { t } = useLang();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: space.lg,
        paddingVertical: space.md,
        paddingHorizontal: active ? space.md : 0,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
        backgroundColor: active ? colors.goldSoft : 'transparent',
        alignItems: 'center',
        opacity: pressed ? 0.7 : 1,
      })}>
      <PodcastCover ep={e} size={72} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.gold }}>
          {t('EPISODE', 'EPISOD')} {e.number}
          {e.status === 'upcoming'
            ? e.releaseDate
              ? ` · ${shortDate(e.releaseDate)}`
              : ` · ${t('COMING SOON', 'AKAN DATANG')}`
            : active
              ? ` · ${t('NOW PLAYING', 'SEDANG DIMAINKAN')}`
              : ` · ${t('TAP TO WATCH', 'TEKAN UNTUK TONTON')}`}
        </Text>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: colors.ink, marginTop: 2 }}>{t(e.title, e.titleMs ?? e.title)}</Text>
        <Text numberOfLines={2} style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 2 }}>
          {t(e.description, e.descriptionMs ?? e.description)}
        </Text>
      </View>
      {onPress && !active && <Text style={{ fontSize: 18, color: colors.plum }}>▶</Text>}
    </Pressable>
  );
}
