import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Link, Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { colors } from '@/constants/theme';
import { useCart } from '@/lib/cart';

type IconName = SymbolViewProps['name'];

function icon(name: IconName) {
  return ({ color }: { color: import('react-native').ColorValue }) => (
    <SymbolView name={name} tintColor={color as string} size={26} />
  );
}

function CartButton() {
  const { count } = useCart();
  return (
    <Link href="/cart" asChild>
      <Pressable style={{ marginRight: 16, flexDirection: 'row', alignItems: 'center' }}>
        <SymbolView name={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} tintColor={colors.ink} size={24} />
        {count > 0 && (
          <View
            style={{
              backgroundColor: colors.accent,
              borderRadius: 10,
              minWidth: 20,
              height: 20,
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: -6,
              marginTop: -14,
            }}>
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{count}</Text>
          </View>
        )}
      </Pressable>
    </Link>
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
        headerRight: () => <CartButton />,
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
