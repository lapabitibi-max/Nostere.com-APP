import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/header';
import { ProductRail } from '@/components/product-grid';
import { QuantityStepper } from '@/components/quantity-stepper';
import { AppText, Button, Divider, EmptyState, LoadingView, SectionHeader } from '@/components/ui';
import { HOME } from '@/constants/config';
import { Colors, Fonts, InputReset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useCollectionPreview } from '@/hooks/queries';
import { formatMoney, isDiscounted, pluralize } from '@/lib/format';
import { sizedImage } from '@/lib/image';
import type { CartLine } from '@/lib/shopify/types';
import { useCart } from '@/providers/cart-provider';

export default function CartScreen() {
  const { cart, ready, busy, refresh, checkout, applyDiscount, removeDiscount, updateNote } = useCart();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);
  const [code, setCode] = useState('');
  const [note, setNote] = useState(cart?.note ?? '');
  const [savedNote, setSavedNote] = useState(cart?.note ?? '');
  const [checkingOut, setCheckingOut] = useState(false);
  const suggestions = useCollectionPreview(HOME.featured, 8);

  // La note enregistrée dans Shopify a changé : on met le champ à jour.
  if ((cart?.note ?? '') !== savedNote) {
    setSavedNote(cart?.note ?? '');
    setNote(cart?.note ?? '');
  }

  // Prix et stock à jour à chaque visite du panier.
  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);
  useFocusEffect(
    useCallback(() => {
      refreshRef.current();
    }, []),
  );

  const lines = cart?.lines.nodes ?? [];
  const wide = width >= 900;

  if (!ready) {
    return (
      <View style={styles.screen}>
        <AppHeader title="Panier" hideCart />
        <LoadingView />
      </View>
    );
  }

  if (!cart || lines.length === 0) {
    return (
      <View style={styles.screen}>
        <AppHeader title="Panier" hideCart />
        <ScrollView contentContainerStyle={{ paddingBottom: Spacing.xxxl }}>
          <EmptyState
            icon="bag-outline"
            title="Ton panier est vide"
            message="Découvre les pièces NOSTERE et ajoute tes favorites ici."
            action="Continuer les achats"
            onAction={() => router.navigate('/boutique')}
          />
          {suggestions.data?.products.nodes.length ? (
            <View style={styles.suggestions}>
              <SectionHeader eyebrow="Inspiration" title="À découvrir" />
              <ProductRail products={suggestions.data.products.nodes} />
            </View>
          ) : null}
        </ScrollView>
      </View>
    );
  }

  const discountTotal = cart.discountAllocations.reduce((sum, d) => sum + Number(d.discountedAmount.amount), 0);

  const summary = (
    <View style={[styles.summary, wide && styles.summaryWide]}>
      <View style={styles.summaryRow}>
        <AppText variant="bodyMedium">Sous-total</AppText>
        <AppText variant="bodyMedium">{formatMoney(cart.cost.subtotalAmount)}</AppText>
      </View>
      {discountTotal > 0 ? (
        <View style={styles.summaryRow}>
          <AppText variant="body">Réductions</AppText>
          <AppText variant="body" color={Colors.success}>
            −{formatMoney({ amount: String(discountTotal), currencyCode: cart.cost.subtotalAmount.currencyCode })}
          </AppText>
        </View>
      ) : null}
      {cart.cost.totalTaxAmount && Number(cart.cost.totalTaxAmount.amount) > 0 ? (
        <View style={styles.summaryRow}>
          <AppText variant="body">Taxes</AppText>
          <AppText variant="body">{formatMoney(cart.cost.totalTaxAmount)}</AppText>
        </View>
      ) : null}
      <Divider />
      <View style={styles.summaryRow}>
        <AppText variant="h2">Total estimé</AppText>
        <AppText variant="h2" style={{ textTransform: 'none' }}>
          {formatMoney(cart.cost.totalAmount, { withCurrency: true })}
        </AppText>
      </View>
      <AppText variant="small">Taxes, réductions et frais d’expédition calculés à l’étape du paiement.</AppText>

      {/* Code promo */}
      <View style={{ gap: Spacing.sm }}>
        <AppText variant="label">Code promo</AppText>
        <View style={styles.codeRow}>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Entrer le code"
            placeholderTextColor={Colors.muted}
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.codeInput}
            onSubmitEditing={async () => {
              if (await applyDiscount(code)) setCode('');
            }}
            accessibilityLabel="Code promo"
          />
          <Button
            title="Appliquer"
            variant="outline"
            compact
            style={{ minHeight: 48 }}
            disabled={!code.trim() || busy}
            onPress={async () => {
              if (await applyDiscount(code)) setCode('');
            }}
          />
        </View>
        {cart.discountCodes.length ? (
          <View style={styles.codes}>
            {cart.discountCodes.map((d) => (
              <Pressable
                key={d.code}
                onPress={() => removeDiscount(d.code)}
                accessibilityLabel={`Retirer le code ${d.code}`}
                style={[styles.codeChip, !d.applicable && { opacity: 0.5 }]}>
                <Ionicons name="pricetag-outline" size={14} color={Colors.ink} />
                <Text style={styles.codeChipText}>{d.code}</Text>
                <Ionicons name="close" size={14} color={Colors.ink} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {/* Note de commande */}
      <View style={{ gap: Spacing.sm }}>
        <AppText variant="label">Instructions spéciales</AppText>
        <TextInput
          value={note}
          onChangeText={setNote}
          onBlur={() => updateNote(note)}
          placeholder="Une précision pour ta commande ?"
          placeholderTextColor={Colors.muted}
          multiline
          style={styles.note}
          accessibilityLabel="Note pour la commande"
        />
      </View>

      <Button
        title="Passer à la caisse"
        icon="lock-closed-outline"
        loading={checkingOut}
        disabled={busy}
        onPress={async () => {
          setCheckingOut(true);
          if (note !== (cart.note ?? '')) await updateNote(note);
          await checkout();
          setCheckingOut(false);
        }}
      />
      <View style={styles.secure}>
        <Ionicons name="shield-checkmark-outline" size={16} color={Colors.muted} />
        <AppText variant="caption">Paiement sécurisé par Shopify · Shop Pay et cartes de crédit</AppText>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <AppHeader title="Panier" hideCart />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={Colors.ink}
            onRefresh={async () => {
              setRefreshing(true);
              await refresh();
              setRefreshing(false);
            }}
          />
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxxl }}>
        <View style={[styles.layout, wide && styles.layoutWide]}>
          <View style={[styles.lines, wide && { flex: 1 }]}>
            <View style={styles.linesHeader}>
              <AppText variant="h1">Ton panier</AppText>
              <AppText variant="small">{pluralize(cart.totalQuantity, 'article')}</AppText>
            </View>
            {lines.map((line) => (
              <CartLineRow key={line.id} line={line} />
            ))}
            <Pressable onPress={() => router.navigate('/boutique')} style={styles.continue}>
              <Ionicons name="arrow-back" size={16} color={Colors.ink} />
              <Text style={styles.continueText}>Continuer les achats</Text>
            </Pressable>
          </View>
          {summary}
        </View>
      </ScrollView>
    </View>
  );
}

function CartLineRow({ line }: { line: CartLine }) {
  const { updateQuantity, removeLine, busy } = useCart();
  const { merchandise } = line;
  const image = merchandise.image ?? merchandise.product.featuredImage;
  const options = merchandise.selectedOptions.filter((o) => o.value !== 'Default Title');
  const colorOption = options.find((o) => /couleur|color/i.test(o.name));
  const onSale = isDiscounted(line.cost.amountPerQuantity, line.cost.compareAtAmountPerQuantity);

  const openProduct = () =>
    router.push({
      pathname: '/produit/[handle]',
      params: { handle: merchandise.product.handle, ...(colorOption ? { couleur: colorOption.value } : {}) },
    });

  return (
    <View style={styles.line}>
      <Pressable onPress={openProduct} accessibilityRole="link">
        <Image source={{ uri: sizedImage(image?.url, 96) }} style={styles.lineImage} contentFit="cover" />
      </Pressable>
      <View style={styles.lineInfo}>
        <Pressable onPress={openProduct}>
          <AppText variant="bodyMedium" numberOfLines={2}>
            {merchandise.product.title}
          </AppText>
        </Pressable>
        {options.map((o) => (
          <AppText key={o.name} variant="small">
            {o.name} : {o.value}
          </AppText>
        ))}
        <View style={styles.linePrice}>
          <AppText variant="price" color={onSale ? Colors.accent : Colors.ink}>
            {formatMoney(line.cost.amountPerQuantity)}
          </AppText>
          {onSale ? (
            <AppText variant="price" color={Colors.muted} style={{ textDecorationLine: 'line-through' }}>
              {formatMoney(line.cost.compareAtAmountPerQuantity)}
            </AppText>
          ) : null}
        </View>
        {!merchandise.availableForSale ? (
          <AppText variant="small" color={Colors.error}>
            Cet article n’est plus disponible.
          </AppText>
        ) : null}
        <View style={styles.lineActions}>
          <QuantityStepper
            small
            value={line.quantity}
            min={0}
            disabled={busy}
            onChange={(q) => updateQuantity(line.id, q)}
          />
          <Pressable onPress={() => removeLine(line.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Retirer l’article">
            <Ionicons name="trash-outline" size={20} color={Colors.muted} />
          </Pressable>
        </View>
      </View>
      <AppText variant="price">{formatMoney(line.cost.totalAmount)}</AppText>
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
  },
  lines: {
    padding: Spacing.lg,
  },
  linesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  line: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.line,
  },
  lineImage: {
    width: 88,
    height: 88,
    backgroundColor: Colors.stone,
  },
  lineInfo: {
    flex: 1,
    gap: 3,
  },
  linePrice: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  lineActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.sm,
  },
  continue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.line,
  },
  continueText: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  summary: {
    backgroundColor: Colors.sand,
    padding: Spacing.lg,
    paddingVertical: Spacing.xl,
    gap: Spacing.lg,
  },
  summaryWide: {
    width: 380,
    marginTop: Spacing.lg,
    marginRight: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  codeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  codeInput: {
    ...InputReset,
    flex: 1,
    minWidth: 0,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.ink,
  },
  codes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  codeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  codeChipText: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1,
    color: Colors.ink,
  },
  note: {
    ...InputReset,
    minHeight: 80,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.ink,
    textAlignVertical: 'top',
  },
  secure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  suggestions: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
});
