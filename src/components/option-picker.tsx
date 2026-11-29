import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { colorHex, isColorOption, isLightColor } from '@/lib/product';
import type { ProductOption } from '@/lib/shopify/types';

import { AppText } from './ui';

/** Sélecteur d'option : pastilles pour la couleur, boutons pour la taille. */
export function OptionPicker({
  option,
  value,
  onChange,
  isAvailable,
  onSizeGuide,
}: {
  option: ProductOption;
  value: string | undefined;
  onChange: (value: string) => void;
  isAvailable: (value: string) => boolean;
  onSizeGuide?: () => void;
}) {
  const color = isColorOption(option.name);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <AppText variant="label">
          {option.name}
          {value ? <Text style={styles.value}>  {value}</Text> : null}
        </AppText>
        {onSizeGuide ? (
          <Pressable onPress={onSizeGuide} hitSlop={8} accessibilityRole="button">
            <Text style={styles.guide}>Guide des tailles</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.values} accessibilityRole="radiogroup" accessibilityLabel={option.name}>
        {option.optionValues.map((v) => {
          const selected = v.name === value;
          const available = isAvailable(v.name);
          if (color) {
            const hex = colorHex(v.name);
            return (
              <Pressable
                key={v.id}
                onPress={() => onChange(v.name)}
                accessibilityRole="radio"
                accessibilityLabel={`${v.name}${available ? '' : ', épuisé'}`}
                accessibilityState={{ selected }}
                style={[styles.swatchRing, selected && styles.swatchRingSelected]}>
                {hex ? (
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: hex },
                      isLightColor(hex) && { borderWidth: 1, borderColor: Colors.line },
                    ]}>
                    {!available ? <View style={styles.slash} /> : null}
                  </View>
                ) : (
                  <View style={[styles.swatch, styles.swatchText]}>
                    <Text style={styles.swatchLabel} numberOfLines={1}>
                      {v.name.slice(0, 2)}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          }
          return (
            <Pressable
              key={v.id}
              onPress={() => onChange(v.name)}
              accessibilityRole="radio"
              accessibilityLabel={`${v.name}${available ? '' : ', épuisé'}`}
              accessibilityState={{ selected }}
              style={[styles.pill, selected && styles.pillSelected, !available && styles.pillUnavailable]}>
              <Text
                style={[
                  styles.pillText,
                  selected && { color: Colors.paper },
                  !available && styles.pillTextUnavailable,
                ]}>
                {v.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  value: {
    fontFamily: Fonts.body,
    textTransform: 'none',
    letterSpacing: 0,
    color: Colors.muted,
    fontSize: 14,
  },
  guide: {
    fontFamily: Fonts.body,
    fontSize: 13,
    textDecorationLine: 'underline',
    color: Colors.ink,
  },
  values: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  swatchRing: {
    padding: 3,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  swatchRingSelected: {
    borderColor: Colors.ink,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchText: {
    backgroundColor: Colors.sand,
  },
  swatchLabel: {
    fontFamily: Fonts.label,
    fontSize: 10,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  slash: {
    position: 'absolute',
    width: 44,
    height: 1.5,
    backgroundColor: Colors.paper,
    transform: [{ rotate: '-45deg' }],
  },
  pill: {
    minWidth: 54,
    height: 44,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: Colors.ink,
    borderColor: Colors.ink,
  },
  pillUnavailable: {
    backgroundColor: Colors.sand,
  },
  pillText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.ink,
  },
  pillTextUnavailable: {
    color: Colors.muted,
    textDecorationLine: 'line-through',
  },
});
