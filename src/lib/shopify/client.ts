import { COUNTRY, LANGUAGE, STOREFRONT_ENDPOINT, STOREFRONT_TOKEN } from '@/constants/config';

export class ShopifyError extends Error {
  constructor(
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ShopifyError';
  }
}

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string; extensions?: { code?: string } }[];
};

/**
 * Ajoute la directive @inContext pour obtenir les textes en français
 * et les prix en dollars canadiens, comme sur nostere.com.
 */
function withContext(query: string) {
  const trimmed = query.trim();
  const match = trimmed.match(/^(query|mutation)(\s+\w+)?(\s*\([^)]*\))?/);
  const directive = ` @inContext(country: ${COUNTRY}, language: ${LANGUAGE})`;
  if (match) {
    return trimmed.slice(0, match[0].length) + directive + trimmed.slice(match[0].length);
  }
  return `query${directive} ${trimmed}`;
}

/** Appelle l'API Storefront de Shopify. */
export async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { signal }: { signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (STOREFRONT_TOKEN) {
    headers['X-Shopify-Storefront-Access-Token'] = STOREFRONT_TOKEN;
  }

  let response: Response;
  try {
    response = await fetch(STOREFRONT_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: withContext(query), variables }),
      signal,
    });
  } catch (error) {
    throw new ShopifyError('Connexion impossible. Vérifie ta connexion Internet.', error);
  }

  if (!response.ok) {
    throw new ShopifyError(`La boutique ne répond pas (code ${response.status}).`);
  }

  const json = (await response.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    throw new ShopifyError(json.errors.map((e) => e.message).join('\n'), json.errors);
  }
  if (!json.data) {
    throw new ShopifyError('Réponse vide de la boutique.');
  }
  return json.data;
}

/** Erreurs métier renvoyées par les mutations (userErrors). */
export function assertNoUserErrors(errors: { message: string }[] | undefined | null) {
  if (errors && errors.length > 0) {
    throw new ShopifyError(errors.map((e) => e.message).join('\n'), errors);
  }
}
