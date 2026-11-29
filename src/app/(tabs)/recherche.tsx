import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductList } from '@/components/product-grid';
import { SortFilterBar, type ActiveFilters } from '@/components/sort-filter';
import { AppText, Container, EmptyState, ErrorView, IconButton, LoadingView } from '@/components/ui';
import { Colors, Fonts, InputReset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useCollections, usePredictiveSearch, useSearch } from '@/hooks/queries';
import { formatMoney } from '@/lib/format';
import { sizedImage } from '@/lib/image';
import { storage, StorageKeys } from '@/lib/storage';
import { useCart } from '@/providers/cart-provider';

const SEARCH_SORTS = [
  { id: 'RELEVANCE', label: 'Pertinence' },
  { id: 'PRICE_ASC', label: 'Prix : faible à élevé' },
  { id: 'PRICE_DESC', label: 'Prix : élevé à faible' },
] as const;

type SearchSort = (typeof SEARCH_SORTS)[number]['id'];

function useDebounced<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { count } = useCart();
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [sort, setSort] = useState<SearchSort>('RELEVANCE');
  const [filters, setFilters] = useState<ActiveFilters>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<TextInputInstance>(null);
  const debounced = useDebounced(text);

  const predictive = usePredictiveSearch(submitted ? '' : debounced);
  const results = useSearch(submitted, sort, filters);
  const collections = useCollections();
  const items = useMemo(() => results.data?.pages.flatMap((p) => p.nodes) ?? [], [results.data]);
  const total = results.data?.pages[0]?.totalCount;

  useEffect(() => {
    storage.get<string[]>(StorageKeys.recentSearches).then((saved) => saved && setRecent(saved));
  }, []);

  const submit = (value: string) => {
    const q = value.trim();
    if (!q) return;
    Keyboard.dismiss();
    setText(q);
    setSubmitted(q);
    setFilters([]);
    const next = [q, ...recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 8);
    setRecent(next);
    storage.set(StorageKeys.recentSearches, next);
  };

  const clear = () => {
    setText('');
    setSubmitted('');
    setFilters([]);
    input.current?.focus();
  };

  const searchBar = (
    <View style={[styles.top, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.searchRow}>
        <View style={styles.field}>
          <Ionicons name="search" size={18} color={Colors.muted} />
          <TextInput
            ref={input}
            value={text}
            onChangeText={(t) => {
              setText(t);
              if (submitted) setSubmitted('');
            }}
            onSubmitEditing={() => submit(text)}
            placeholder="Rechercher"
            placeholderTextColor={Colors.muted}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.input}
            accessibilityLabel="Rechercher dans la boutique"
          />
          {text ? (
            <Pressable onPress={clear} hitSlop={10} accessibilityLabel="Effacer la recherche">
              <Ionicons name="close-circle" size={18} color={Colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <IconButton name="bag-outline" label="Panier" onPress={() => router.navigate('/panier')} badge={count} />
      </View>
    </View>
  );

  // Résultats complets
  if (submitted) {
    return (
      <View style={styles.screen}>
        {searchBar}
        {results.isLoading ? (
          <LoadingView />
        ) : results.isError ? (
          <ErrorView error={results.error} onRetry={() => results.refetch()} />
        ) : (
          <ProductList
            products={items}
            header={
              <Container>
                <View style={styles.resultsIntro}>
                  <AppText variant="eyebrow">Résultats de recherche</AppText>
                  <AppText variant="h1">« {submitted} »</AppText>
                </View>
                <SortFilterBar
                  count={total}
                  sortOptions={SEARCH_SORTS}
                  sort={sort}
                  onSortChange={(id) => setSort(id as SearchSort)}
                  filters={results.data?.pages[0]?.productFilters}
                  active={filters}
                  onFiltersChange={setFilters}
                />
              </Container>
            }
            empty={
              <EmptyState
                icon="search-outline"
                title="Aucun résultat"
                message={`Aucun produit ne correspond à « ${submitted} ». Vérifie l’orthographe ou essaie un autre mot.`}
              />
            }
            onEndReached={() => results.hasNextPage && !results.isFetchingNextPage && results.fetchNextPage()}
            loadingMore={results.isFetchingNextPage}
          />
        )}
      </View>
    );
  }

  const suggestions = predictive.data;
  const showSuggestions = debounced.trim().length > 1 && suggestions;

  return (
    <View style={styles.screen}>
      {searchBar}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        {showSuggestions ? (
          <View style={{ gap: Spacing.xl }}>
            {suggestions.queries.length ? (
              <View style={styles.group}>
                <AppText variant="eyebrow">Suggestions</AppText>
                {suggestions.queries.map((q) => (
                  <Pressable key={q.text} onPress={() => submit(q.text)} style={styles.suggestion}>
                    <Ionicons name="search-outline" size={16} color={Colors.muted} />
                    <AppText variant="body">{q.text}</AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.group}>
              <AppText variant="eyebrow">Produits</AppText>
              {suggestions.products.length === 0 ? (
                <AppText variant="small">Aucun produit pour « {debounced} ».</AppText>
              ) : (
                suggestions.products.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => router.push(`/produit/${p.handle}`)}
                    style={({ pressed }) => [styles.productRow, pressed && { opacity: 0.7 }]}>
                    <Image source={{ uri: sizedImage(p.featuredImage?.url, 64) }} style={styles.thumb} contentFit="cover" />
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyMedium" numberOfLines={1}>
                        {p.title}
                      </AppText>
                      <AppText variant="small">{formatMoney(p.priceRange.minVariantPrice)}</AppText>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
                  </Pressable>
                ))
              )}
            </View>

            {suggestions.collections.length ? (
              <View style={styles.group}>
                <AppText variant="eyebrow">Collections</AppText>
                {suggestions.collections.map((c) => (
                  <Pressable key={c.id} onPress={() => router.push(`/collection/${c.handle}`)} style={styles.suggestion}>
                    <AppText variant="body">{c.title}</AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {suggestions.pages.length ? (
              <View style={styles.group}>
                <AppText variant="eyebrow">Pages</AppText>
                {suggestions.pages.map((pg) => (
                  <Pressable
                    key={pg.handle}
                    onPress={() => router.push(pg.handle === 'contact' ? '/contact' : `/page/${pg.handle}`)}
                    style={styles.suggestion}>
                    <AppText variant="body">{pg.title}</AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <Pressable onPress={() => submit(debounced)} style={styles.searchFor}>
              <Text style={styles.searchForText}>Rechercher « {debounced} »</Text>
              <Ionicons name="arrow-forward" size={18} color={Colors.ink} />
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: Spacing.xxl }}>
            {recent.length ? (
              <View style={styles.group}>
                <View style={styles.groupHeader}>
                  <AppText variant="eyebrow">Recherches récentes</AppText>
                  <Pressable
                    onPress={() => {
                      setRecent([]);
                      storage.remove(StorageKeys.recentSearches);
                    }}
                    hitSlop={8}>
                    <Text style={styles.clearText}>Effacer</Text>
                  </Pressable>
                </View>
                {recent.map((r) => (
                  <Pressable key={r} onPress={() => submit(r)} style={styles.suggestion}>
                    <Ionicons name="time-outline" size={16} color={Colors.muted} />
                    <AppText variant="body">{r}</AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.group}>
              <AppText variant="eyebrow">Idées de recherche</AppText>
              <View style={styles.chips}>
                {['T-shirt', 'Chandail', 'Capuchon', 'Pantalon', 'Délavé', 'Noir'].map((term) => (
                  <Pressable key={term} onPress={() => submit(term)} style={styles.chip}>
                    <Text style={styles.chipText}>{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {collections.data ? (
              <View style={styles.group}>
                <AppText variant="eyebrow">Collections</AppText>
                {collections.data
                  .filter((c) => c.handle !== 'frontpage')
                  .map((c) => (
                    <Pressable key={c.id} onPress={() => router.push(`/collection/${c.handle}`)} style={styles.collectionRow}>
                      <AppText variant="h3" style={{ flex: 1 }}>
                        {c.title}
                      </AppText>
                      <Ionicons name="arrow-forward" size={16} color={Colors.ink} />
                    </Pressable>
                  ))}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  top: {
    backgroundColor: Colors.paper,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
    paddingBottom: Spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 46,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.ink,
  },
  input: {
    ...InputReset,
    flex: 1,
    height: '100%',
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
  },
  body: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  resultsIntro: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  group: {
    gap: Spacing.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
    textDecorationLine: 'underline',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  thumb: {
    width: 56,
    height: 56,
    backgroundColor: Colors.stone,
  },
  searchFor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.line,
    paddingTop: Spacing.lg,
  },
  searchForText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  chipText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.ink,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
});
