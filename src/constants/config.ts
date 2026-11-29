/**
 * Configuration de la boutique Shopify reliée à l'app.
 *
 * Les produits, collections, pages et le panier sont lus en direct depuis
 * Shopify (API Storefront). Quand un produit est ajouté ou modifié dans
 * l'admin Shopify, il apparaît automatiquement dans l'app.
 *
 * Variables d'environnement facultatives (fichier `.env`, voir `.env.example`) :
 *  - EXPO_PUBLIC_SHOPIFY_DOMAIN : domaine de la boutique (par défaut nostere.com)
 *  - EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN : jeton public Storefront. Sans jeton,
 *    le catalogue, la recherche et le panier fonctionnent déjà ; le jeton active
 *    la connexion client native (compte, commandes) dans l'app.
 */
export const SHOP_DOMAIN = process.env.EXPO_PUBLIC_SHOPIFY_DOMAIN || 'nostere.com';

export const STOREFRONT_API_VERSION = process.env.EXPO_PUBLIC_SHOPIFY_API_VERSION || '2025-10';

export const STOREFRONT_TOKEN = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN || '';

export const STOREFRONT_ENDPOINT = `https://${SHOP_DOMAIN}/api/${STOREFRONT_API_VERSION}/graphql.json`;

export const SITE_URL = `https://${SHOP_DOMAIN}`;

/** Langue et pays utilisés pour les prix et les textes renvoyés par Shopify. */
export const LANGUAGE = 'FR' as const;
export const COUNTRY = 'CA' as const;
export const LOCALE = 'fr-CA';

/** Courriel de contact affiché dans l'app (facultatif). */
export const CONTACT_EMAIL = process.env.EXPO_PUBLIC_CONTACT_EMAIL || '';

/** Vrai quand un jeton Storefront est fourni : active la connexion client native. */
export const CUSTOMER_ACCOUNTS_ENABLED = STOREFRONT_TOKEN.length > 0;

/**
 * Contenu éditorial de l'accueil. Les collections référencées par leur
 * `handle` sont chargées depuis Shopify : renommer une collection dans
 * Shopify met l'app à jour, changer un handle ici change la mise en page.
 */
export const HOME = {
  announcement: 'Livraison au Canada et à l’international',
  hero: {
    eyebrow: 'Maison de mode masculine',
    title: 'Le vêtement vintage au présent.',
    subtitle: 'Des pièces intemporelles, une identité affirmée et un style sans compromis.',
    cta: 'Explorer la collection',
    collection: 'tout',
    /** Collection dont le premier produit fournit l'image d'en-tête. */
    imageFrom: 'frontpage',
  },
  /** Les lignes de l'accueil : grandes collections éditoriales. */
  editorialCollections: ['signature', 'heritage', 'atelier'],
  /** Catégories (raccourcis) */
  categories: ['t-shirts', 'sweats', 'pantalons'],
  /** Collection affichée en grille « Nouveautés » */
  featured: 'tout',
} as const;

/** Pages Shopify proposées dans le menu et le compte. */
export const INFO_PAGES = [
  { handle: 'a-propos', title: 'À propos' },
  { handle: 'lookbook', title: 'Lookbook' },
  { handle: 'defiles', title: 'Défilés' },
  { handle: 'faq', title: 'FAQ' },
  { handle: 'guide-des-tailles', title: 'Guide des tailles' },
  { handle: 'livraison-et-retours', title: 'Livraison et retours' },
  { handle: 'contact', title: 'Contact' },
] as const;
