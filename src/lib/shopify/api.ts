import { assertNoUserErrors, shopifyFetch } from './client';
import type {
  Cart,
  Collection,
  CollectionSortKey,
  CollectionWithProducts,
  Customer,
  Filter,
  Menu,
  Page,
  PageInfo,
  Product,
  ProductCard,
  ProductSortKey,
  Shop,
  ShopPolicy,
} from './types';

/* ------------------------------------------------------------------ */
/* Fragments                                                          */
/* ------------------------------------------------------------------ */

const IMAGE = /* GraphQL */ `
  fragment ImageFields on Image {
    url
    altText
    width
    height
  }
`;

const MONEY = /* GraphQL */ `
  fragment MoneyFields on MoneyV2 {
    amount
    currencyCode
  }
`;

const PRODUCT_CARD = /* GraphQL */ `
  fragment ProductCardFields on Product {
    id
    handle
    title
    productType
    vendor
    availableForSale
    tags
    featuredImage { ...ImageFields }
    images(first: 2) { nodes { ...ImageFields } }
    priceRange {
      minVariantPrice { ...MoneyFields }
      maxVariantPrice { ...MoneyFields }
    }
    compareAtPriceRange { maxVariantPrice { ...MoneyFields } }
    options { id name optionValues { id name } }
  }
  ${IMAGE}
  ${MONEY}
`;

const PRODUCT_FULL = /* GraphQL */ `
  fragment ProductFields on Product {
    ...ProductCardFields
    description
    descriptionHtml
    onlineStoreUrl
    seo { title description }
    gallery: images(first: 100) { nodes { ...ImageFields } }
    variants(first: 250) {
      nodes {
        id
        title
        sku
        availableForSale
        selectedOptions { name value }
        price { ...MoneyFields }
        compareAtPrice { ...MoneyFields }
        image { ...ImageFields }
      }
    }
    collections(first: 10) { nodes { handle title } }
  }
  ${PRODUCT_CARD}
`;

const COLLECTION = /* GraphQL */ `
  fragment CollectionFields on Collection {
    id
    handle
    title
    description
    descriptionHtml
    image { ...ImageFields }
  }
`;

const CART = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    note
    cost {
      subtotalAmount { ...MoneyFields }
      totalAmount { ...MoneyFields }
      totalTaxAmount { ...MoneyFields }
    }
    discountCodes { code applicable }
    discountAllocations { discountedAmount { ...MoneyFields } }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost {
          totalAmount { ...MoneyFields }
          amountPerQuantity { ...MoneyFields }
          compareAtAmountPerQuantity { ...MoneyFields }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            selectedOptions { name value }
            image { ...ImageFields }
            price { ...MoneyFields }
            product { id handle title featuredImage { ...ImageFields } }
          }
        }
      }
    }
  }
  ${IMAGE}
  ${MONEY}
