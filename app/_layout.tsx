import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { Gradient } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { AuthProvider } from '@/lib/auth';
import { DemoUnlockProvider } from '@/lib/demoUnlock';
import { LangProvider, useLang } from '@/lib/i18n';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.accent, card: colors.bg, text: colors.ink },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    PlayfairDisplay_400Regular: require('../assets/fonts/PlayfairDisplay_400Regular.ttf'),
    PlayfairDisplay_400Regular_Italic: require('../assets/fonts/PlayfairDisplay_400Regular_Italic.ttf'),
    PlayfairDisplay_600SemiBold: require('../assets/fonts/PlayfairDisplay_600SemiBold.ttf'),
    PlayfairDisplay_700Bold: require('../assets/fonts/PlayfairDisplay_700Bold.ttf'),
    Inter_400Regular: require('../assets/fonts/Inter_400Regular.ttf'),
    Inter_500Medium: require('../assets/fonts/Inter_500Medium.ttf'),
    Inter_600SemiBold: require('../assets/fonts/Inter_600SemiBold.ttf'),
    Inter_700Bold: require('../assets/fonts/Inter_700Bold.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;

  return (
    <LangProvider>
    <AuthProvider>
    <DemoUnlockProvider>
      <ThemeProvider value={theme}>
          <AppStack />
      </ThemeProvider>
    </DemoUnlockProvider>
    </AuthProvider>
    </LangProvider>
  );
}

/** The screen stack. Its own component so the header titles can follow the BM / EN switch. */
function AppStack() {
  const { t } = useLang();
  return (
      <Stack
        screenOptions={{
          headerTintColor: colors.parchment,
          headerTitleStyle: { color: colors.parchment, fontFamily: fonts.displaySemi },
          headerBackground: () => <Gradient kind="header" horizontal style={{ flex: 1 }} />,
          headerStyle: { backgroundColor: colors.rose },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ title: 'Inkspire' }} />
        <Stack.Screen name="sign-in" options={{ title: t('Sign in', 'Log masuk'), presentation: 'modal' }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="issue/[id]" options={{ title: '' }} />
        <Stack.Screen name="article/[id]" options={{ title: '' }} />
        <Stack.Screen name="reader/[id]" options={{ title: t('Reading', 'Membaca'), headerStyle: { backgroundColor: colors.plumDeep }, headerTintColor: colors.parchment, headerTitleStyle: { color: colors.parchment, fontFamily: fonts.displaySemi } }} />
        <Stack.Screen name="submissions/[id]" options={{ title: t('My story', 'Kisah saya') }} />
        <Stack.Screen name="guidelines" options={{ title: t('Submission guidelines', 'Garis panduan penghantaran') }} />
        <Stack.Screen name="admin/index" options={{ title: 'Admin' }} />
        <Stack.Screen name="admin/products" options={{ title: 'Products' }} />
        <Stack.Screen name="admin/product-edit" options={{ title: 'Edit product' }} />
        <Stack.Screen name="admin/issues" options={{ title: 'Magazine issues' }} />
        <Stack.Screen name="admin/issue-edit" options={{ title: 'Edit issue' }} />
        <Stack.Screen name="admin/submissions" options={{ title: 'Submissions' }} />
        <Stack.Screen name="admin/submission-review" options={{ title: 'Review story' }} />
        <Stack.Screen name="admin/settings" options={{ title: 'Store settings' }} />
      </Stack>
  );
}
