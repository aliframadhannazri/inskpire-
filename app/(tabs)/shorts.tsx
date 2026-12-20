import { useEvent } from 'expo';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import { ShortLinks } from '@/components/shorts';
import { useLang } from '@/lib/i18n';
import { colors, fonts, space } from '@/constants/theme';
import { SERIES, SHORTS, storyFor, type Short } from '@/lib/shorts';

// Short-form videos, one per screen, swipe (or scroll) up for the next.
// The clips are listed in lib/shorts.ts: edit that file to add more.
export default function Shorts() {
  const focused = useIsFocused();
  const { start } = useLocalSearchParams<{ start?: string }>();
  const list = useRef<FlatList<Short>>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true); // browsers only autoplay muted video

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  // Jump to the clip picked on Home or Read.
  useEffect(() => {
    if (!start || !size.h) return;
    const i = SHORTS.findIndex((s) => s.id === start);
    if (i >= 0) {
      list.current?.scrollToIndex({ index: i, animated: false });
      setIndex(i);
    }
  }, [start, size.h]);

  const go = (i: number) => {
    if (i < 0 || i >= SHORTS.length) return;
    list.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  };

  const wide = size.w >= 760;

  return (
    <View style={{ flex: 1, backgroundColor: colors.plumDeep }} onLayout={onLayout}>
      {size.h > 0 && (
        <FlatList
          ref={list}
          data={SHORTS}
          keyExtractor={(s) => s.id}
          pagingEnabled
          snapToInterval={size.h}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: size.h, offset: size.h * i, index: i })}
          onScroll={(e) => {
            const i = Math.round(e.nativeEvent.contentOffset.y / size.h);
            if (i !== index && i >= 0 && i < SHORTS.length) setIndex(i);
          }}
          scrollEventThrottle={32}
          renderItem={({ item, index: i }) => (
            <Slide
              s={item}
              n={i}
              active={focused && i === index}
              w={size.w}
              h={size.h}
              wide={wide}
              muted={muted}
              setMuted={setMuted}
              onPrev={() => go(i - 1)}
              onNext={() => go(i + 1)}
            />
          )}
        />
      )}
    </View>
  );
}

