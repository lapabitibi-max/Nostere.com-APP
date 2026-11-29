import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { ProductList } from '@/components/product-grid';
import { SortFilterBar, type ActiveFilters } from '@/components/sort-filter';
import { AppText, Container, EmptyState, ErrorView, LoadingView } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { SORT_OPTIONS, useCollectionProducts, type SortId } from '@/hooks/queries';

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const [sort, setSort] = useState<SortId>('featured');
  const [filters, setFilters] = useState<ActiveFilters>([]);
  const query = useCollectionProducts(handle ?? '', sort, filters);

  const first = query.data?.pages[0];
  const items = useMemo(() => query.data?.pages.flatMap((p) => p?.products.nodes ?? []) ?? [], [query.data]);

  if (query.isLoading) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <LoadingView />
      </View>
    );
  }

  if (query.isError) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <ErrorView error={query.error} onRetry={() => query.refetch()} />
      </View>
    );
  }

  if (!first) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <EmptyState icon="albums-outline" title="Collection introuvable" message="Cette collection n’existe plus." />
      </View>
    );
  }

  const header = (
    <Container>
      <View style={styles.intro}>
        <AppText variant="eyebrow">Collection</AppText>
        <AppText variant="h1">{first.title}</AppText>
        {first.description ? (
          <AppText variant="body" color={Colors.muted} style={{ maxWidth: 560 }}>
            {first.description}
          </AppText>
        ) : null}
      </View>
      <SortFilterBar
        count={query.hasNextPage ? undefined : items.length}
        sortOptions={SORT_OPTIONS}
        sort={sort}
        onSortChange={(id) => setSort(id as SortId)}
        filters={first.products.filters}
        active={filters}
        onFiltersChange={setFilters}
      />
    </Container>
  );

  return (
    <View style={styles.screen}>
      <AppHeader back />
      <ProductList
        products={items}
        header={header}
        empty={
          <EmptyState
            icon="funnel-outline"
            title="Aucun produit trouvé"
            message="Essaie de retirer des filtres."
            action={filters.length ? 'Effacer les filtres' : undefined}
            onAction={() => setFilters([])}
          />
        }
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        loadingMore={query.isFetchingNextPage}
        refreshing={query.isRefetching && !query.isFetchingNextPage}
        onRefresh={() => query.refetch()}
      />
      {query.isPlaceholderData ? (
        <View style={styles.updating} pointerEvents="none">
          <ActivityIndicator color={Colors.paper} />
        </View>
      ) : null}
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
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  updating: {
    position: 'absolute',
    bottom: Spacing.xl,
    alignSelf: 'center',
    backgroundColor: Colors.ink,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
