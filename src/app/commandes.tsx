import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { AppText, Badge, Container, EmptyState, LoadingView } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { financialLabel, formatDate, formatMoney, fulfillmentLabel, pluralize } from '@/lib/format';
import { sizedImage } from '@/lib/image';
import { useCustomer } from '@/providers/customer-provider';

export default function OrdersScreen() {
  const { customer, loading, refetch } = useCustomer();
  const orders = customer?.orders.nodes ?? [];

  return (
    <View style={styles.screen}>
      <AppHeader back title="Mes commandes" />
      {loading ? (
        <LoadingView />
      ) : !customer ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Connecte-toi"
          message="Connecte-toi pour voir tes commandes."
          action="Se connecter"
          onAction={() => router.replace('/connexion')}
        />
      ) : (
        <ScrollView refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={Colors.ink} />}>
          <Container style={{ padding: Spacing.lg, gap: Spacing.md }}>
            {orders.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title="Aucune commande"
                message="Tes commandes apparaîtront ici."
                action="Découvrir la boutique"
                onAction={() => router.navigate('/boutique')}
              />
            ) : (
              orders.map((order) => {
                const items = order.lineItems.nodes;
                const count = items.reduce((n, i) => n + i.quantity, 0);
                return (
                  <Pressable
                    key={order.id}
                    onPress={() => WebBrowser.openBrowserAsync(order.statusUrl, { controlsColor: Colors.ink })}
                    accessibilityRole="link"
                    style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <AppText variant="h3">Commande {order.name}</AppText>
                        <AppText variant="small">{formatDate(order.processedAt)}</AppText>
                      </View>
                      <Badge label={fulfillmentLabel(order.fulfillmentStatus)} tone={order.fulfillmentStatus === 'FULFILLED' ? 'dark' : 'light'} />
                    </View>
                    <View style={styles.thumbs}>
                      {items.slice(0, 5).map((item, i) => (
                        <Image
                          key={`${item.title}-${i}`}
                          source={{ uri: sizedImage(item.variant?.image?.url, 56) }}
                          style={styles.thumb}
                          contentFit="cover"
                        />
                      ))}
                    </View>
                    <View style={styles.cardFooter}>
                      <AppText variant="small" style={{ flex: 1 }}>
                        {pluralize(count, 'article')} · {financialLabel(order.financialStatus)}
                      </AppText>
                      <AppText variant="price">{formatMoney(order.totalPrice)}</AppText>
                      <Ionicons name="open-outline" size={16} color={Colors.muted} />
                    </View>
                  </Pressable>
                );
              })
            )}
          </Container>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  card: {
    backgroundColor: Colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  thumbs: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  thumb: {
    width: 52,
    height: 52,
    backgroundColor: Colors.stone,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});
