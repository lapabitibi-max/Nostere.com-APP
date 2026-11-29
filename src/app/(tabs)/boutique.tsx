import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { ProductList } from '@/components/product-grid';
import { SortFilterBar } from '@/components/sort-filter';
import { AppText, Container, EmptyState, ErrorView, LoadingView } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { SORT_OPTIONS, useAllProducts, useCollections, type SortId } from '@/hooks/queries';

/** Catalogue : l'équivalent de nostere.com/collections/all. */
export default function ShopScreen() {
  const [sort, setSort] = useState<SortId>('best-selling');
  const products = useAllProducts(sort);
  const collections = useCollections();
  const items = useMemo(() => products.data?.pages.flatMap((p) => p.nodes) ?? [], [products.data]);
  const sortOptions = SORT_OPTIONS.filter((o) => o.id !== 'featured');

  const header = (
    <Container>
      <View style={styles.intro}>
        <AppText variant="eyebrow">NOSTERE</AppText>
        <AppText variant="h1">Catalogue</AppText>
      </View>
      {collections.data ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {collections.data
            .filter((c) => c.handle !== 'frontpage')
            .map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push(`/collection/${c.handle}`)}
                accessibilityRole="link"
                style={({ pressed }) => [styles.chip, pressed && { backgroundColor: Colors.sand }]}>
                <Text style={styles.chipText}>{c.title}</Text>
              </Pressable>
            ))}
        </ScrollView>
      ) : null}
      <SortFilterBar
        count={products.hasNextPage ? undefined : items.length}
        sortOptions={sortOptions}
        sort={sort}
        onSortChange={(id) => setSort(id as SortId)}
        active={[]}
        onFiltersChange={() => undefined}
      />
    </Container>
  );

  return (
    <View style={styles.screen}>
      <AppHeader />
      {products.isLoading ? (
        <LoadingView />
      ) : products.isError ? (
        <ErrorView error={products.error} onRetry={() => products.refetch()} />
      ) : (
        <ProductList
          products={items}
          header={header}
          empty={<EmptyState icon="shirt-outline" title="Aucun produit" message="Le catalogue est vide pour le moment." />}
          onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
          loadingMore={products.isFetchingNextPage}
          refreshing={products.isRefetching && !products.isFetchingNextPage}
          onRefresh={() => {
            products.refetch();
            collections.refetch();
          }}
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  chips: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.ink,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  chipText: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
});
