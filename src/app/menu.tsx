import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { AppText, IconButton } from '@/components/ui';
import { INFO_PAGES } from '@/constants/config';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useCollections, useShop } from '@/hooks/queries';
import { openLink } from '@/lib/links';
import type { MenuItem } from '@/lib/shopify/types';

/** Menu latéral : reprend le menu principal du site (géré dans Shopify). */
export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const shop = useShop();
  const collections = useCollections();
  const mainItems: MenuItem[] = shop.data?.mainMenu?.items ?? [];

  const go = (fn: () => void) => {
    router.back();
    setTimeout(fn, 50);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <Logo size={20} />
        <IconButton name="close" label="Fermer le menu" onPress={() => router.back()} size={28} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xxl }]}>
        {mainItems.map((item) => (
          <View key={item.id}>
            <Pressable onPress={() => go(() => openLink(item.url))} style={styles.mainItem} accessibilityRole="link">
              <Text style={styles.mainText}>{item.title}</Text>
              <Ionicons name="arrow-forward" size={20} color={Colors.ink} />
            </Pressable>
            {item.items.map((child) => (
              <Pressable key={child.id} onPress={() => go(() => openLink(child.url))} style={styles.subItem}>
                <AppText variant="body">{child.title}</AppText>
              </Pressable>
            ))}
          </View>
        ))}

        {collections.data ? (
          <View style={styles.block}>
            <AppText variant="eyebrow">Collections</AppText>
            {collections.data
              .filter((c) => c.handle !== 'frontpage')
              .map((c) => (
                <Pressable key={c.id} onPress={() => go(() => router.push(`/collection/${c.handle}`))} style={styles.subItem}>
                  <AppText variant="h3">{c.title}</AppText>
                </Pressable>
              ))}
          </View>
        ) : null}

        <View style={styles.block}>
          <AppText variant="eyebrow">La maison</AppText>
          {INFO_PAGES.filter((p) => p.handle !== 'contact').map((page) => (
            <Pressable key={page.handle} onPress={() => go(() => router.push(`/page/${page.handle}`))} style={styles.subItem}>
              <AppText variant="body">{page.title}</AppText>
            </Pressable>
          ))}
        </View>

        <View style={styles.shortcuts}>
          <Shortcut icon="person-outline" label="Compte" onPress={() => go(() => router.navigate('/compte'))} />
          <Shortcut icon="heart-outline" label="Favoris" onPress={() => go(() => router.push('/favoris'))} />
          <Shortcut icon="search-outline" label="Rechercher" onPress={() => go(() => router.navigate('/recherche'))} />
        </View>
      </ScrollView>
    </View>
  );
}

function Shortcut({ icon, label, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.shortcut} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={Colors.ink} />
      <AppText variant="label">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    height: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.xs,
    width: '100%',
    maxWidth: 640,
  },
  mainItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  mainText: {
    fontFamily: Fonts.display,
    fontSize: 24,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  subItem: {
    paddingVertical: Spacing.sm + 2,
  },
  block: {
    marginTop: Spacing.xl,
    gap: Spacing.xs,
  },
  shortcuts: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xxl,
  },
  shortcut: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.sand,
  },
});