`;

/* ------------------------------------------------------------------ */
/* Boutique, menus, pages                                             */
/* ------------------------------------------------------------------ */

const POLICY_FIELDS = 'id title handle body url';

export async function getShop() {
  const data = await shopifyFetch<{ shop: Shop; mainMenu: Menu | null; footerMenu: Menu | null }>(`
    query Shop {
      shop {
        name
        description
        primaryDomain { url host }
        paymentSettings { acceptedCardBrands currencyCode }
        privacyPolicy { ${POLICY_FIELDS} }
        refundPolicy { ${POLICY_FIELDS} }
        shippingPolicy { ${POLICY_FIELDS} }
        termsOfService { ${POLICY_FIELDS} }
      }
      mainMenu: menu(handle: "main-menu") { ...MenuFields }
      footerMenu: menu(handle: "footer") { ...MenuFields }
    }
    fragment MenuItemFields on MenuItem { id title url type resourceId }
    fragment MenuFields on Menu {
      id
      title
      items {
        ...MenuItemFields
        items { ...MenuItemFields items { ...MenuItemFields } }
      }
    }
  `);
  return data;
}

export async function getPage(handle: string) {
  const data = await shopifyFetch<{ page: Page | null }>(
    `query Page($handle: String!) {
      page(handle: $handle) { id handle title body bodySummary seo { title description } }
    }`,
    { handle },
  );
  return data.page;
}

export type PolicyKey = 'privacyPolicy' | 'refundPolicy' | 'shippingPolicy' | 'termsOfService';

export async function getPolicy(key: PolicyKey) {
  const data = await shopifyFetch<{ shop: Record<PolicyKey, ShopPolicy | null> }>(
    `query Policy { shop { ${key} { ${POLICY_FIELDS} } } }`,
  );
  return data.shop[key];
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                          */
/* ------------------------------------------------------------------ */

export async function getCollections() {
  const data = await shopifyFetch<{
    collections: { nodes: (Collection & { products: { nodes: ProductCard[] } })[] };
  }>(
    `query Collections {
      collections(first: 50, sortKey: TITLE) {
        nodes {
          ...CollectionFields
          products(first: 1) { nodes { ...ProductCardFields } }
        }
      }
    }
    ${COLLECTION}
    ${PRODUCT_CARD}`,
  );
  return data.collections.nodes;
}

export type ProductListParams = {
  first?: number;
  after?: string | null;
  sortKey?: CollectionSortKey;
  reverse?: boolean;
  filters?: Record<string, unknown>[];
};

export async function getCollection(handle: string, params: ProductListParams = {}) {
  const data = await shopifyFetch<{ collection: CollectionWithProducts | null }>(
    `query Collection(
      $handle: String!
      $first: Int!
      $after: String
      $sortKey: ProductCollectionSortKeys
      $reverse: Boolean
      $filters: [ProductFilter!]
    ) {
      collection(handle: $handle) {
        ...CollectionFields
        products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse, filters: $filters) {
          nodes { ...ProductCardFields }
          pageInfo { hasNextPage endCursor }
          filters { id label type values { id label count input } }
        }
      }
    }
    ${COLLECTION}
    ${PRODUCT_CARD}`,
    {
      handle,
      first: params.first ?? 24,
      after: params.after ?? null,
      sortKey: params.sortKey ?? 'COLLECTION_DEFAULT',
      reverse: params.reverse ?? false,
      filters: params.filters ?? [],
    },
  );
  return data.collection;
}

/** Tous les produits (équivalent de /collections/all sur le site). */
export async function getAllProducts(
  params: { first?: number; after?: string | null; sortKey?: ProductSortKey; reverse?: boolean } = {},
) {
  const data = await shopifyFetch<{ products: { nodes: ProductCard[]; pageInfo: PageInfo } }>(
    `query Products($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
      products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
        nodes { ...ProductCardFields }
        pageInfo { hasNextPage endCursor }
      }
    }
    ${PRODUCT_CARD}`,
    {
      first: params.first ?? 24,
      after: params.after ?? null,
      sortKey: params.sortKey ?? 'BEST_SELLING',
      reverse: params.reverse ?? false,
    },
  );
  return data.products;
}

export async function getProduct(handle: string) {
  const data = await shopifyFetch<{ product: Product | null }>(
    `query Product($handle: String!) {
      product(handle: $handle) { ...ProductFields }
    }
    ${PRODUCT_FULL}`,
    { handle },
  );
  return data.product;
}

export async function getProductRecommendations(handle: string) {
  const data = await shopifyFetch<{ productRecommendations: ProductCard[] | null }>(
    `query Recommendations($handle: String!) {
      productRecommendations(productHandle: $handle) { ...ProductCardFields }
    }
    ${PRODUCT_CARD}`,
    { handle },
  );
  return data.productRecommendations ?? [];
}

/** Produits par identifiants (favoris). */
export async function getProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const data = await shopifyFetch<{ nodes: (ProductCard | null)[] }>(
    `query ProductsByIds($ids: [ID!]!) {
      nodes(ids: $ids) { ... on Product { ...ProductCardFields } }
    }
    ${PRODUCT_CARD}`,
    { ids },
  );
  return data.nodes.filter((p): p is ProductCard => Boolean(p && p.id));
}

/* ------------------------------------------------------------------ */
/* Recherche                                                          */
/* ------------------------------------------------------------------ */

export async function searchProducts(
  query: string,
  params: {
    first?: number;
    after?: string | null;
    sortKey?: 'RELEVANCE' | 'PRICE';
    reverse?: boolean;
    filters?: Record<string, unknown>[];
  } = {},
) {
  const data = await shopifyFetch<{
    search: { totalCount: number; nodes: ProductCard[]; pageInfo: PageInfo; productFilters: Filter[] };
  }>(
    `query Search(
      $query: String!
      $first: Int!
      $after: String
      $sortKey: SearchSortKeys
      $reverse: Boolean
      $filters: [ProductFilter!]
    ) {
      search(
        query: $query
        first: $first
        after: $after
        sortKey: $sortKey
        reverse: $reverse
        types: [PRODUCT]
        productFilters: $filters
        unavailableProducts: LAST
      ) {
        totalCount
        nodes { ... on Product { ...ProductCardFields } }
        pageInfo { hasNextPage endCursor }
        productFilters { id label type values { id label count input } }
      }
    }
    ${PRODUCT_CARD}`,
    {
      query,
      first: params.first ?? 24,
      after: params.after ?? null,
      sortKey: params.sortKey ?? 'RELEVANCE',
      reverse: params.reverse ?? false,
      filters: params.filters ?? [],
    },
  );
  return data.search;
}

export async function predictiveSearch(query: string) {
  const data = await shopifyFetch<{
    predictiveSearch: {
      products: ProductCard[];
      collections: Collection[];
      queries: { text: string; styledText: string }[];
      pages: { handle: string; title: string }[];
    } | null;
  }>(
    `query Predictive($query: String!) {
      predictiveSearch(query: $query, limit: 8, types: [PRODUCT, COLLECTION, QUERY, PAGE]) {
        products { ...ProductCardFields }
        collections { ...CollectionFields }
        queries { text styledText }
        pages { handle title }
      }
    }
    ${PRODUCT_CARD}
    ${COLLECTION}`,
    { query },
  );
  return data.predictiveSearch ?? { products: [], collections: [], queries: [], pages: [] };
}

/* ------------------------------------------------------------------ */
/* Panier                                                             */
/* ------------------------------------------------------------------ */

type CartPayload = { cart: Cart | null; userErrors: { field: string[] | null; message: string }[] };

export type CartLineInput = { merchandiseId: string; quantity: number };

export async function createCart(lines: CartLineInput[] = [], buyerIdentity?: { customerAccessToken?: string }) {
  const data = await shopifyFetch<{ cartCreate: CartPayload }>(
    `mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) { cart { ...CartFields } userErrors { field message } }
    }
    ${CART}`,
    { input: { lines, ...(buyerIdentity ? { buyerIdentity } : {}) } },
  );
  assertNoUserErrors(data.cartCreate.userErrors);
  return data.cartCreate.cart!;
}

export async function getCart(cartId: string) {
  const data = await shopifyFetch<{ cart: Cart | null }>(
    `query Cart($cartId: ID!) { cart(id: $cartId) { ...CartFields } }
    ${CART}`,
    { cartId },
  );
  return data.cart;
}

export async function addCartLines(cartId: string, lines: CartLineInput[]) {
  const data = await shopifyFetch<{ cartLinesAdd: CartPayload }>(
    `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { field message } }
    }
    ${CART}`,
    { cartId, lines },
  );
  assertNoUserErrors(data.cartLinesAdd.userErrors);
  return data.cartLinesAdd.cart!;
}

export async function updateCartLines(cartId: string, lines: { id: string; quantity: number }[]) {
  const data = await shopifyFetch<{ cartLinesUpdate: CartPayload }>(
    `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { field message } }
    }
    ${CART}`,
    { cartId, lines },
  );
  assertNoUserErrors(data.cartLinesUpdate.userErrors);
  return data.cartLinesUpdate.cart!;
}

export async function removeCartLines(cartId: string, lineIds: string[]) {
  const data = await shopifyFetch<{ cartLinesRemove: CartPayload }>(
    `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...CartFields } userErrors { field message } }
    }
    ${CART}`,
    { cartId, lineIds },
  );
  assertNoUserErrors(data.cartLinesRemove.userErrors);
  return data.cartLinesRemove.cart!;
}

export async function updateCartDiscountCodes(cartId: string, discountCodes: string[]) {
  const data = await shopifyFetch<{ cartDiscountCodesUpdate: CartPayload }>(
    `mutation CartDiscount($cartId: ID!, $discountCodes: [String!]!) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        cart { ...CartFields } userErrors { field message }
      }
    }
    ${CART}`,
    { cartId, discountCodes },
  );
  assertNoUserErrors(data.cartDiscountCodesUpdate.userErrors);
  return data.cartDiscountCodesUpdate.cart!;
}

export async function updateCartNote(cartId: string, note: string) {
  const data = await shopifyFetch<{ cartNoteUpdate: CartPayload }>(
    `mutation CartNote($cartId: ID!, $note: String!) {
      cartNoteUpdate(cartId: $cartId, note: $note) { cart { ...CartFields } userErrors { field message } }
    }
    ${CART}`,
    { cartId, note },
  );
  assertNoUserErrors(data.cartNoteUpdate.userErrors);
  return data.cartNoteUpdate.cart!;
}

export async function updateCartBuyerIdentity(cartId: string, customerAccessToken: string) {
  const data = await shopifyFetch<{ cartBuyerIdentityUpdate: CartPayload }>(
    `mutation CartBuyer($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {
      cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
        cart { ...CartFields } userErrors { field message }
      }
    }
    ${CART}`,
    { cartId, buyerIdentity: { customerAccessToken } },
  );
  assertNoUserErrors(data.cartBuyerIdentityUpdate.userErrors);
  return data.cartBuyerIdentityUpdate.cart!;
}

/* ------------------------------------------------------------------ */
/* Comptes clients (nécessite un jeton Storefront)                    */
/* ------------------------------------------------------------------ */

type CustomerUserError = { field: string[] | null; message: string; code: string | null };

export async function customerLogin(email: string, password: string) {
  const data = await shopifyFetch<{
    customerAccessTokenCreate: {
      customerAccessToken: { accessToken: string; expiresAt: string } | null;
      customerUserErrors: CustomerUserError[];
    };
  }>(
    `mutation Login($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken { accessToken expiresAt }
        customerUserErrors { field message code }
      }
    }`,
    { input: { email, password } },
  );
  assertNoUserErrors(data.customerAccessTokenCreate.customerUserErrors);
  return data.customerAccessTokenCreate.customerAccessToken!;
}

export async function customerRegister(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  acceptsMarketing: boolean;
}) {
  const data = await shopifyFetch<{
    customerCreate: { customer: { id: string } | null; customerUserErrors: CustomerUserError[] };
  }>(
    `mutation Register($input: CustomerCreateInput!) {
      customerCreate(input: $input) { customer { id } customerUserErrors { field message code } }
    }`,
    { input },
  );
  assertNoUserErrors(data.customerCreate.customerUserErrors);
  return data.customerCreate.customer;
}

export async function customerRecover(email: string) {
  const data = await shopifyFetch<{ customerRecover: { customerUserErrors: CustomerUserError[] } }>(
    `mutation Recover($email: String!) {
      customerRecover(email: $email) { customerUserErrors { field message code } }
    }`,
    { email },
  );
  assertNoUserErrors(data.customerRecover.customerUserErrors);
}

export async function customerLogout(customerAccessToken: string) {
  await shopifyFetch(
    `mutation Logout($customerAccessToken: String!) {
      customerAccessTokenDelete(customerAccessToken: $customerAccessToken) { deletedAccessToken }
    }`,
    { customerAccessToken },
  ).catch(() => undefined);
}

export async function getCustomer(customerAccessToken: string) {
  const data = await shopifyFetch<{ customer: Customer | null }>(
    `query Customer($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id
        firstName
        lastName
        displayName
        email
        phone
        acceptsMarketing
        defaultAddress { id formatted firstName lastName city country }
        orders(first: 30, sortKey: PROCESSED_AT, reverse: true) {
          nodes {
            id
            name
            orderNumber
            processedAt
            financialStatus
            fulfillmentStatus
            statusUrl
            totalPrice { ...MoneyFields }
            lineItems(first: 20) {
              nodes { title quantity variant { title image { ...ImageFields } } }
            }
          }
        }
      }
    }
    ${MONEY}
    ${IMAGE}`,
    { customerAccessToken },
  );
  return data.customer;
}
