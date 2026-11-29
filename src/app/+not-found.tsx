import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { EmptyState } from '@/components/ui';
import { Colors } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <View style={styles.screen}>
      <AppHeader back />
      <EmptyState
        icon="compass-outline"
        title="Page introuvable"
        message="La page que tu cherches n’existe pas ou a été déplacée."
        action="Retour à l’accueil"
        onAction={() => router.replace('/')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
});