function Slide({
  s,
  n,
  active,
  w,
  h,
  wide,
  muted,
  setMuted,
  onPrev,
  onNext,
}: {
  s: Short;
  n: number;
  active: boolean;
  w: number;
  h: number;
  wide: boolean;
  muted: boolean;
  setMuted: (m: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [paused, setPaused] = useState(false);
  const player = useVideoPlayer(s.video, (p) => {
    p.loop = true;
    p.muted = true;
    p.timeUpdateEventInterval = 0.25;
  });
  const { currentTime } = useEvent(player, 'timeUpdate', { currentTime: 0, currentLiveTimestamp: null, currentOffsetFromLive: null, bufferedPosition: 0 });

  useEffect(() => {
    player.muted = muted;
  }, [muted, player]);

  useEffect(() => {
    if (active && !paused) player.play();
    else player.pause();
  }, [active, paused, player]);

  // Start from the beginning each time a clip comes into view.
  useEffect(() => {
    if (!active) {
      player.currentTime = 0;
      setPaused(false);
    }
  }, [active, player]);

  const story = storyFor(s);
  const { t } = useLang();
  const progress = player.duration > 0 ? Math.min(1, currentTime / player.duration) : 0;
  // Phone: video fills the screen. Wide screens: a 9:16 column with the details beside it.
  const vw = wide ? Math.min((h * 9) / 16, 460) : w;

  const readBtn = story ? (
        <Pressable
          onPress={() => router.push(`/article/${story.id}`)}
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            backgroundColor: colors.gold,
            paddingVertical: 10,
            paddingHorizontal: 16,
            opacity: pressed ? 0.8 : 1,
          })}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: colors.ink, textTransform: 'uppercase' }}>
            {t('Read the story →', 'Baca kisahnya →')}
          </Text>
        </Pressable>
  ) : null;

  const info = (
    <View>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.gold, textTransform: 'uppercase' }}>
        {SERIES.name} · {t(s.label[0], s.label[1])}
      </Text>
      <Text style={{ fontFamily: fonts.display, fontSize: wide ? 30 : 22, lineHeight: wide ? 37 : 28, color: colors.parchment, marginTop: space.sm }}>
        {s.title}
      </Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: wide ? 15 : 13, lineHeight: wide ? 23 : 19, color: 'rgba(246,241,231,0.85)', marginTop: space.sm }}>
        {t(s.caption[0], s.caption[1])}
      </Text>
      {readBtn && <View style={{ marginTop: space.md }}>{readBtn}</View>}
      <View style={{ marginTop: space.md }}>
        <ShortLinks s={s} />
      </View>
      {s.placeholder && (
        <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: 'rgba(246,241,231,0.5)', marginTop: space.sm }}>
          Draft: TikTok and Instagram links go in lib/shorts.ts.
        </Text>
      )}
    </View>
  );

  return (
    <View style={{ width: w, height: h, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <View style={{ width: vw, height: h, backgroundColor: '#000' }}>
        <VideoView player={player} style={{ width: vw, height: h }} contentFit={wide ? 'contain' : 'cover'} nativeControls={false} />

        {/* Tap anywhere on the video to pause or play. */}
        <Pressable onPress={() => setPaused(!paused)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {paused && (
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(28,25,23,0.6)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.parchment, fontSize: 28, marginLeft: 5 }}>▶</Text>
            </View>
          )}
        </Pressable>

        {/* Sound toggle and counter. */}
        <View style={{ position: 'absolute', top: space.md, left: space.md, right: space.md, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ backgroundColor: 'rgba(28,25,23,0.6)', paddingHorizontal: 8, paddingVertical: 4 }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: colors.parchment }}>
              {n + 1} / {SHORTS.length}
            </Text>
          </View>
          <Pressable
            onPress={() => setMuted(!muted)}
            style={{ backgroundColor: muted ? colors.gold : 'rgba(28,25,23,0.6)', paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, color: muted ? colors.ink : colors.parchment, textTransform: 'uppercase' }}>
              {muted ? t('🔇 Tap for sound', '🔇 Tekan untuk bunyi') : t('🔊 Sound on', '🔊 Bunyi hidup')}
            </Text>
          </Pressable>
        </View>

        {/* Compact details at the very bottom on phones, so the video's own subtitles stay visible. */}
        {!wide && (
          <View
            pointerEvents="box-none"
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: space.md, backgroundColor: 'rgba(28,11,20,0.78)' }}>
            <Text numberOfLines={1} style={{ fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: 1.4, color: colors.gold, textTransform: 'uppercase' }}>
              {SERIES.name} · {t(s.label[0], s.label[1])}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, marginTop: space.sm }}>
              {readBtn}
              <ShortLinks s={s} compact />
            </View>
          </View>
        )}

        {/* Progress line. */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(246,241,231,0.2)' }}>
          <View style={{ width: `${progress * 100}%`, height: 3, backgroundColor: colors.gold }} />
        </View>
      </View>

      {wide && (
        <View style={{ width: 340 }}>
          {info}
          <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.xl }}>
            <Arrow label={t('↑ Previous', '↑ Sebelum')} disabled={n === 0} onPress={onPrev} />
            <Arrow label={t('Next ↓', 'Seterusnya ↓')} disabled={n === SHORTS.length - 1} onPress={onNext} />
          </View>
        </View>
      )}
    </View>
  );
}

function Arrow({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ borderWidth: 1, borderColor: colors.gold, paddingVertical: 9, paddingHorizontal: 14, opacity: disabled ? 0.35 : pressed ? 0.7 : 1 })}>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: colors.gold, textTransform: 'uppercase' }}>{label}</Text>
    </Pressable>
  );
}
