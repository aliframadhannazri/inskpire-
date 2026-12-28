import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import { MARK } from '@/lib/brand';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { Gradient } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { LangToggle, useLang } from '@/lib/i18n';

type IconName = SymbolViewProps['name'];

function icon(name: IconName) {
  return ({ color }: { color: import('react-native').ColorValue }) => (
    <SymbolView name={name} tintColor={color as string} size={24} />
  );
}

/** Magazine-style masthead used as the header title. */
function Masthead({ children }: { children: string }) {
  return (
    <Text style={{ fontFamily: fonts.display, fontSize: 20, letterSpacing: 4, color: colors.parchment }}>
      {children === 'Home' || children === 'Utama' ? 'INKSPIRE' : children}
    </Text>
  );
}

/** The Inkspire monogram on a parchment disc; opens About (logo, Visi and Misi). */
function BrandMark() {
  const { t } = useLang();
  return (
    <Pressable
      onPress={() => router.push('/about')}
      accessibilityRole="button"
      accessibilityLabel={t('About Inkspire', 'Tentang Inkspire')}
      hitSlop={6}
      style={{ marginHorizontal: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.parchment, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.gold }}>
        <Image source={MARK} style={{ width: 30, height: 29 }} resizeMode="contain" />
      </View>
    </Pressable>
  );
}

export default function TabLayout() {
  const { t, lang } = useLang();
  return (
    <Tabs
      detachInactiveScreens
      screenOptions={{
        tabBarActiveTintColor: colors.rose,
        tabBarInactiveTintColor: '#8A8482',
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.line, borderTopWidth: 1 },
        tabBarLabelStyle: { fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: -0.2 },
        tabBarItemStyle: { paddingHorizontal: 0 },
        headerBackground: () => <Gradient kind="header" horizontal style={{ flex: 1 }} />,
        headerStyle: { backgroundColor: colors.rose },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitle: ({ children }) => <Masthead>{children}</Masthead>,
        headerShown: useClientOnlyValue(false, true),
        headerRight: () => <LangToggle dark />,
        headerLeft: () => <BrandMark />,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('Home', 'Utama'), tabBarIcon: icon({ ios: 'house', android: 'home', web: 'home' }) }}
      />
      <Tabs.Screen
        name="read"
        options={{ title: t('Read', 'Baca'), tabBarIcon: icon({ ios: 'book', android: 'menu_book', web: 'menu_book' }) }}
      />
      <Tabs.Screen
        name="shorts"
        options={{
          title: t('Reels', 'Lensa'),
          tabBarIcon: icon({ ios: 'play.rectangle', android: 'smart_display', web: 'smart_display' }),
          // TikTok-style: no header, the video runs edge to edge over a dark tab bar.
          headerShown: false,
          tabBarStyle: { backgroundColor: '#000', borderTopColor: '#000', borderTopWidth: 0 },
          tabBarActiveTintColor: colors.gold,
          tabBarInactiveTintColor: 'rgba(246,241,231,0.6)',
          sceneStyle: { backgroundColor: '#000' },
        }}
      />
      <Tabs.Screen
        name="podcast"
        options={{ title: t('Podcast', 'Siniar'), tabBarIcon: icon({ ios: 'mic', android: 'mic', web: 'mic' }) }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: t('Collection', 'Koleksi'),
          // "Collection" is the longest label; a touch smaller so it fits seven tabs on a 360 px phone.
          tabBarLabelStyle: { fontFamily: fonts.sansSemi, fontSize: lang === 'en' ? 9 : 10, letterSpacing: -0.2 }, tabBarIcon: icon({ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }) }}
      />
      <Tabs.Screen
        name="submit"
        options={{ title: t('Submit', 'Kongsi'), tabBarIcon: icon({ ios: 'square.and.pencil', android: 'edit', web: 'edit' }) }}
      />
      <Tabs.Screen
        name="me"
        options={{ title: t('Me', 'Saya'), tabBarIcon: icon({ ios: 'person', android: 'person', web: 'person' }) }}
      />
    </Tabs>
  );
}
