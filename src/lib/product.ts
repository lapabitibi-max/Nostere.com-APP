import type { Product, ProductCard, ProductOption, ProductVariant, SelectedOption, ShopifyImage } from './shopify/types';

const COLOR_OPTION_NAMES = ['couleur', 'color', 'colour', 'coloris', 'teinte'];
const SIZE_OPTION_NAMES = ['taille', 'size', 'pointure'];

export function isColorOption(name: string) {
  return COLOR_OPTION_NAMES.includes(name.trim().toLowerCase());
}

export function isSizeOption(name: string) {
  return SIZE_OPTION_NAMES.includes(name.trim().toLowerCase());
}

/** Nuances des teintes utilisées par NOSTERE (noms tels qu'écrits dans Shopify). */
const COLOR_HEX: Record<string, string> = {
  noir: '#1B1A19',
  blanc: '#F3F1EC',
  gris: '#8F8C88',
  'gris pâle': '#C9C7C3',
  'gris foncé': '#4A4947',
  'café': '#5B4334',
  'café clair': '#A08A74',
  'café grisé': '#7C7168',
  'brun clair': '#A38B72',
  rouge: '#A8322B',
  'rouge foncé': '#5E1F1C',
  'rouge sourd': '#8C4A43',
  'rouge jujube': '#7E2630',
  'kaki cendré': '#8A8570',
  'vert militaire': '#4B5139',
  'vert grisé': '#7C8676',
  'violet foncé': '#3F2E45',
  prune: '#5B3343',
  'abricot pâle': '#E3B994',
  'bleu marine': '#1F2A40',
  'bleu lac': '#3C6E8F',
  'bleu royal': '#2A4BA0',
  'bleu pâle': '#9DB4C8',
  'bleu denim': '#4F6A8A',
};

const KEYWORD_HEX: [string, string][] = [
  ['noir', '#1B1A19'],
  ['blanc', '#F3F1EC'],
  ['crème', '#ECE5D8'],
  ['beige', '#D8C8B0'],
  ['gris', '#8F8C88'],
  ['rouge', '#A8322B'],
  ['bordeaux', '#5E1F1C'],
  ['rose', '#D7A1A6'],
  ['orange', '#D2793A'],
  ['jaune', '#D9B43C'],
  ['vert', '#56604A'],
  ['kaki', '#8A8570'],
  ['bleu', '#3C5A85'],
  ['marine', '#1F2A40'],
  ['violet', '#4F3A5C'],
  ['brun', '#6B4E3A'],
  ['café', '#5B4334'],
  ['black', '#1B1A19'],
  ['white', '#F3F1EC'],
  ['grey', '#8F8C88'],
  ['gray', '#8F8C88'],
  ['red', '#A8322B'],
  ['green', '#56604A'],
  ['blue', '#3C5A85'],
  ['brown', '#6B4E3A'],
];

/** Couleur d'affichage d'une pastille ; null si inconnue. */
export function colorHex(name: string): string | null {
  const key = name.trim().toLowerCase();
  if (COLOR_HEX[key]) return COLOR_HEX[key];
  for (const [word, hex] of KEYWORD_HEX) {
    if (key.includes(word)) return hex;
  }
  return null;
}

export function isLightColor(hex: string) {
  const v = hex.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 180;
}

