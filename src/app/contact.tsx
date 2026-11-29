import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { RichText } from '@/components/rich-text';
import { AppText, Button, Container } from '@/components/ui';
import { CONTACT_EMAIL, SITE_URL } from '@/constants/config';
import { Colors, Spacing } from '@/constants/theme';
import { usePage } from '@/hooks/queries';

/**
 * Contact. Le formulaire officiel de nostere.com (géré par Shopify) s'ouvre
 * dans le navigateur intégré : les messages arrivent au même endroit que
 * ceux du site.
 */
export default function ContactScreen() {
  const page = usePage('contact');

  return (
    <View style={styles.screen}>
      <AppHeader back />
      <ScrollView>
        <Container style={styles.content}>
          <AppText variant="eyebrow">NOSTERE</AppText>
          <AppText variant="h1" accessibilityRole="header">
            {page.data?.title ?? 'Contact'}
          </AppText>
          {page.data?.body ? (
            <RichText html={page.data.body} />
          ) : (
            <AppText variant="body" color={Colors.muted}>
              Une question sur une pièce, une taille ou une commande ? Écris à NOSTERE.
            </AppText>
          )}

          <View style={styles.actions}>
            <Button
              title="Ouvrir le formulaire de contact"
              icon="create-outline"
              onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/pages/contact`, { controlsColor: Colors.ink })}
            />
            {CONTACT_EMAIL ? (
              <Button
                title={`Écrire à ${CONTACT_EMAIL}`}
                variant="outline"
                icon="mail-outline"
                onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
              />
            ) : null}
          </View>

          <View style={styles.links}>
            <AppText variant="eyebrow">Avant d’écrire</AppText>
            {[
              { label: 'FAQ', href: '/page/faq' },
              { label: 'Guide des tailles', href: '/page/guide-des-tailles' },
              { label: 'Livraison et retours', href: '/page/livraison-et-retours' },
            ].map((link) => (
              <Pressable key={link.href} onPress={() => router.push(link.href as never)} style={styles.link} accessibilityRole="link">
                <AppText variant="body" style={{ flex: 1 }}>
                  {link.label}
                </AppText>
                <Ionicons name="arrow-forward" size={16} color={Colors.ink} />
              </Pressable>
            ))}
          </View>
        </Container>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
    maxWidth: 760,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  links: {
    marginTop: Spacing.xl,
    gap: Spacing.xs,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
});
