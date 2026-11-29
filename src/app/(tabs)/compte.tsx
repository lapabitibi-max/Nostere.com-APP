import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { AppText, Button, Container, LoadingView } from '@/components/ui';
import { INFO_PAGES, SITE_URL } from '@/constants/config';
import { Colors, Spacing } from '@/constants/theme';
import { useShop } from '@/hooks/queries';
import { formatMoney, fulfillmentLabel, pluralize } from '@/lib/format';
import { useCustomer } from '@/providers/customer-provider';
import { useWishlist } from '@/providers/wishlist-provider';

type IconName = ComponentProps<typeof Ionicons>['name'];

function Row({ icon, label, detail, onPress }: { icon: IconName; label: string; detail?: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: Colors.sand }]}>
      <Ionicons name={icon} size={20} color={Colors.ink} />
      <AppText variant="body" style={{ flex: 1 }}>
        {label}
      </AppText>
      {detail ? <AppText variant="small">{detail}</AppText> : null}
      <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
    </Pressable>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="eyebrow" style={styles.groupTitle}>
        {title}
      </AppText>
      <View style={styles.groupBody}>{children}</View>
    </View>
  );
}

const PAGE_ICONS: Record<string, IconName> = {
  'a-propos': 'information-circle-outline',
  lookbook: 'images-outline',
  defiles: 'film-outline',
  faq: 'help-circle-outline',
  'guide-des-tailles': 'resize-outline',
  'livraison-et-retours': 'cube-outline',
  contact: 'chatbubble-outline',
};

export default function AccountScreen() {
  const { enabled, customer, loading, logout } = useCustomer();
  const { ids } = useWishlist();
  const shop = useShop();
  const policies = shop.data
    ? ([
        ['privacyPolicy', shop.data.shop.privacyPolicy],
        ['refundPolicy', shop.data.shop.refundPolicy],
        ['shippingPolicy', shop.data.shop.shippingPolicy],
        ['termsOfService', shop.data.shop.termsOfService],
      ] as const).filter(([, p]) => p)
    : [];

  const openWebAccount = () =>
    WebBrowser.openBrowserAsync(`${SITE_URL}/account`, { controlsColor: Colors.ink });

  const lastOrder = customer?.orders.nodes[0];

  return (
    <View style={styles.screen}>
      <AppHeader title="Mon compte" />
      <ScrollView contentContainerStyle={{ paddingBottom: Spacing.xxxl }}>
        <Container>
          {/* Bloc identité */}
          <View style={styles.hero}>
            {loading ? (
              <LoadingView style={{ minHeight: 120 }} />
            ) : customer ? (
              <View style={{ gap: Spacing.sm }}>
                <AppText variant="eyebrow" color="#A39C91">
                  Bienvenue
                </AppText>
                <AppText variant="h1" color={Colors.paper}>
                  {customer.firstName ?? customer.displayName}
                </AppText>
                <AppText variant="small" color="#CFC8BC">
                  {customer.email}
                </AppText>
                {lastOrder ? (
                  <Pressable onPress={() => router.push('/commandes')} style={styles.lastOrder}>
                    <AppText variant="label" color={Colors.cream}>
                      Dernière commande {lastOrder.name}
                    </AppText>
                    <AppText variant="small" color="#CFC8BC">
                      {fulfillmentLabel(lastOrder.fulfillmentStatus)} · {formatMoney(lastOrder.totalPrice)}
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            ) : (
              <View style={{ gap: Spacing.md }}>
                <AppText variant="eyebrow" color="#A39C91">
                  Compte NOSTERE
                </AppText>
                <AppText variant="h1" color={Colors.paper}>
                  Connecte-toi
                </AppText>
                <AppText variant="small" color="#CFC8BC">
                  Suis tes commandes et passe à la caisse plus rapidement.
                </AppText>
                <View style={styles.authButtons}>
                  {enabled ? (
                    <>
                      <Button title="Se connecter" variant="light" onPress={() => router.push('/connexion')} style={{ flex: 1 }} />
                      <Button
                        title="Créer un compte"
                        variant="outline"
                        style={{ flex: 1, borderColor: Colors.paper }}
                        onPress={() => router.push({ pathname: '/connexion', params: { mode: 'inscription' } })}
                      />
                    </>
                  ) : (
                    <Button title="Se connecter" variant="light" icon="log-in-outline" onPress={openWebAccount} style={{ flex: 1 }} />
                  )}
                </View>
              </View>
            )}
          </View>

          {customer ? (
            <Group title="Mon compte">
              <Row icon="receipt-outline" label="Mes commandes" detail={pluralize(customer.orders.nodes.length, 'commande')} onPress={() => router.push('/commandes')} />
              {customer.defaultAddress ? (
                <Row icon="location-outline" label="Adresse par défaut" detail={customer.defaultAddress.city ?? ''} onPress={openWebAccount} />
              ) : null}
              <Row icon="settings-outline" label="Gérer mon compte sur nostere.com" onPress={openWebAccount} />
              <Row icon="log-out-outline" label="Se déconnecter" onPress={logout} />
            </Group>
          ) : null}

          <Group title="Mes achats">
            <Row icon="heart-outline" label="Favoris" detail={ids.length ? String(ids.length) : undefined} onPress={() => router.push('/favoris')} />
            <Row icon="bag-outline" label="Panier" onPress={() => router.navigate('/panier')} />
            {!enabled ? <Row icon="receipt-outline" label="Suivre une commande" onPress={openWebAccount} /> : null}
          </Group>

          <Group title="NOSTERE">
            {INFO_PAGES.map((page) => (
              <Row
                key={page.handle}
                icon={PAGE_ICONS[page.handle] ?? 'document-text-outline'}
                label={page.title}
                onPress={() => router.push(page.handle === 'contact' ? '/contact' : `/page/${page.handle}`)}
              />
            ))}
          </Group>

          {policies.length ? (
            <Group title="Informations légales">
              {policies.map(([key, policy]) => (
                <Row key={key} icon="document-text-outline" label={policy!.title} onPress={() => router.push(`/politique/${key}`)} />
              ))}
              <Row
                icon="shield-outline"
                label="Vos choix en matière de confidentialité"
                onPress={() => router.push('/page/data-sharing-opt-out')}
              />
            </Group>
          ) : null}

          <Group title="Le site">
            <Row icon="globe-outline" label="Visiter nostere.com" onPress={() => WebBrowser.openBrowserAsync(SITE_URL)} />
          </Group>

          <AppText variant="caption" center style={{ marginTop: Spacing.xl }}>
            NOSTERE · version {Constants.expoConfig?.version ?? '1.0.0'}
          </AppText>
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
  hero: {
    backgroundColor: Colors.ink,
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  authButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  lastOrder: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#4A4741',
    gap: 2,
  },
  group: {
    marginTop: Spacing.xl,
  },
  groupTitle: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  groupBody: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.line,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
});
