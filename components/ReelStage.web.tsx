import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReelStageProps } from './ReelStage';
import { colors, fonts, palette } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { SHORTS } from '@/lib/shorts';
import type { Lens } from '@/lib/three';
import { assetUrl, hasWebGL } from '@/lib/web3d';

// The website's 3D reel stage: the 25 reels on a turning spiral of screens. The one in front plays.
// Drag or use the arrows to turn it, tap the front reel to watch it full screen.

export const canStage = hasWebGL;

export function ReelStage({ start, active, muted, setMuted, onFront, onOpen, onFail }: ReelStageProps) {
  const { t, lang } = useLang();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const host = useRef<HTMLDivElement>(null);
  const lens = useRef<Lens | null>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [front, setFront] = useState(start);
  const [settled, setSettled] = useState(-1);
  // Always the newest props, for the stage's own callbacks.
  const live = useRef({ onFront, onOpen, onFail, start });
  useEffect(() => {
    live.current = { onFront, onOpen, onFail, start };
  });

  // Build the stage, and take it down again when the feed takes over.
  useEffect(() => {
    let gone = false;
    const video = film.current;
    (async () => {
      const three = await import('@/lib/three');
      if (gone || !host.current) return;
      const stage = new three.Lens(
        host.current,
        SHORTS.map((s) => assetUrl(s.poster as number)),
        live.current.start,
        {
          front: (i) => {
            setFront(i);
            live.current.onFront(i);
          },
          settle: setSettled,
          leave: () => setSettled(-1),
          open: (i) => live.current.onOpen(i),
        },
      );
      lens.current = stage;
      await stage.load();
      if (!gone) setReady(true);
    })().catch((error) => {
      if (gone) return;
      console.warn('The reels are shown as a feed instead.', error);
      live.current.onFail();
    });
    return () => {
      gone = true;
      lens.current?.dispose();
      lens.current = null;
      video?.pause();
      video?.removeAttribute('src');
      video?.load();
    };
  }, []);

  // Draw only while the tab is open.
  useEffect(() => {
    if (!ready || !active) return;
    let id = 0;
    let last = performance.now();
    const draw = (now: number) => {
      id = requestAnimationFrame(draw);
      lens.current?.frame(Math.min((now - last) / 1000, 0.05));
      last = now;
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [ready, active]);

  // The reel that comes to rest in front plays there. A short wait, so sweeping past doesn't download them all.
  useEffect(() => {
    const video = film.current;
    if (!video || !ready || !active || settled < 0) return;
    let gone = false;
    const id = setTimeout(() => {
      const src = assetUrl(SHORTS[settled].video);
      if (video.getAttribute('src') !== src) video.src = src;
      const shown = () => {
        if (!gone) lens.current?.play(video, settled);
      };
      video.play().then(shown, () => {
        if (gone) return;
        // Some phones refuse sound without a tap, but never a silent reel.
        video.muted = true;
        setMuted(true);
        video.play().then(shown, () => {});
      });
    }, 220);
    return () => {
      gone = true;
      clearTimeout(id);
      lens.current?.stop();
      video.pause();
    };
  }, [ready, active, settled, setMuted]);

  const s = SHORTS[front];
  const short = height < 700;

  return (
    <View
      style={
        {
          flex: 1,
          overflow: 'hidden',
          backgroundColor: palette.ink,
          backgroundImage: `radial-gradient(90% 60% at 50% 42%, ${palette.burgundy}, #1D0206 52%, ${palette.ink} 90%)`,
        } as object
      }>
      {/* The film for the front screen. The stage draws it, so it stays out of sight. A finished reel hands over to the next. */}
      <video
        ref={film}
        muted={muted}
        playsInline
        preload="none"
        aria-hidden
        onEnded={() => lens.current?.step(1)}
        style={{ position: 'absolute', width: 2, height: 2, opacity: 0, pointerEvents: 'none' }}
      />
      <div
        ref={host}
        role="group"
        tabIndex={0}
        aria-label={t(
          'SIRAT reels stage. Use the left and right arrow keys to change reels.',
          'Pentas Lensa SIRAT. Guna anak panah kiri dan kanan untuk bertukar klip.',
        )}
        style={{
          position: 'absolute',
          inset: 0,
          touchAction: 'pan-y',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          cursor: 'grab',
          outlineOffset: -4,
          opacity: ready ? 1 : 0,
          transition: 'opacity 700ms',
        }}
      />

      <View pointerEvents="box-none" style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View pointerEvents="none" style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: colors.parchment }}>
            {t('Reels', 'Lensa')}
          </Text>
          {!short && (
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.parchment, opacity: 0.86, marginTop: 2, maxWidth: 270 }}>
              {t('25 taboos in 25 reels. The full stories are only in the magazine.', '25 pantang larang dalam 25 klip. Kisah penuhnya hanya dalam majalah.')}
            </Text>
          )}
        </View>
        <Pressable
          onPress={() => setMuted(!muted)}
          accessibilityRole="switch"
          accessibilityState={{ checked: !muted }}
          accessibilityLabel={t('Reel sound', 'Bunyi klip')}
          style={({ pressed }) => ({
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingHorizontal: 14,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: 'rgba(220,38,38,0.7)',
            backgroundColor: muted ? 'rgba(9,9,11,0.55)' : palette.crimson,
            opacity: pressed ? 0.7 : 1,
          })}>
          <SymbolView
            name={muted ? { ios: 'speaker.slash', android: 'volume_off', web: 'volume_off' } : { ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }}
            tintColor={colors.parchment}
            size={18}
          />
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.parchment }}>
            {muted ? t('Sound is off', 'Bunyi mati') : t('Sound is on', 'Bunyi hidup')}
          </Text>
        </Pressable>
      </View>

      <View pointerEvents="none" style={{ flex: 1 }} />

      <View
        pointerEvents="box-none"
        style={{ paddingHorizontal: 18, paddingTop: 60, paddingBottom: 18, backgroundImage: 'linear-gradient(transparent, rgba(9,9,11,0.88) 50%)' } as object}>
        <View pointerEvents="box-none" style={{ width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 }}>
          <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Round icon={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} label={t('Previous reel', 'Klip sebelum')} onPress={() => lens.current?.step(-1)} />
            <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ flex: 1, height: 70, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.parchment, textAlign: 'center' }}>{t(s.label[0], s.label[1])}</Text>
              <Text numberOfLines={2} style={{ fontFamily: fonts.displaySemi, fontSize: 17, lineHeight: 22, color: colors.parchment, textAlign: 'center', marginTop: 3 }}>
                {t(s.caption[0], s.caption[1])}
              </Text>
            </View>
            <Round icon={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} label={t('Next reel', 'Klip seterusnya')} onPress={() => lens.current?.step(1)} />
          </View>
          <Pressable
            onPress={() => onOpen(front)}
            accessibilityRole="button"
            style={({ pressed }) => ({
              minHeight: 50,
              borderRadius: 4,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: palette.crimson,
              opacity: pressed ? 0.8 : 1,
            })}>
            <SymbolView name={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }} tintColor={colors.parchment} size={22} />
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, color: colors.parchment }}>{t('Watch full screen', 'Tonton klip penuh')}</Text>
          </Pressable>
          <input
            type="range"
            min={1}
            max={SHORTS.length}
            step={1}
            value={front + 1}
            lang={lang}
            aria-label={t(`Choose one of ${SHORTS.length} reels`, `Pilih klip daripada ${SHORTS.length}`)}
            aria-valuetext={t(s.caption[0], s.caption[1])}
            onChange={(e) => {
              const i = Number(e.target.value) - 1;
              setFront(i);
              lens.current?.show(i);
            }}
            style={{ width: '100%', height: 24, margin: 0, accentColor: palette.red, cursor: 'pointer' }}
          />
        </View>
      </View>
    </View>
  );
}

function Round({ icon, label, onPress }: { icon: SymbolViewProps['name']; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: 46,
        height: 46,
        borderRadius: 23,
        borderWidth: 1,
        borderColor: palette.crimson,
        backgroundColor: palette.ink,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}>
      <SymbolView name={icon} tintColor={colors.parchment} size={26} />
    </Pressable>
  );
}
