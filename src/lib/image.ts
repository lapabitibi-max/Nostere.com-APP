import { PixelRatio } from 'react-native';

/**
 * Demande au CDN de Shopify une image redimensionnée : les photos produit
 * font 4096 px, inutile de les télécharger en entier sur un téléphone.
 */
export function sizedImage(url: string | null | undefined, displayWidth: number) {
  if (!url) return undefined;
  const width = Math.min(2048, Math.ceil((displayWidth * PixelRatio.get()) / 100) * 100);
  const clean = url.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, '');
  return `${clean}${clean.includes('?') ? '&' : '?'}width=${width}`;
}