const SIZE_ORDER = ['XXS', 'XS', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', '2XL', 'XXL', '3XL', 'XXXL', '4XL', '5XL'];

/**
 * L'API renvoie les valeurs d'options dans un ordre arbitraire : on reprend
 * l'ordre des variantes (celui défini dans l'admin Shopify), et l'ordre
 * naturel des tailles.
 */
export function orderedOptions(product: Pick<Product, 'options' | 'variants'>): ProductOption[] {
  return product.options.map((option) => {
    const rank = new Map<string, number>();
    product.variants.nodes.forEach((v, i) => {
      const value = v.selectedOptions.find((o) => o.name === option.name)?.value;
      if (value != null && !rank.has(value)) rank.set(value, i);
    });
    const sizeRank = (name: string) => SIZE_ORDER.indexOf(name.toUpperCase());
    const values = [...option.optionValues].sort((a, b) => {
      if (isSizeOption(option.name)) {
        const sa = sizeRank(a.name);
        const sb = sizeRank(b.name);
        if (sa !== -1 && sb !== -1) return sa - sb;
      }
      return (rank.get(a.name) ?? 9999) - (rank.get(b.name) ?? 9999);
    });
    return { ...option, optionValues: values };
  });
}

export function getColorOption(product: Pick<ProductCard, 'options'>): ProductOption | undefined {
  return product.options.find((o) => isColorOption(o.name));
}

/** Un produit sans vraie option a une option « Title » avec « Default Title ». */
export function hasOnlyDefaultVariant(product: Pick<Product, 'options'>) {
  return (
    product.options.length === 1 &&
    product.options[0].optionValues.length === 1 &&
    product.options[0].optionValues[0].name === 'Default Title'
  );
}

export function findVariant(variants: ProductVariant[], selected: Record<string, string>) {
  return variants.find((v) => v.selectedOptions.every((o) => selected[o.name] === o.value));
}

/** Sélection initiale : première variante disponible. */
export function initialSelection(product: Product, preferredColor?: string): Record<string, string> {
  const variants = product.variants.nodes;
  const colorOpt = getColorOption(product);
  const candidates = preferredColor && colorOpt
    ? variants.filter((v) => v.selectedOptions.some((o) => o.name === colorOpt.name && o.value === preferredColor))
    : variants;
  const variant = candidates.find((v) => v.availableForSale) ?? candidates[0] ?? variants[0];
  if (!variant) return {};
  return Object.fromEntries(variant.selectedOptions.map((o: SelectedOption) => [o.name, o.value]));
}

/**
 * Une valeur d'option est-elle disponible, compte tenu des autres options
 * déjà choisies ? (ex. la taille XL existe-t-elle en Noir ?)
 */
export function isOptionValueAvailable(
  variants: ProductVariant[],
  selected: Record<string, string>,
  optionName: string,
  value: string,
) {
  const next = { ...selected, [optionName]: value };
  const variant = findVariant(variants, next);
  if (variant) return variant.availableForSale;
  // Combinaison inexistante : on regarde seulement cette option.
  return variants.some(
    (v) => v.availableForSale && v.selectedOptions.some((o) => o.name === optionName && o.value === value),
  );
}

function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Images d'une couleur donnée. Les photos NOSTERE sont nommées
 * « Produit — Couleur — Vue » ; à défaut, on se base sur le nom de fichier
 * puis sur l'image associée aux variantes de cette couleur.
 */
export function imagesForColor(product: Product, colorName: string | undefined): ShopifyImage[] {
  const images = product.gallery.nodes;
  if (!colorName || images.length === 0) return images;

  const byAlt = images.filter((img) => img.altText?.toLowerCase().includes(`— ${colorName.toLowerCase()} —`));
  if (byAlt.length) return byAlt;

  const slug = slugify(colorName);
  const bySlug = images.filter((img) => {
    const file = img.url.split('/').pop()?.split('?')[0] ?? '';
    return new RegExp(`(^|-)${slug}(-|\\.|_)`).test(file);
  });
  if (bySlug.length) return bySlug;

  const colorOpt = getColorOption(product);
  if (!colorOpt) return images;
  const variantImage = product.variants.nodes.find((v) =>
    v.selectedOptions.some((o) => o.name === colorOpt.name && o.value === colorName),
  )?.image;
  if (!variantImage) return images;
  const anchors = new Set(
    product.variants.nodes.map((v) => v.image?.url.split('?')[0]).filter(Boolean) as string[],
  );
  const start = images.findIndex((img) => img.url.split('?')[0] === variantImage.url.split('?')[0]);
  if (start < 0) return [variantImage, ...images.filter((i) => i.url !== variantImage.url)];
  const group = [images[start]];
  for (let i = start + 1; i < images.length; i++) {
    if (anchors.has(images[i].url.split('?')[0])) break;
    group.push(images[i]);
  }
  return group;
}
