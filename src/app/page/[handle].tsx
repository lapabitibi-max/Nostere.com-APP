import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Footer } from '@/components/footer';
import { AppHeader } from '@/components/header';
import { RichText } from '@/components/rich-text';
import { AppText, Container, EmptyState, ErrorView, LoadingView } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useAllProducts, usePage } from '@/hooks/queries';
import { useGrid } from '@/hooks/use-layout';
import { formatMoney } from '@/lib/format';
import { sizedImage } from '@/lib/image';

/** Pages Shopify (À propos, FAQ, Lookbook…) affichées en natif. */
export default function PageScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data: page, isLoading, isError, error, refetch } = usePage(handle);

  return (
    <View style={styles.screen}>
      <AppHeader back />
      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => refetch()} />
      ) : !page ? (
        <EmptyState icon="document-text-outline" title="Page introuvable" message="Cette page n’existe plus." />
      ) : (
        <ScrollView>
          <Container style={styles.content}>
            <AppText variant="eyebrow">NOSTERE</AppText>
            <AppText variant="h1" accessibilityRole="header">
              {page.title}
            </AppText>
            <RichText html={page.body} style={{ marginTop: Spacing.md }} />
          </Container>
          {handle === 'lookbook' ? <Lookbook /> : null}
          <Footer />
        </ScrollView>
      )}
    </View>
  );
}

/** Lookbook : les pièces NOSTERE en grand format, à explorer une à une. */
function Lookbook() {
  const products = useAllProducts('created-desc');
  const { contentWidth } = useGrid();
  const items = useMemo(() => products.data?.pages.flatMap((p) => p.nodes) ?? [], [products.data]);
  const width = Math.min(contentWidth, 720) - Spacing.lg * 2;

  if (products.isLoading) return <LoadingView style={{ minHeight: 240 }} />;

  return (
    <Container style={{ alignItems: 'center', gap: Spacing.xxl, paddingTop: Spacing.xl }}>
      {items.map((p, i) => (
        <Pressable
          key={p.id}
          onPress={() => router.push(`/produit/${p.handle}`)}
          accessibilityRole="link"
          style={{ width, gap: Spacing.md }}>
          <Image
            source={{ uri: sizedImage(p.featuredImage?.url, width) }}
            style={{ width, height: width, backgroundColor: Colors.stone }}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.lookCaption}>
            <AppText variant="eyebrow">Silhouette {String(i + 1).padStart(2, '0')}</AppText>
            <AppText variant="h2">{p.title}</AppText>
            <AppText variant="small">{formatMoney(p.priceRange.minVariantPrice)} · Voir la pièce</AppText>
          </View>
        </Pressable>
      ))}
    </Container>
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
    gap: Spacing.sm,
    maxWidth: 760,
  },
  lookCaption: {
    gap: Spacing.xs,
  },
});
