import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CollectionTile } from '@/components/collection-tile';
import { Footer } from '@/components/footer';
import { AppHeader } from '@/components/header';
import { ProductGrid, ProductRail } from '@/components/product-grid';
import { RichText } from '@/components/rich-text';
import { AppText, Button, Container, ErrorView, LoadingView, SectionHeader } from '@/components/ui';
import { HOME } from '@/constants/config';
import { Colors, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useCollectionPreview, useCollections, usePage } from '@/hooks/queries';
import { useGrid } from '@/hooks/use-layout';
import { sizedImage } from '@/lib/image';

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const collections = useCollections();

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  return (
    <View style={styles.screen}>
      <AppHeader showAnnouncement />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.ink} />}
        contentContainerStyle={{ paddingBottom: 0 }}>
        <Hero />
        {collections.isError ? (
          <ErrorView error={collections.error} onRetry={() => collections.refetch()} style={{ minHeight: 240 }} />
        ) : null}
        <Categories />
        {HOME.editorialCollections.map((handle, i) => (
          <EditorialCollection key={handle} handle={handle} index={i} />
        ))}
        <Featured />
        <About />
        <Reassurance />
        <Footer />
      </ScrollView>
    </View>
  );
}

function Hero() {
  const { windowWidth } = useGrid();
  const source = useCollectionPreview(HOME.hero.imageFrom, 1);
  const product = source.data?.products.nodes[0];
  const width = Math.min(windowWidth, MaxContentWidth);
  const height = Math.min(Math.round(width * 1.3), 680);

  return (
    <Container>
      <View style={[styles.hero, { height }]}>
        {product?.featuredImage ? (
          <Image
            source={{ uri: sizedImage(product.featuredImage.url, width) }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
            accessibilityLabel={product.featuredImage.altText ?? product.title}
          />
        ) : null}
        <LinearGradient
          colors={['rgba(21,20,19,0)', 'rgba(21,20,19,0.55)', 'rgba(21,20,19,0.92)']}
          locations={[0.15, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroContent}>
          <Text style={styles.heroEyebrow}>{HOME.hero.eyebrow}</Text>
          <Text style={styles.heroTitle}>{HOME.hero.title}</Text>
          <Text style={styles.heroSubtitle}>{HOME.hero.subtitle}</Text>
          <View style={styles.heroButtons}>
            <Button
              title={HOME.hero.cta}
              variant="light"
              onPress={() => router.push(`/collection/${HOME.hero.collection}`)}
            />
            {product ? (
              <Button
                title="La pièce signature"
                variant="outlineLight"
                onPress={() => router.push(`/produit/${product.handle}`)}
              />
            ) : null}
          </View>
        </View>
      </View>
    </Container>
  );
}

function Categories() {
  const { data } = useCollections();
  const { contentWidth } = useGrid();
  if (!data) return null;
  const items = HOME.categories
    .map((handle) => data.find((c) => c.handle === handle))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  if (!items.length) return null;
  const gap = Spacing.sm;
  const width = Math.floor((contentWidth - Spacing.lg * 2 - gap * (items.length - 1)) / items.length);

  return (
    <Container style={styles.section}>
      <SectionHeader eyebrow="Catégories" title="Magasiner par pièce" />
      <View style={[styles.row, { gap, paddingHorizontal: Spacing.lg }]}>
        {items.map((c) => (
          <CollectionTile
            key={c.id}
            handle={c.handle}
            title={c.title}
            imageUrl={c.image?.url ?? c.products.nodes[0]?.featuredImage?.url}
            width={width}
            height={Math.round(width * 1.3)}
          />
        ))}
      </View>
    </Container>
  );
}

function EditorialCollection({ handle, index }: { handle: string; index: number }) {
  const { data, isLoading } = useCollectionPreview(handle, 10);
  if (isLoading) return <LoadingView style={{ minHeight: 200 }} />;
  if (!data || data.products.nodes.length === 0) return null;
  const dark = index % 2 === 1;

  return (
    <View style={[styles.section, dark && styles.darkSection]}>
      <Container>
        <SectionHeader
          eyebrow={`Collection ${String(index + 1).padStart(2, '0')}`}
          title={data.title}
          action="Voir tout"
          onAction={() => router.push(`/collection/${handle}`)}
          style={dark ? { marginBottom: Spacing.sm } : undefined}
        />
        {data.description ? (
          <AppText variant="small" style={[styles.collectionDescription, dark && { color: '#4F4A44' }]}>
            {data.description}
          </AppText>
        ) : null}
        <ProductRail products={data.products.nodes} />
      </Container>
    </View>
  );
}

function Featured() {
  const { data } = useCollectionPreview(HOME.featured, 8);
  if (!data || data.products.nodes.length === 0) return null;
  return (
    <Container style={styles.section}>
      <SectionHeader eyebrow="La boutique" title={data.title} />
      <ProductGrid products={data.products.nodes} limit={8} />
      <View style={{ paddingHorizontal: Spacing.lg }}>
        <Button
          title="Voir tous les vêtements"
          variant="outline"
          onPress={() => router.push(`/collection/${HOME.featured}`)}
        />
      </View>
    </Container>
  );
}

function About() {
  const { data } = usePage('a-propos');
  if (!data) return null;
  return (
    <View style={styles.about}>
      <Container style={{ paddingHorizontal: Spacing.xl, gap: Spacing.lg }}>
        <AppText variant="eyebrow" color="#9C958A">
          {data.title}
        </AppText>
        <AboutBody html={data.body} />
      </Container>
    </View>
  );
}

/** Le texte « À propos » de Shopify, mis en forme façon éditorial. */
function AboutBody({ html }: { html: string }) {
  // La première phrase sert d'accroche en italique.
  const [first, ...rest] = html.split('</p>');
  const headline = first.replace(/<[^>]+>/g, '').trim();
  return (
    <View style={{ gap: Spacing.lg }}>
      <Text style={styles.aboutHeadline}>{headline}</Text>
      <RichText html={rest.join('</p>')} color={Colors.cream} style={{ gap: Spacing.lg }} />
    </View>
  );
}

function Reassurance() {
  const items: { icon: ComponentProps<typeof Ionicons>['name']; title: string; text: string; href: string }[] = [
    { icon: 'cube-outline', title: 'Livraison et retours', text: 'Frais calculés au paiement', href: '/page/livraison-et-retours' },
    { icon: 'resize-outline', title: 'Guide des tailles', text: 'Mesures sur chaque fiche', href: '/page/guide-des-tailles' },
    { icon: 'lock-closed-outline', title: 'Paiement sécurisé', text: 'Caisse Shopify, Shop Pay', href: '/page/faq' },
    { icon: 'chatbubble-outline', title: 'Contact', text: 'Une question ? Écris-nous', href: '/contact' },
  ];
  return (
    <Container style={[styles.section, styles.reassurance]}>
      {items.map((item) => (
        <Pressable
          key={item.title}
          onPress={() => router.push(item.href as never)}
          accessibilityRole="link"
          style={styles.reassuranceItem}>
          <Ionicons name={item.icon} size={22} color={Colors.ink} />
          <View style={{ flex: 1 }}>
            <AppText variant="label">{item.title}</AppText>
            <AppText variant="small">{item.text}</AppText>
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
  hero: {
    width: '100%',
    backgroundColor: Colors.charcoal,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  heroContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
    maxWidth: 620,
  },
  heroEyebrow: {
    fontFamily: Fonts.label,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: Colors.cream,
  },
  heroTitle: {
    fontFamily: Fonts.display,
    fontSize: 31,
    lineHeight: 34,
    textTransform: 'uppercase',
    color: Colors.paper,
  },
  heroSubtitle: {
    fontFamily: Fonts.serifItalic,
    fontSize: 20,
    lineHeight: 25,
    color: Colors.cream,
  },
  heroButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  section: {
    paddingTop: Spacing.xxxl,
  },
  darkSection: {
    backgroundColor: Colors.sand,
    marginTop: Spacing.xxxl,
    paddingBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
  },
  collectionDescription: {
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
    maxWidth: 520,
  },
  about: {
    backgroundColor: Colors.ink,
    marginTop: Spacing.xxxl,
    paddingVertical: Spacing.xxxl + Spacing.lg,
  },
  aboutHeadline: {
    fontFamily: Fonts.serifItalic,
    fontSize: 34,
    lineHeight: 40,
    color: Colors.cream,
  },
  reassurance: {
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  reassuranceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minWidth: 260,
    flex: 1,
    paddingVertical: Spacing.sm,
  },
});
