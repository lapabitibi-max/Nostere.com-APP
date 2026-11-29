import { useWindowDimensions } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';

/**
 * Grille responsive : 2 colonnes sur téléphone, 3 sur petite tablette,
 * 4 sur grand écran (comme le site).
 */
export function useGrid(gap = Spacing.sm, padding = Spacing.lg) {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MaxContentWidth);
  const columns = contentWidth >= 1000 ? 4 : contentWidth >= 700 ? 3 : 2;
  const itemWidth = Math.floor((contentWidth - padding * 2 - gap * (columns - 1)) / columns);
  return { columns, itemWidth, gap, padding, contentWidth, windowWidth: width };
}
