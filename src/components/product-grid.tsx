import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useGrid } from '@/hooks/use-layout';
import type { ProductCard as ProductCardType } from '@/lib/shopify/types';

import { ProductCard } from './product-card';
import { AppText } from './ui';

/** Grille simple (non virtualisée) pour les sections de l'accueil. */
export function ProductGrid({ products, limit }: { products: ProductCardType[]; limit?: number }) {
  const { itemWidth, gap, padding } = useGrid();
  const items = limit ? products.slice(0, limit) : products;
  return (
    <View style={[styles.grid, { paddingHorizontal: padding, columnGap: gap }]}>
      {items.map((p) => (
        <ProductCard key={p.id} product={p} width={itemWidth} />
      ))}
    </View>
  );
}

/** Rangée défilante horizontale (recommandations, collections de l'accueil). */
export function ProductRail({ products }: { products: ProductCardType[] }) {
  const { windowWidth } = useGrid();
  const cardWidth = Math.min(260, Math.max(150, windowWidth * 0.42));
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}
      decelerationRate="fast"
      snapToInterval={cardWidth + Spacing.sm}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} width={cardWidth} />
      ))}
    </ScrollView>
  );
}

/** Liste paginée et virtualisée pour les pages collection / recherche. */
export function ProductList({
  products,
  header,
  empty,
  onEndReached,
  loadingMore,
  refreshing,
  onRefresh,
}: {
  products: ProductCardType[];
  header?: ReactElement;
  empty?: ReactElement;
  onEndReached?: () => void;
  loadingMore?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { columns, itemWidth, gap, padding } = useGrid();
  return (
    <FlatList
      key={columns}
      data={products}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ProductCard product={item} width={itemWidth} />}
      columnWrapperStyle={columns > 1 ? { gap, paddingHorizontal: padding, maxWidth: MaxContentWidth, alignSelf: 'center', width: '100%' } : undefined}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={
        loadingMore ? (
          <ActivityIndicator style={{ marginVertical: Spacing.xl }} color={Colors.ink} />
        ) : products.length > 0 ? (
          <AppText variant="caption" center style={{ marginVertical: Spacing.xl }}>
            {products.length} produit{products.length > 1 ? 's' : ''}
          </AppText>
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.6}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={Colors.ink} /> : undefined}
      contentContainerStyle={{ paddingBottom: Spacing.xxl }}
      keyboardDismissMode="on-drag"
    />
  );
}

export function goToProduct(handle: string) {
  router.push(`/produit/${handle}`);
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  rail: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
});
