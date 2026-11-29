import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HOME } from '@/constants/config';
import { Colors, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useCart } from '@/providers/cart-provider';

import { Logo } from './logo';
import { IconButton } from './ui';

export function AnnouncementBar({ text = HOME.announcement }: { text?: string }) {
  return (
    <View style={styles.announcement}>
      <Text style={styles.announcementText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/**
 * En-tête de l'app, calqué sur celui du site : menu à gauche,
 * logo au centre, recherche et panier à droite.
 */
export function AppHeader({
  back,
  title,
  showAnnouncement,
  right,
  hideCart,
}: {
  back?: boolean;
  title?: string;
  showAnnouncement?: boolean;
  right?: ReactNode;
  hideCart?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { count } = useCart();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      {showAnnouncement ? <AnnouncementBar /> : null}
      <View style={styles.bar}>
        <View style={styles.side}>
          {back ? (
            <IconButton name="chevron-back" label="Retour" onPress={goBack} size={24} />
          ) : (
            <IconButton name="menu-outline" label="Ouvrir le menu" onPress={() => router.push('/menu')} size={26} />
          )}
          {!back ? (
            <IconButton name="search-outline" label="Rechercher" onPress={() => router.push('/recherche')} />
          ) : null}
        </View>

        <Pressable
          style={styles.center}
          onPress={() => router.navigate('/')}
          accessibilityRole="link"
          accessibilityLabel="Accueil NOSTERE">
          {title ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : (
            <Logo size={20} />
          )}
        </Pressable>

        <View style={[styles.side, styles.sideRight]}>
          {right}
          {back ? (
            <IconButton name="search-outline" label="Rechercher" onPress={() => router.push('/recherche')} />
          ) : (
            <IconButton name="person-outline" label="Mon compte" onPress={() => router.navigate('/compte')} />
          )}
          {!hideCart ? (
            <IconButton
              name="bag-outline"
              label={`Panier, ${count} article${count > 1 ? 's' : ''}`}
              onPress={() => router.navigate('/panier')}
              badge={count}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.paper,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
    zIndex: 10,
  },
  announcement: {
    backgroundColor: Colors.ink,
    paddingVertical: 8,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  announcementText: {
    color: Colors.cream,
    fontFamily: Fonts.label,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  side: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 96,
  },
  sideRight: {
    justifyContent: 'flex-end',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
});
