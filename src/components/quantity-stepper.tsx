import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled,
  small,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  small?: boolean;
}) {
  const height = small ? 36 : 48;
  return (
    <View style={[styles.wrapper, { height }]} accessibilityLabel={`Quantité ${value}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Diminuer la quantité"
        disabled={disabled || value <= min}
        onPress={() => onChange(value - 1)}
        style={[styles.button, { width: height }, (disabled || value <= min) && styles.disabled]}>
        <Ionicons name="remove" size={16} color={Colors.ink} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Augmenter la quantité"
        disabled={disabled || value >= max}
        onPress={() => onChange(value + 1)}
        style={[styles.button, { width: height }, (disabled || value >= max) && styles.disabled]}>
        <Ionicons name="add" size={16} color={Colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
  },
  button: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  value: {
    minWidth: 28,
    textAlign: 'center',
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.ink,
    fontVariant: ['tabular-nums'],
  },
});
