import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { colors, fonts, space } from '@/constants/theme';
import { Kicker } from './ui';
import { useLang } from '@/lib/i18n';

/**
 * Vertical 9:16 promo reel for a story (the Wayang Kulit reels for SIRAT Issue 01).
 * Shows a poster with a play button; tapping it starts the video with the platform's controls.
 */
export function ReelPlayer({
  reel,
  title,
  width = 300,
}: {
  reel: { video: number; poster: number };
  title?: string;
  width?: number;
}) {
  const [started, setStarted] = useState(false);
  const { t } = useLang();
  const player = useVideoPlayer(reel.video, (p) => {
    p.loop = false;
  });
  return (
    <View
      style={{
        backgroundColor: colors.plumDeep,
        borderWidth: 1,
        borderColor: 'rgba(198,161,91,0.4)',
        padding: space.lg,
        marginTop: space.xl,
        alignItems: 'center',
      }}>
      <Kicker color={colors.gold} style={{ alignSelf: 'flex-start', marginBottom: 2 }}>
        {t('Watch the short', 'Tonton klip')}
      </Kicker>
      {!!title && (
        <Text
          style={{
            alignSelf: 'flex-start',
            fontFamily: fonts.displayItalic,
            fontSize: 15,
            color: 'rgba(246,241,231,0.75)',
            marginBottom: space.md,
          }}>
          {title}
        </Text>
      )}
      <View style={{ width: '100%', maxWidth: width, aspectRatio: 9 / 16, backgroundColor: '#000' }}>
        <VideoView
          player={player}
          style={{ width: '100%', height: '100%' }}
          contentFit="contain"
          nativeControls={started}
          fullscreenOptions={{ enable: true }}
        />
        {!started && (
          <Pressable
            accessibilityLabel={t('Play the short', 'Main klip')}
            onPress={() => {
              setStarted(true);
              player.play();
            }}
            style={({ pressed }) => ({
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.85 : 1,
            })}>
            <Image source={reel.poster} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" />
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: colors.gold,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text style={{ fontSize: 24, color: colors.plumDeep, marginLeft: 4, fontFamily: fonts.sansBold }}>▶</Text>
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
}
