import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEvent } from 'expo';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Platform, Pressable, Share, Text, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { canStage, ReelStage } from '@/components/ReelStage';
import { ShortLinks } from '@/components/shorts';
import { useLang } from '@/lib/i18n';
import { colors, fonts } from '@/constants/theme';
import { SERIES, SHORTS, storyFor, type Short } from '@/lib/shorts';

// On the web the tab opens on the website's 3D stage (components/ReelStage.web.tsx). "Watch full screen"
// opens the feed below at that reel, and the 3D button goes back. Phones without WebGL only get the feed.
//
// TikTok-style feed: one full-screen short at a time, swipe (or scroll) up for the next.
// Tap to pause, double-tap to like, buttons down the right side. Arrow keys work on a computer.
// The clips are listed in lib/shorts.ts: edit that file to add more.

const LIKES_KEY = 'inkspire-liked-shorts';

export default function Shorts() {
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { start } = useLocalSearchParams<{ start?: string }>();
  const list = useRef<FlatList<Short>>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [index, setIndex] = useState(0);
  const [stageOk, setStageOk] = useState(canStage);
  const [stage, setStage] = useState(() => !start && canStage());
  const [muted, setMuted] = useState(true); // browsers only autoplay muted video
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const lastWheel = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(LIKES_KEY)
      .then((v) => v && setLiked(JSON.parse(v)))
      .catch(() => {});
  }, []);
  const toggleLike = useCallback((id: string, on?: boolean) => {
    setLiked((prev) => {
      const next = { ...prev, [id]: on ?? !prev[id] };
      AsyncStorage.setItem(LIKES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  // Jump to the clip picked on Home or Read. It plays full screen, so the stage makes way for the feed.
  useEffect(() => {
    if (!start) return;
    const i = SHORTS.findIndex((s) => s.id === start);
    if (i < 0) return;
    setStage(false);
    setIndex(i);
    if (size.h) list.current?.scrollToIndex({ index: i, animated: false });
  }, [start, size.h]);

  const go = useCallback((i: number) => {
    if (i < 0 || i >= SHORTS.length) return;
    list.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  }, []);

  const toFeed = useCallback((i: number) => {
    setIndex(i);
    setStage(false);
  }, []);
  const toStage = () => {
    router.setParams({ start: undefined });
    setStage(true);
  };

  // Up / down arrow keys on a computer.
  useEffect(() => {
    if (Platform.OS !== 'web' || !focused || stage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === 'm' || e.key === 'M') setMuted((m) => !m);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focused, stage, index, go]);

  // Mouse wheel / trackpad on a computer: one flick moves exactly one short.
  useEffect(() => {
    if (Platform.OS !== 'web' || !focused || stage) return;
    // A trackpad keeps sending wheel events for a while after one flick, so a new move
    // only counts after a short pause in the events.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      const fresh = now - lastWheel.current > 300;
      lastWheel.current = now;
      if (!fresh || Math.abs(e.deltaY) < 4) return;
      go(index + (e.deltaY > 0 ? 1 : -1));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [focused, stage, index, go]);

  const wide = size.w >= 760;

  if (stage)
    return (
      <ReelStage
        start={index}
        active={focused}
        muted={muted}
        setMuted={setMuted}
        onFront={setIndex}
        onOpen={toFeed}
        onFail={() => {
          setStageOk(false);
          setStage(false);
        }}
      />
    );

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} onLayout={onLayout}>
      {size.h > 0 && (
        <FlatList
          ref={list}
          initialScrollIndex={index}
          data={SHORTS}
          keyExtractor={(s) => s.id}
          pagingEnabled
          snapToInterval={size.h}
          snapToAlignment="start"
          disableIntervalMomentum
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          windowSize={3}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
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
              liked={!!liked[item.id]}
              onLike={(on) => toggleLike(item.id, on)}
            />
          )}
        />
      )}

      {/* Back to the 3D stage, at the reel being watched. */}
      {stageOk && (
        <Pressable
          onPress={toStage}
          accessibilityRole="button"
          accessibilityLabel={t('Back to the 3D stage', 'Kembali ke pentas 3D')}
          style={({ pressed }) => ({
            position: 'absolute',
            right: 12,
            top: insets.top + 108, // under the title drawn into each clip
            minHeight: 40,
            paddingHorizontal: 14,
            borderRadius: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: 'rgba(0,0,0,0.55)',
            opacity: pressed ? 0.6 : 1,
          })}>
          <SymbolView name={{ ios: 'view.3d', android: 'view_in_ar', web: 'view_in_ar' }} tintColor={colors.parchment} size={20} />
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: colors.parchment }}>{t('3D stage', 'Pentas 3D')}</Text>
        </Pressable>
      )}

      {/* Computer: round up / down buttons at the right edge, like TikTok on the web. */}
      {wide && (
        <View style={{ position: 'absolute', right: 28, top: 0, bottom: 0, justifyContent: 'center', gap: 14 }}>
          <RoundArrow icon={{ ios: 'chevron.up', android: 'keyboard_arrow_up', web: 'keyboard_arrow_up' }} disabled={index === 0} onPress={() => go(index - 1)} />
          <RoundArrow
            icon={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
            disabled={index === SHORTS.length - 1}
            onPress={() => go(index + 1)}
          />
        </View>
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
  liked,
  onLike,
}: {
  s: Short;
  n: number;
  active: boolean;
  w: number;
  h: number;
  wide: boolean;
  muted: boolean;
  setMuted: (m: boolean) => void;
  liked: boolean;
  onLike: (on?: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  const [paused, setPaused] = useState(false);
  const [faded, setFaded] = useState(false);
  const showInfo = !active || paused || !faded;
  const [info] = useState(() => new Animated.Value(1));
  const [heart] = useState(() => new Animated.Value(0));
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      setFaded(false);
    }
  }, [active, player]);

  // The shorts have their own subtitles at the bottom, so the title and buttons there
  // fade away a few seconds after a clip starts. Tap to pause and they come back.
  useEffect(() => {
    if (!active || paused) return;
    const id = setTimeout(() => setFaded(true), 4500);
    return () => clearTimeout(id);
  }, [active, paused]);
  useEffect(() => {
    Animated.timing(info, { toValue: showInfo ? 1 : 0, duration: 350, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [showInfo, info]);

  const burst = () => {
    heart.setValue(0);
    Animated.sequence([
      Animated.spring(heart, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 4 }),
      Animated.timing(heart, { toValue: 0, duration: 300, delay: 250, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  };

  // One tap pauses or plays; two quick taps like the short.
  const onTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (tapTimer.current) clearTimeout(tapTimer.current);
      tapTimer.current = null;
      lastTap.current = 0;
      onLike(true);
      burst();
      return;
    }
    lastTap.current = now;
    tapTimer.current = setTimeout(() => {
      tapTimer.current = null;
      setFaded(false);
      setPaused((p) => !p);
    }, 280);
  };

  const share = async () => {
    const path = `/shorts?start=${s.id}`;
    const url = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin + path : undefined;
    const message = `${s.title} · ${SERIES.name}`;
    try {
      if (Platform.OS === 'web') {
        const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { share?: (d: object) => Promise<void> }) : undefined;
        if (nav?.share) await nav.share({ title: SERIES.name, text: message, url });
        else if (url && nav?.clipboard) {
          await nav.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }
      } else {
        await Share.share({ message });
      }
    } catch {
      // Closing the share sheet is not an error worth showing.
    }
  };
  const [copied, setCopied] = useState(false);

  const story = storyFor(s);
  const progress = player.duration > 0 ? Math.min(1, currentTime / player.duration) : 0;
  // Phone: the video fills the screen. Computer: a 9:16 column in the middle, buttons beside it.
  const vw = wide ? Math.min((h * 9) / 16, 520) : w;
  const hasLinks = !!(s.links.tiktok || s.links.instagram || s.links.youtube);

  const rail = (
    <View style={{ alignItems: 'center', gap: 18 }}>
      <RailButton
        icon={{ ios: liked ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
        tint={liked ? '#E8364F' : colors.parchment}
        label={liked ? t('Liked', 'Disukai') : t('Like', 'Suka')}
        onPress={() => {
          if (!liked) burst();
          onLike();
        }}
        wide={wide}
      />
      {story && (
        <RailButton
          icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }}
          label={t('Read', 'Baca')}
          onPress={() => router.push(`/article/${story.id}`)}
          wide={wide}
        />
      )}
      <RailButton icon={{ ios: 'arrowshape.turn.up.right', android: 'share', web: 'share' }} label={copied ? t('Copied', 'Disalin') : t('Share', 'Kongsi')} onPress={share} wide={wide} />
      <RailButton
        icon={muted ? { ios: 'speaker.slash', android: 'volume_off', web: 'volume_off' } : { ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }}
        label={muted ? t('Sound', 'Bunyi') : t('On', 'Hidup')}
        tint={muted ? colors.gold : colors.parchment}
        onPress={() => setMuted(!muted)}
        wide={wide}
      />
    </View>
  );

  return (
    <View style={{ width: w, height: h, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 18, backgroundColor: '#000' }}>
      <View style={{ width: vw, height: h, backgroundColor: '#000', overflow: 'hidden', borderRadius: wide ? 12 : 0 }}>
        <VideoView player={player} style={{ width: vw, height: h }} contentFit="cover" nativeControls={false} />

        {/* Tap to pause / play, double-tap to like. */}
        <Pressable onPress={onTap} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {paused && (
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.parchment, fontSize: 30, marginLeft: 6 }}>▶</Text>
            </View>
          )}
        </Pressable>

        {/* Heart that pops on double-tap. */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: heart,
            transform: [{ scale: heart.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
          }}>
          <SymbolView name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }} tintColor="#E8364F" size={110} />
        </Animated.View>

        {/* "Tap for sound", tucked under the clip's own title at the top. */}
        {muted && (
          <Pressable
            onPress={() => setMuted(false)}
            style={{ position: 'absolute', top: insets.top + 66, left: 12, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, color: colors.parchment }}>{t('🔇 Tap for sound', '🔇 Tekan untuk bunyi')}</Text>
          </Pressable>
        )}

        {/* Bottom left: what this short is. Fades out while the clip plays. */}
        <Animated.View
          pointerEvents={showInfo ? 'box-none' : 'none'}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, opacity: info }}>
          <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.8)']} style={{ paddingTop: 60, paddingBottom: 18, paddingLeft: 14, paddingRight: wide ? 14 : 84 }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.4, color: colors.gold, textTransform: 'uppercase' }}>
              {t(s.label[0], s.label[1])}
            </Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: wide ? 20 : 18, lineHeight: wide ? 26 : 23, color: colors.parchment, marginTop: 4 }}>
              {s.title}
            </Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: 'rgba(246,241,231,0.85)', marginTop: 4 }}>
              {t(s.caption[0], s.caption[1])}
            </Text>
            {story && (
              <Pressable
                onPress={() => router.push(`/article/${story.id}`)}
                style={({ pressed }) => ({ alignSelf: 'flex-start', marginTop: 10, backgroundColor: colors.gold, borderRadius: 16, paddingVertical: 7, paddingHorizontal: 14, opacity: pressed ? 0.8 : 1 })}>
                <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: colors.ink }}>{t('Read the story →', 'Baca kisahnya →')}</Text>
              </Pressable>
            )}
            {hasLinks && (
              <View style={{ marginTop: 10 }}>
                <ShortLinks s={s} compact />
              </View>
            )}
          </LinearGradient>
        </Animated.View>

        {/* Phone: buttons down the right side, over the video. */}
        {!wide && <View style={{ position: 'absolute', right: 8, bottom: 110 }}>{rail}</View>}

        {/* Progress line. */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(246,241,231,0.2)' }}>
          <View style={{ width: `${progress * 100}%`, height: 3, backgroundColor: colors.gold }} />
        </View>
      </View>

      {/* Computer: buttons beside the video. */}
      {wide && <View style={{ paddingBottom: 24 }}>{rail}</View>}
    </View>
  );
}

const shadow = { textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 };

function RailButton({
  icon,
  label,
  onPress,
  tint = colors.parchment,
  wide,
}: {
  icon: SymbolViewProps['name'];
  label: string;
  onPress: () => void;
  tint?: string;
  wide: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={({ pressed }) => ({ alignItems: 'center', opacity: pressed ? 0.6 : 1 })}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: wide ? 'rgba(246,241,231,0.12)' : 'rgba(0,0,0,0.35)',
        }}>
        <SymbolView name={icon} tintColor={tint} size={28} />
      </View>
      <Text style={[shadow, { fontFamily: fonts.sansSemi, fontSize: 11, color: colors.parchment, marginTop: 4 }]}>{label}</Text>
    </Pressable>
  );
}

function RoundArrow({ icon, disabled, onPress }: { icon: SymbolViewProps['name']; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(246,241,231,0.14)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
      })}>
      <SymbolView name={icon} tintColor={colors.parchment} size={30} />
    </Pressable>
  );
}
