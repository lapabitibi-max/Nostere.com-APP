import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Fonts, InputReset, Spacing } from '@/constants/theme';
import type { Filter } from '@/lib/shopify/types';

import { Sheet } from './sheet';
import { AppText, Button } from './ui';

export type ActiveFilters = Record<string, unknown>[];

type SortOption = { id: string; label: string };

/** Barre « Filtrer / Trier » au-dessus d'une grille de produits. */
export function SortFilterBar({
  count,
  sortOptions,
  sort,
  onSortChange,
  filters,
  active,
  onFiltersChange,
}: {
  count?: number;
  sortOptions: readonly SortOption[];
  sort: string;
  onSortChange: (id: string) => void;
  filters?: Filter[];
  active: ActiveFilters;
  onFiltersChange: (filters: ActiveFilters) => void;
}) {
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const hasFilters = (filters?.length ?? 0) > 0;

  return (
    <View style={styles.bar}>
      {hasFilters ? (
        <Pressable style={styles.control} onPress={() => setFilterOpen(true)} accessibilityRole="button">
          <Ionicons name="options-outline" size={18} color={Colors.ink} />
          <Text style={styles.controlText}>Filtrer{active.length ? ` (${active.length})` : ''}</Text>
        </Pressable>
      ) : null}
      <Text style={styles.count}>{count != null ? `${count} produit${count > 1 ? 's' : ''}` : ''}</Text>
      <Pressable style={styles.control} onPress={() => setSortOpen(true)} accessibilityRole="button">
        <Text style={styles.controlText}>Trier</Text>
        <Ionicons name="chevron-down" size={16} color={Colors.ink} />
      </Pressable>

      <Sheet visible={sortOpen} title="Trier par" onClose={() => setSortOpen(false)}>
        {sortOptions.map((opt) => (
          <Pressable
            key={opt.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: opt.id === sort }}
            style={styles.radioRow}
            onPress={() => {
              onSortChange(opt.id);
              setSortOpen(false);
            }}>
            <Ionicons
              name={opt.id === sort ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={Colors.ink}
            />
            <AppText variant="body">{opt.label}</AppText>
          </Pressable>
        ))}
      </Sheet>

      {hasFilters ? (
        <FilterSheet
          visible={filterOpen}
          filters={filters!}
          active={active}
          onClose={() => setFilterOpen(false)}
          onApply={(next) => {
            onFiltersChange(next);
            setFilterOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

function sameFilter(a: Record<string, unknown>, b: Record<string, unknown>) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function FilterSheet({
  visible,
  filters,
  active,
  onClose,
  onApply,
}: {
  visible: boolean;
  filters: Filter[];
  active: ActiveFilters;
  onClose: () => void;
  onApply: (filters: ActiveFilters) => void;
}) {
  const [draft, setDraft] = useState<ActiveFilters>(active);
  const priceFilter = filters.find((f) => f.type === 'PRICE_RANGE');
  const currentPrice = draft.find((f) => 'price' in f)?.price as { min?: number; max?: number } | undefined;
  const [minPrice, setMinPrice] = useState(currentPrice?.min != null ? String(currentPrice.min) : '');
  const [maxPrice, setMaxPrice] = useState(currentPrice?.max != null ? String(currentPrice.max) : '');

  // À chaque ouverture, le brouillon repart des filtres actifs.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraft(active);
      const price = active.find((f) => 'price' in f)?.price as { min?: number; max?: number } | undefined;
      setMinPrice(price?.min != null ? String(price.min) : '');
      setMaxPrice(price?.max != null ? String(price.max) : '');
    }
  }

  let priceMax: number | undefined;
  if (priceFilter?.values[0]) {
    try {
      priceMax = JSON.parse(priceFilter.values[0].input)?.price?.max;
    } catch {
      priceMax = undefined;
    }
  }

  const toggle = (input: string) => {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(input);
    } catch {
      return;
    }
    setDraft((current) =>
      current.some((f) => sameFilter(f, parsed)) ? current.filter((f) => !sameFilter(f, parsed)) : [...current, parsed],
    );
  };

  const apply = () => {
    const withoutPrice = draft.filter((f) => !('price' in f));
    const min = parseFloat(minPrice.replace(',', '.'));
    const max = parseFloat(maxPrice.replace(',', '.'));
    const price: { min?: number; max?: number } = {};
    if (Number.isFinite(min)) price.min = min;
    if (Number.isFinite(max)) price.max = max;
    onApply(Object.keys(price).length ? [...withoutPrice, { price }] : withoutPrice);
  };

  return (
    <Sheet
      visible={visible}
      title="Filtrer"
      onClose={onClose}
      footer={
        <>
          <Button
            title="Effacer"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => {
              setDraft([]);
              setMinPrice('');
              setMaxPrice('');
            }}
          />
          <Button title="Appliquer" style={{ flex: 1 }} onPress={apply} />
        </>
      }>
      {filters.map((filter) => {
        if (filter.type === 'PRICE_RANGE') {
          return (
            <View key={filter.id} style={styles.group}>
              <AppText variant="label">{filter.label}</AppText>
              {priceMax != null ? <AppText variant="small">Le prix le plus élevé est de ${priceMax.toFixed(2)}</AppText> : null}
              <View style={styles.priceRow}>
                <View style={styles.priceField}>
                  <Text style={styles.currency}>$</Text>
                  <TextInput
                    value={minPrice}
                    onChangeText={setMinPrice}
                    placeholder="De"
                    placeholderTextColor={Colors.muted}
                    keyboardType="decimal-pad"
                    style={styles.priceInput}
                    accessibilityLabel="Prix minimum"
                  />
                </View>
                <View style={styles.priceField}>
                  <Text style={styles.currency}>$</Text>
                  <TextInput
                    value={maxPrice}
                    onChangeText={setMaxPrice}
                    placeholder="À"
                    placeholderTextColor={Colors.muted}
                    keyboardType="decimal-pad"
                    style={styles.priceInput}
                    accessibilityLabel="Prix maximum"
                  />
                </View>
              </View>
            </View>
          );
        }
        return (
          <View key={filter.id} style={styles.group}>
            <AppText variant="label">{filter.label}</AppText>
            {filter.values.map((value) => {
              let parsed: Record<string, unknown> | null = null;
              try {
                parsed = JSON.parse(value.input);
              } catch {
                parsed = null;
              }
              const checked = parsed ? draft.some((f) => sameFilter(f, parsed!)) : false;
              const disabled = value.count === 0 && !checked;
              return (
                <Pressable
                  key={value.id}
                  disabled={disabled}
                  onPress={() => toggle(value.input)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked, disabled }}
                  style={[styles.radioRow, disabled && { opacity: 0.4 }]}>
                  <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={20} color={Colors.ink} />
                  <AppText variant="body" style={{ flex: 1 }}>
                    {value.label}
                  </AppText>
                  <AppText variant="small">({value.count})</AppText>
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
  },
  controlText: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  count: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  group: {
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  priceRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  priceField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  currency: {
    fontFamily: Fonts.body,
    color: Colors.muted,
    marginRight: 4,
  },
  priceInput: {
    ...InputReset,
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.ink,
    height: '100%',
  },
});
