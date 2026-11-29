import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import * as api from '@/lib/shopify/api';
import type { CollectionSortKey, ProductSortKey } from '@/lib/shopify/types';

export function useShop() {
  return useQuery({ queryKey: ['shop'], queryFn: api.getShop, staleTime: 10 * 60 * 1000 });
}

export function useCollections() {
  return useQuery({ queryKey: ['collections'], queryFn: api.getCollections });
}

/** Options de tri, identiques à celles d'une boutique Shopify. */
export const SORT_OPTIONS = [
  { id: 'featured', label: 'En vedette' },
  { id: 'best-selling', label: 'Meilleures ventes' },
  { id: 'title-asc', label: 'Alphabétique, de A à Z' },
  { id: 'title-desc', label: 'Alphabétique, de Z à A' },
  { id: 'price-asc', label: 'Prix : faible à élevé' },
  { id: 'price-desc', label: 'Prix : élevé à faible' },
  { id: 'created-desc', label: 'Date, de la plus récente à la plus ancienne' },
  { id: 'created-asc', label: 'Date, de la plus ancienne à la plus récente' },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]['id'];

function collectionSort(sort: SortId): { sortKey: CollectionSortKey; reverse: boolean } {
  switch (sort) {
    case 'best-selling':
      return { sortKey: 'BEST_SELLING', reverse: false };
    case 'title-asc':
      return { sortKey: 'TITLE', reverse: false };
    case 'title-desc':
      return { sortKey: 'TITLE', reverse: true };
    case 'price-asc':
      return { sortKey: 'PRICE', reverse: false };
    case 'price-desc':
      return { sortKey: 'PRICE', reverse: true };
    case 'created-desc':
      return { sortKey: 'CREATED', reverse: true };
    case 'created-asc':
      return { sortKey: 'CREATED', reverse: false };
    default:
      return { sortKey: 'COLLECTION_DEFAULT', reverse: false };
  }
}

function productSort(sort: SortId): { sortKey: ProductSortKey; reverse: boolean } {
  const { sortKey, reverse } = collectionSort(sort);
  if (sortKey === 'CREATED') return { sortKey: 'CREATED_AT', reverse };
  if (sortKey === 'COLLECTION_DEFAULT' || sortKey === 'MANUAL' || sortKey === 'RELEVANCE') {
    return { sortKey: 'BEST_SELLING', reverse: false };
  }
  return { sortKey, reverse };
}

export function useCollectionProducts(
  handle: string,
  sort: SortId,
  filters: Record<string, unknown>[] = [],
) {
  return useInfiniteQuery({
    queryKey: ['collection', handle, sort, filters],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      api.getCollection(handle, { ...collectionSort(sort), filters, after: pageParam }),
    getNextPageParam: (last) =>
      last?.products.pageInfo.hasNextPage ? last.products.pageInfo.endCursor : undefined,
    placeholderData: keepPreviousData,
    enabled: Boolean(handle),
  });
}

/** Aperçu d'une collection pour l'accueil (quelques produits). */
export function useCollectionPreview(handle: string, first = 8) {
  return useQuery({
    queryKey: ['collection-preview', handle, first],
    queryFn: () => api.getCollection(handle, { first }),
    enabled: Boolean(handle),
  });
}

export function useAllProducts(sort: SortId) {
  return useInfiniteQuery({
    queryKey: ['products', sort],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => api.getAllProducts({ ...productSort(sort), after: pageParam }),
    getNextPageParam: (last) => (last.pageInfo.hasNextPage ? last.pageInfo.endCursor : undefined),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(handle: string | undefined) {
  return useQuery({
    queryKey: ['product', handle],
    queryFn: () => api.getProduct(handle!),
    enabled: Boolean(handle),
  });
}

export function useRecommendations(handle: string | undefined) {
  return useQuery({
    queryKey: ['recommendations', handle],
    queryFn: () => api.getProductRecommendations(handle!),
    enabled: Boolean(handle),
  });
}

export function useProductsByIds(ids: string[]) {
  return useQuery({
    queryKey: ['products-by-id', ids],
    queryFn: () => api.getProductsByIds(ids),
    placeholderData: keepPreviousData,
  });
}

export function useSearch(query: string, sort: 'RELEVANCE' | 'PRICE_ASC' | 'PRICE_DESC', filters: Record<string, unknown>[] = []) {
  return useInfiniteQuery({
    queryKey: ['search', query, sort, filters],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      api.searchProducts(query, {
        sortKey: sort === 'RELEVANCE' ? 'RELEVANCE' : 'PRICE',
        reverse: sort === 'PRICE_DESC',
        filters,
        after: pageParam,
      }),
    getNextPageParam: (last) => (last.pageInfo.hasNextPage ? last.pageInfo.endCursor : undefined),
    enabled: query.trim().length > 0,
    placeholderData: keepPreviousData,
  });
}

export function usePredictiveSearch(query: string) {
  return useQuery({
    queryKey: ['predictive', query],
    queryFn: () => api.predictiveSearch(query),
    enabled: query.trim().length > 1,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function usePage(handle: string | undefined) {
  return useQuery({
    queryKey: ['page', handle],
    queryFn: () => api.getPage(handle!),
    enabled: Boolean(handle),
  });
}

export function usePolicy(key: api.PolicyKey | undefined) {
  return useQuery({
    queryKey: ['policy', key],
    queryFn: () => api.getPolicy(key!),
    enabled: Boolean(key),
  });
}
