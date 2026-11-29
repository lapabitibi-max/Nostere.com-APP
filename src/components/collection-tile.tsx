import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { sizedImage } from '@/lib/image';

export function CollectionTile({
  handle,
  title,
  imageUrl,
  width,
  height,
  subtitle,
}: {
  handle: string;
  title: string;
  imageUrl?: string | null;
  width: number;
  height: number;
  subtitle?: string;
}) {
  return (
    <Pressable
      onPress={() => router.push(`/collection/${handle}`)}
      accessibilityRole="link"
      accessibilityLabel={title}
      style={({ pressed }) => [{ width, height }, styles.tile, pressed && { opacity: 0.9 }]}>
      {imageUrl ? (
        <Image source={{ uri: sizedImage(imageUrl, width) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : null}
      <LinearGradient
        colors={['rgba(21,20,19,0)', 'rgba(21,20,19,0.65)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0.35 }}
        end={{ x: 0, y: 1 }}
      />
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={3}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: Colors.stone,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  text: {
    padding: Spacing.sm + 2,
    gap: 2,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: Colors.paper,
  },
  subtitle: {
    fontFamily: Fonts.label,
    fontSize: 10.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.cream,
  },
});
