/**
 * Identité visuelle NOSTERE.
 *
 * Palette tirée des pièces de la marque : noir délavé, imprimé crème,
 * gris chaud des photos produit. Pour ajuster l'app au thème exact de
 * nostere.com, il suffit de modifier les valeurs ci-dessous.
 */
import { Platform } from 'react-native';

export const Colors = {
  /** Texte principal, boutons pleins : noir délavé */
  ink: '#151413',
  /** Fond des sections sombres */
  charcoal: '#22211F',
  /** Fond principal de l'app */
  paper: '#F4F1EC',
  /** Crème de l'imprimé NOSTERE */
  cream: '#ECE5D8',
  /** Fond des vignettes produit (gris chaud des photos) */
  stone: '#C9C3BA',
  /** Variante claire du gris chaud */
  sand: '#E4DFD7',
  /** Texte secondaire */
  muted: '#6D6861',
  /** Séparateurs, bordures */
  line: '#DAD4CA',
  white: '#FFFFFF',
  /** Prix barré / promotion : rouge sourd */
  accent: '#7C2B22',
  success: '#3E5A39',
  error: '#9B2C2C',
  overlay: 'rgba(21,20,19,0.45)',
} as const;

/** Familles de polices chargées dans `src/app/_layout.tsx`. */
export const Fonts = {
  /** Titres et logotype : capitales larges */
  display: 'Archivo_800ExtraBold',
  displayItalic: 'Archivo_800ExtraBold_Italic',
  heading: 'Archivo_700Bold',
  label: 'Archivo_600SemiBold',
  /** Texte courant */
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  /** Touche éditoriale « élégance vintage » */
  serifItalic: 'CormorantGaramond_500Medium_Italic',
  serif: 'CormorantGaramond_500Medium',
} as const;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  none: 0,
  sm: 2,
  md: 4,
  pill: 999,
} as const;

/** Largeur maximale du contenu (web / tablette). */
export const MaxContentWidth = 1200;

/** Retire le contour de focus du navigateur sur les champs (version web). */
export const InputReset = Platform.select({
  web: { outlineWidth: 0, outlineStyle: 'none' } as object,
  default: {},
});

export const Shadow = Platform.select({
  web: { boxShadow: '0 8px 24px rgba(21,20,19,0.12)' },
  default: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
});
