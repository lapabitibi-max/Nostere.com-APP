import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { formatMoney, isDiscounted } from '@/lib/format';
import { sizedImage } from '@/lib/image';
import { colorHex, getColorOption, isLightColor } from '@/lib/product';
import type { ProductCard as ProductCardType } from '@/lib/shopify/types';
import { useWishlist } from '@/providers/wishlist-provider';

import { AppText, Badge } from './ui';

export function ProductCard({ product, width }: { product: ProductCardType; width: number }) {
  const { has, toggle } = useWishlist();
  const [hovered, setHovered] = useState(false);
  const favorite = has(product.id);
  const colorOption = getColorOption(product);
  const colors = colorOption?.optionValues ?? [];
  const min = product.priceRange.minVariantPrice;
  const max = product.priceRange.maxVariantPrice;
  const onSale = isDiscounted(min, product.compareAtPriceRange.maxVariantPrice);
  const secondImage = product.images.nodes[1];
  const image = hovered && secondImage ? secondImage : product.featuredImage;

  return (
    <Pressable
      onPress={() => router.push(`/produit/${product.handle}`)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="link"
      accessibilityLabel={`${product.title}, ${formatMoney(min)}`}
      style={({ pressed }) => [{ width }, pressed && Platform.OS !== 'web' && { opacity: 0.85 }]}>
      <View style={[styles.imageWrap, { width, height: width }]}>
        <Image
          source={{ uri: sizedImage(image?.url, width) }}
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessibilityLabel={image?.altText ?? product.title}
        />
        <View style={styles.badges}>
          {!product.availableForSale ? <Badge label="Épuisé" tone="light" /> : null}
          {onSale && product.availableForSale ? <Badge label="Solde" tone="accent" /> : null}
        </View>
        <Pressable
          hitSlop={10}
          onPress={() => toggle(product.id)}
          accessibilityRole="button"
          accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          style={styles.heart}>
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={Colors.ink} />
        </Pressable>
      </View>

      <View style={styles.info}>
        <AppText variant="bodyMedium" numberOfLines={2} style={styles.title}>
          {product.title}
        </AppText>
        <View style={styles.priceRow}>
          <AppText variant="price" color={onSale ? Colors.accent : Colors.ink}>
            {min.amount !== max.amount ? `À partir de ${formatMoney(min)}` : formatMoney(min)}
          </AppText>
          {onSale ? (
            <AppText variant="price" color={Colors.muted} style={styles.strike}>
              {formatMoney(product.compareAtPriceRange.maxVariantPrice)}
            </AppText>
          ) : null}
        </View>
        {colors.length > 1 ? (
          <View style={styles.swatches}>
            {colors.slice(0, 6).map((c) => {
              const hex = colorHex(c.name) ?? Colors.stone;
              return (
                <View
                  key={c.id}
                  style={[
                    styles.dot,
                    { backgroundColor: hex },
                    isLightColor(hex) && { borderColor: Colors.line },
                  ]}
                />
              );
            })}
            {colors.length > 6 ? <AppText variant="caption">+{colors.length - 6}</AppText> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  imageWrap: {
    backgroundColor: Colors.stone,
    overflow: 'hidden',
  },
  badges: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    gap: Spacing.xs,
  },
  heart: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(244,241,236,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: 2,
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
  },
  priceRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  strike: {
    textDecorationLine: 'line-through',
  },
  swatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
});
