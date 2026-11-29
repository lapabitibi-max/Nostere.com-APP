import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

/**
 * Logotype NOSTERE (capitales larges et inclinées, étoile à quatre branches
 * reprise du N étoilé). Pour utiliser le fichier officiel du logo, remplacer
 * ce composant par une <Image source={require('@/assets/images/logo.png')} />.
 */
export function Logo({
  size = 20,
  color = Colors.ink,
  style,
}: {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, style]} accessible accessibilityRole="header" accessibilityLabel="NOSTERE">
      <Text style={[styles.word, { fontSize: size, lineHeight: size * 1.15, color, letterSpacing: size * 0.08 }]}>
        NOSTERE
      </Text>
      <Text style={[styles.star, { fontSize: size * 0.55, color, marginTop: -size * 0.45 }]}>✦</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  word: {
    fontFamily: Fonts.displayItalic,
  },
  star: {
    marginLeft: 1,
  },
});
