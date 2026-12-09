import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { colors } from '@/constants/theme';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.accent, card: colors.bg, text: colors.ink },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({ SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf') });

  useEffect(() => {
    if (error) throw error;
  }, [error]);
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;

  return (
    <AuthProvider>
      <CartProvider>
        <ThemeProvider value={theme}>
          <Stack screenOptions={{ headerTintColor: colors.accent, headerTitleStyle: { color: colors.ink } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="sign-in" options={{ title: 'Sign in', presentation: 'modal' }} />
            <Stack.Screen name="product/[id]" options={{ title: '' }} />
            <Stack.Screen name="cart" options={{ title: 'Your cart' }} />
            <Stack.Screen name="orders/index" options={{ title: 'My orders' }} />
            <Stack.Screen name="orders/[id]" options={{ title: 'Order' }} />
            <Stack.Screen name="issue/[id]" options={{ title: '' }} />
            <Stack.Screen name="reader/[id]" options={{ title: 'Reading', headerStyle: { backgroundColor: '#111' }, headerTintColor: '#fff', headerTitleStyle: { color: '#fff' } }} />
            <Stack.Screen name="submissions/[id]" options={{ title: 'My story' }} />
            <Stack.Screen name="guidelines" options={{ title: 'Submission guidelines' }} />
            <Stack.Screen name="admin/index" options={{ title: 'Admin' }} />
            <Stack.Screen name="admin/products" options={{ title: 'Products' }} />
            <Stack.Screen name="admin/product-edit" options={{ title: 'Edit product' }} />
            <Stack.Screen name="admin/orders" options={{ title: 'Orders' }} />
            <Stack.Screen name="admin/issues" options={{ title: 'Magazine issues' }} />
            <Stack.Screen name="admin/issue-edit" options={{ title: 'Edit issue' }} />
            <Stack.Screen name="admin/submissions" options={{ title: 'Submissions' }} />
            <Stack.Screen name="admin/submission-review" options={{ title: 'Review story' }} />
            <Stack.Screen name="admin/settings" options={{ title: 'Store settings' }} />
          </Stack>
        </ThemeProvider>
      </CartProvider>
    </AuthProvider>
  );
}
