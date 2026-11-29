import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { useCart } from '@/providers/cart-provider';

type IconName = ComponentProps<typeof Ionicons>['name'];

function icon(outline: IconName, filled: IconName) {
  function TabBarIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return (
      <Ionicons name={focused ? filled : outline} color={typeof color === 'string' ? color : Colors.ink} size={size - 2} />
    );
  }
  return TabBarIcon;
}

export default function TabsLayout() {
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.ink,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: {
          backgroundColor: Colors.paper,
          borderTopColor: Colors.line,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.label,
          fontSize: 11,
          letterSpacing: 0.2,
        },
        tabBarBadgeStyle: {
          backgroundColor: Colors.ink,
          color: Colors.paper,
          fontFamily: Fonts.bodySemiBold,
          fontSize: 10,
        },
        sceneStyle: { backgroundColor: Colors.paper },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="boutique" options={{ title: 'Boutique', tabBarIcon: icon('shirt-outline', 'shirt') }} />
      <Tabs.Screen name="recherche" options={{ title: 'Recherche', tabBarIcon: icon('search-outline', 'search') }} />
      <Tabs.Screen
        name="panier"
        options={{
          title: 'Panier',
          tabBarIcon: icon('bag-outline', 'bag'),
          tabBarBadge: count > 0 ? count : undefined,
        }}
      />
      <Tabs.Screen name="compte" options={{ title: 'Compte', tabBarIcon: icon('person-outline', 'person') }} />
    </Tabs>
  );
}
