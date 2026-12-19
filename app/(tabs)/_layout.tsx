import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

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

export default function TabLayout() {
  const { t } = useLang();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.rose,
        tabBarInactiveTintColor: '#8C8276',
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.line, borderTopWidth: 1 },
        tabBarLabelStyle: { fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: 0.3, textTransform: 'uppercase' },
        headerBackground: () => <Gradient kind="header" horizontal style={{ flex: 1 }} />,
        headerStyle: { backgroundColor: colors.rose },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitle: ({ children }) => <Masthead>{children}</Masthead>,
        headerShown: useClientOnlyValue(false, true),
        headerRight: () => <LangToggle dark />,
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
        options={{ title: t('Shorts', 'Shorts'), tabBarIcon: icon({ ios: 'play.rectangle', android: 'smart_display', web: 'smart_display' }) }}
      />
      <Tabs.Screen
        name="podcast"
        options={{ title: t('Podcast', 'Podcast'), tabBarIcon: icon({ ios: 'mic', android: 'mic', web: 'mic' }) }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: t('Shop', 'Kedai'), tabBarIcon: icon({ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }) }}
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
