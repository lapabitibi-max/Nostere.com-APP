import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Accordion } from '@/components/accordion';
import { AppHeader } from '@/components/header';
import { ImageGallery } from '@/components/image-gallery';
import { OptionPicker } from '@/components/option-picker';
import { ProductRail } from '@/components/product-grid';
import { QuantityStepper } from '@/components/quantity-stepper';
import { Blocks, RichText } from '@/components/rich-text';
import { Sheet } from '@/components/sheet';
import { AppText, Button, Divider, EmptyState, ErrorView, IconButton, LoadingView, SectionHeader } from '@/components/ui';
import { SITE_URL } from '@/constants/config';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePage, useProduct, useRecommendations } from '@/hooks/queries';
import { formatMoney, isDiscounted } from '@/lib/format';
import { splitDescription } from '@/lib/html';
import {
  findVariant,
  getColorOption,
  hasOnlyDefaultVariant,
  imagesForColor,
  initialSelection,
  isOptionValueAvailable,
  isSizeOption,
  orderedOptions,
} from '@/lib/product';
import { createCart } from '@/lib/shopify/api';
import { useCart } from '@/providers/cart-provider';
import { useToast } from '@/providers/toast-provider';
import { useWishlist } from '@/providers/wishlist-provider';

export default function ProductScreen() {
  const { handle, couleur } = useLocalSearchParams<{ handle: string; couleur?: string }>();
  const { data: product, isLoading, isError, error, refetch } = useProduct(handle);
  const recommendations = useRecommendations(handle);
  const shipping = usePage('livraison-et-retours');
  const { addItem, busy } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [buying, setBuying] = useState(false);

  // Nouvelle fiche (ou couleur demandée) : sélection de la première variante disponible.
  const selectionKey = product ? `${product.id}|${couleur ?? ''}` : '';
  const [appliedKey, setAppliedKey] = useState('');
  if (product && appliedKey !== selectionKey) {
    setAppliedKey(selectionKey);
    setSelected(initialSelection(product, couleur));
    setQuantity(1);
  }

  const variants = product?.variants.nodes ?? [];
  const variant = product ? findVariant(variants, selected) : undefined;
  const colorOption = product ? getColorOption(product) : undefined;
  const selectedColor = colorOption ? selected[colorOption.name] : undefined;
  const images = useMemo(
    () => (product ? imagesForColor(product, selectedColor) : []),
    [product, selectedColor],
  );
  const description = useMemo(() => splitDescription(product?.descriptionHtml ?? ''), [product?.descriptionHtml]);
  const options = useMemo(() => (product ? orderedOptions(product) : []), [product]);
  const sizeGuide = description.sections.find((s) => /taille|size/i.test(s.title));

  const wide = windowWidth >= 900;
  const contentWidth = Math.min(windowWidth, MaxContentWidth);
  const galleryWidth = wide ? Math.floor(contentWidth * 0.56) : windowWidth;

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <LoadingView />
      </View>
    );
  }
  if (isError) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <ErrorView error={error} onRetry={() => refetch()} />
      </View>
    );
  }
  if (!product) {
    return (
      <View style={styles.screen}>
        <AppHeader back />
        <EmptyState icon="shirt-outline" title="Produit introuvable" message="Ce produit n’est plus disponible." />
      </View>
    );
  }

  const price = variant?.price ?? product.priceRange.minVariantPrice;
  const compareAt = variant?.compareAtPrice ?? null;
  const onSale = isDiscounted(price, compareAt);
  const available = variant?.availableForSale ?? false;
  const favorite = has(product.id);
  const showOptions = !hasOnlyDefaultVariant(product);

  const onAdd = async () => {
    if (!variant) {
      toast.show('Choisis une option.', { tone: 'error' });
      return;
    }
    await addItem(variant.id, quantity);
  };

  const onBuyNow = async () => {
    if (!variant) return;
    setBuying(true);
    try {
      const cart = await createCart([{ merchandiseId: variant.id, quantity }]);
      if (Platform.OS === 'web') window.location.assign(cart.checkoutUrl);
      else await WebBrowser.openBrowserAsync(cart.checkoutUrl, { controlsColor: Colors.ink });
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Paiement indisponible.', { tone: 'error' });
    } finally {
      setBuying(false);
    }
  };

  const onShare = async () => {
    const url = product.onlineStoreUrl ?? `${SITE_URL}/products/${product.handle}`;
    try {
      await Share.share({ message: `${product.title} — NOSTERE\n${url}`, url, title: product.title });
    } catch {
      // annulé
    }
  };

  const details = (
    <View style={[styles.details, wide && styles.detailsWide]}>
      <View style={styles.titleRow}>
        <View style={{ flex: 1, gap: Spacing.xs }}>
          <AppText variant="eyebrow">{product.vendor || 'NOSTERE'}</AppText>
          <AppText variant="h1" accessibilityRole="header">
            {product.title}
          </AppText>
        </View>
        <IconButton
          name={favorite ? 'heart' : 'heart-outline'}
          label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          onPress={() => toggle(product.id)}
        />
        <IconButton name="share-outline" label="Partager" onPress={onShare} />
      </View>

      <View style={styles.priceRow}>
        <AppText variant="h2" color={onSale ? Colors.accent : Colors.ink} style={{ textTransform: 'none' }}>
          {formatMoney(price)}
        </AppText>
        {onSale ? (
          <AppText variant="bodyMedium" color={Colors.muted} style={{ textDecorationLine: 'line-through' }}>
            {formatMoney(compareAt)}
          </AppText>
        ) : null}
        {onSale ? <AppText variant="label" color={Colors.accent}>Solde</AppText> : null}
      </View>
      <AppText variant="small">Frais d’expédition calculés à l’étape du paiement.</AppText>

      {showOptions
        ? options.map((option) => (
            <OptionPicker
              key={option.id}
              option={option}
              value={selected[option.name]}
              onChange={(value) => setSelected((s) => ({ ...s, [option.name]: value }))}
              isAvailable={(value) => isOptionValueAvailable(variants, selected, option.name, value)}
              onSizeGuide={isSizeOption(option.name) && sizeGuide ? () => setSizeGuideOpen(true) : undefined}
            />
          ))
        : null}

      <View style={{ gap: Spacing.md }}>
        <AppText variant="label">Quantité</AppText>
        <QuantityStepper value={quantity} onChange={setQuantity} disabled={!available} />
      </View>

      <View style={{ gap: Spacing.sm }}>
        <Button
          title={!variant ? 'Indisponible' : available ? 'Ajouter au panier' : 'Épuisé'}
          icon={available ? 'bag-add-outline' : undefined}
          disabled={!available}
          loading={busy}
          onPress={onAdd}
        />
        {available ? (
          <Button title="Acheter maintenant" variant="outline" loading={buying} onPress={onBuyNow} />
        ) : null}
      </View>

      {description.intro.length ? <Blocks blocks={description.intro} /> : null}

      <View>
        {description.sections.map((section) => (
          <Accordion key={section.title} title={section.title}>
            <Blocks blocks={section.blocks} />
          </Accordion>
        ))}
        {shipping.data ? (
          <Accordion title={shipping.data.title}>
            <RichText html={shipping.data.body} />
          </Accordion>
        ) : null}
        <Divider />
      </View>

    </View>
  );

  return (
    <View style={styles.screen}>
      <AppHeader back />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxxl }}>
        <View style={[styles.layout, wide && styles.layoutWide]}>
          <View style={wide ? { width: galleryWidth } : undefined}>
            <ImageGallery images={images} width={galleryWidth} />
          </View>
          {details}
        </View>

        {recommendations.data && recommendations.data.length > 0 ? (
          <View style={styles.recommendations}>
            <SectionHeader eyebrow="Recommandations" title="Tu aimeras aussi" />
            <ProductRail products={recommendations.data.filter((p) => p.handle !== product.handle)} />
          </View>
        ) : null}
      </ScrollView>

      {sizeGuide ? (
        <Sheet visible={sizeGuideOpen} title={sizeGuide.title} onClose={() => setSizeGuideOpen(false)}>
          <Blocks blocks={sizeGuide.blocks} />
        </Sheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  layout: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xxl,
    paddingTop: Spacing.xl,
  },
  details: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  detailsWide: {
    flex: 1,
    paddingTop: 0,
    paddingRight: Spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: -Spacing.md,
  },
  recommendations: {
    paddingTop: Spacing.xxl,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
});
