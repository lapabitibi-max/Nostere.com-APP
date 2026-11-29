import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

import { SHOP_DOMAIN, SITE_URL } from '@/constants/config';

const POLICY_KEYS: Record<string, string> = {
  'privacy-policy': 'privacyPolicy',
  'refund-policy': 'refundPolicy',
  'shipping-policy': 'shippingPolicy',
  'terms-of-service': 'termsOfService',
};

/**
 * Traduit une adresse du site (nostere.com/products/…, /collections/…,
 * /pages/…) en écran de l'app. Retourne null pour un lien externe.
 */
export function routeForUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let path = url.trim();
  const absolute = path.match(/^https?:\/\/([^/]+)(\/.*)?$/i);
  if (absolute) {
    const host = absolute[1].toLowerCase().replace(/^www\./, '');
    if (host !== SHOP_DOMAIN.replace(/^www\./, '') && !host.endsWith('.myshopify.com')) return null;
    path = absolute[2] ?? '/';
  }
  if (!path.startsWith('/')) return null;
  const [pathname] = path.split(/[?#]/);
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length === 0) return '/';
  // Préfixe de langue éventuel (/fr/…, /en/…)
  if (parts[0].length === 2 && parts.length > 1) parts.shift();

  const [section, handle] = parts;
  switch (section) {
    case 'collections':
      if (!handle || handle === 'all') return '/boutique';
      if (parts[2] === 'products' && parts[3]) return `/produit/${parts[3]}`;
      return `/collection/${handle}`;
    case 'products':
      return handle ? `/produit/${handle}` : '/boutique';
    case 'pages':
      if (handle === 'contact') return '/contact';
      return handle ? `/page/${handle}` : null;
    case 'policies':
      return handle && POLICY_KEYS[handle] ? `/politique/${POLICY_KEYS[handle]}` : null;
    case 'search':
      return '/recherche';
    case 'cart':
      return '/panier';
    case 'account':
      return '/compte';
    default:
      return null;
  }
}

export function absoluteUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('mailto:') || url.startsWith('tel:')) return url;
  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

/** Ouvre un lien : écran de l'app si possible, sinon navigateur intégré. */
export async function openLink(url: string | null | undefined) {
  if (!url) return;
  const route = routeForUrl(url);
  if (route) {
    router.push(route as never);
    return;
  }
  const target = absoluteUrl(url);
  if (target.startsWith('mailto:') || target.startsWith('tel:')) {
    await Linking.openURL(target);
    return;
  }
  await WebBrowser.openBrowserAsync(target, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  });
}
