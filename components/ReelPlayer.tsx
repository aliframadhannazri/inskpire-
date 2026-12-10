import { useVideoPlayer, VideoView } from 'expo-video';
import { Text, View } from 'react-native';
import { colors, fonts, space } from '@/constants/theme';
import { Kicker } from './ui';

/**
 * Vertical 9:16 promo reel for a story (the Wayang Kulit reels for SIRAT Issue 01).
 * Plays inline with the platform's own controls; it does not start by itself.
 */
export function ReelPlayer({ source, title, width = 300 }: { source: number; title?: string; width?: number }) {
  const player = useVideoPlayer(source, (p) => {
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
        Tonton reel · Wayang Kulit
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
          nativeControls
          fullscreenOptions={{ enable: true }}
        />
      </View>
    </View>
  );
}
