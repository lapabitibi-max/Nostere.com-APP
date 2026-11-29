import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { sizedImage } from '@/lib/image';
import type { ShopifyImage } from '@/lib/shopify/types';

import { IconButton } from './ui';

/** Galerie produit : photos en plein cadre, miniatures, visionneuse plein écran. */
export function ImageGallery({ images, width }: { images: ShopifyImage[]; width: number }) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const scroller = useRef<ScrollViewInstance>(null);
  const thumbs = useRef<ScrollViewInstance>(null);

  // Nouvelle couleur = nouvelles photos : on revient à la première.
  const firstUrl = images[0]?.url;
  const [shownUrl, setShownUrl] = useState(firstUrl);
  if (shownUrl !== firstUrl) {
    setShownUrl(firstUrl);
    setIndex(0);
  }
  useEffect(() => {
    scroller.current?.scrollTo({ x: 0, animated: false });
  }, [firstUrl]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== index && next >= 0 && next < images.length) {
      setIndex(next);
      thumbs.current?.scrollTo({ x: Math.max(0, next * 68 - width / 2 + 34), animated: true });
    }
  };

  const goTo = (i: number) => {
    setIndex(i);
    scroller.current?.scrollTo({ x: i * width, animated: true });
  };

  if (images.length === 0) {
    return <View style={{ width, height: width, backgroundColor: Colors.stone }} />;
  }

  return (
    <View>
      <View>
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          style={{ width }}>
          {images.map((img, i) => (
            <Pressable key={`${img.url}-${i}`} onPress={() => setViewer(true)} accessibilityLabel="Agrandir la photo">
              <Image
                source={{ uri: sizedImage(img.url, width) }}
                style={{ width, height: width, backgroundColor: Colors.stone }}
                contentFit="cover"
                transition={150}
                accessibilityLabel={img.altText ?? undefined}
              />
            </Pressable>
          ))}
        </ScrollView>
        {images.length > 1 ? (
          <View style={styles.counter}>
            <Text style={styles.counterText}>
              {index + 1} / {images.length}
            </Text>
          </View>
        ) : null}
      </View>

      {images.length > 1 ? (
        <ScrollView
          ref={thumbs}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbs}>
          {images.map((img, i) => (
            <Pressable
              key={`thumb-${img.url}-${i}`}
              onPress={() => goTo(i)}
              accessibilityRole="button"
              accessibilityLabel={`Photo ${i + 1}`}
              style={[styles.thumb, i === index && styles.thumbActive]}>
              <Image source={{ uri: sizedImage(img.url, 60) }} style={styles.thumbImage} contentFit="cover" />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <FullscreenViewer images={images} visible={viewer} initialIndex={index} onClose={(i) => {
        setViewer(false);
        goTo(i);
      }} />
    </View>
  );
}

function FullscreenViewer({
  images,
  visible,
  initialIndex,
  onClose,
}: {
  images: ShopifyImage[];
  visible: boolean;
  initialIndex: number;
  onClose: (index: number) => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);
  const [wasVisible, setWasVisible] = useState(visible);
  const scroller = useRef<ScrollViewInstance>(null);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setIndex(initialIndex);
  }

  useEffect(() => {
    if (visible) {
      requestAnimationFrame(() => scroller.current?.scrollTo({ x: initialIndex * width, animated: false }));
    }
  }, [visible, initialIndex, width]);

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={() => onClose(index)} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.viewer}>
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          scrollEventThrottle={64}>
          {images.map((img, i) => (
            <ScrollView
              key={`full-${img.url}-${i}`}
              style={{ width, height }}
              contentContainerStyle={styles.zoomContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
              centerContent>
              <Image
                source={{ uri: sizedImage(img.url, Math.max(width, height)) }}
                style={{ width, height: Math.min(height, width * ((img.height ?? 1) / (img.width ?? 1))) }}
                contentFit="contain"
              />
            </ScrollView>
          ))}
        </ScrollView>
        <View style={[styles.viewerTop, { top: insets.top + Spacing.sm }]}>
          <Text style={styles.counterText}>
            {index + 1} / {images.length}
          </Text>
          <IconButton name="close" label="Fermer" onPress={() => onClose(index)} size={28} color={Colors.ink} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  counter: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    backgroundColor: 'rgba(244,241,236,0.9)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  counterText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.ink,
    fontVariant: ['tabular-nums'],
  },
  thumbs: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  thumb: {
    width: 60,
    height: 60,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: Colors.stone,
  },
  thumbActive: {
    borderColor: Colors.ink,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  viewer: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  zoomContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerTop: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
