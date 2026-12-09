import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Tabs } from 'expo-router';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { colors } from '@/constants/theme';

type IconName = SymbolViewProps['name'];

function icon(name: IconName) {
  return ({ color }: { color: import('react-native').ColorValue }) => (
    <SymbolView name={name} tintColor={color as string} size={26} />
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarStyle: { backgroundColor: colors.card },
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.ink, fontWeight: '800' },
        headerShown: useClientOnlyValue(false, true),
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', headerTitle: 'Inkspire', tabBarIcon: icon({ ios: 'house', android: 'home', web: 'home' }) }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: 'Shop', tabBarIcon: icon({ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }) }}
      />
      <Tabs.Screen
        name="read"
        options={{ title: 'Read', tabBarIcon: icon({ ios: 'book', android: 'menu_book', web: 'menu_book' }) }}
      />
      <Tabs.Screen
        name="submit"
        options={{ title: 'Submit', tabBarIcon: icon({ ios: 'square.and.pencil', android: 'edit', web: 'edit' }) }}
      />
      <Tabs.Screen
        name="me"
        options={{ title: 'Me', tabBarIcon: icon({ ios: 'person', android: 'person', web: 'person' }) }}
      />
    </Tabs>
  );
}
