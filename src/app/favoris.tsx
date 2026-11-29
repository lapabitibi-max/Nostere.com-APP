import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { ProductList } from '@/components/product-grid';
import { AppText, Container, EmptyState, ErrorView, LoadingView } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useProductsByIds } from '@/hooks/queries';
import { useWishlist } from '@/providers/wishlist-provider';

export default function WishlistScreen() {
  const { ids } = useWishlist();
  const { data, isLoading, isError, error, refetch, isRefetching } = useProductsByIds(ids);
  const products = (data ?? []).filter((p) => ids.includes(p.id));

  return (
    <View style={styles.screen}>
      <AppHeader back title="Favoris" />
      {isLoading && ids.length > 0 ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => refetch()} />
      ) : (
        <ProductList
          products={products}
          refreshing={isRefetching}
          onRefresh={() => refetch()}
          header={
            products.length ? (
              <Container style={styles.intro}>
                <AppText variant="h1">Mes favoris</AppText>
                <AppText variant="small">Enregistrés sur cet appareil.</AppText>
              </Container>
            ) : undefined
          }
          empty={
            <EmptyState
              icon="heart-outline"
              title="Aucun favori"
              message="Touche le cœur d’un produit pour le retrouver ici."
              action="Découvrir la boutique"
              onAction={() => router.navigate('/boutique')}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  intro: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xs,
  },
});
