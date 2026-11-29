export type Money = {
  amount: string;
  currencyCode: string;
};

export type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type SelectedOption = {
  name: string;
  value: string;
};

export type ProductOption = {
  id: string;
  name: string;
  optionValues: { id: string; name: string }[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
  image: ShopifyImage | null;
  sku: string | null;
};

/** Version légère pour les grilles de produits. */
export type ProductCard = {
  id: string;
  handle: string;
  title: string;
  productType: string;
  vendor: string;
  availableForSale: boolean;
  tags: string[];
  featuredImage: ShopifyImage | null;
  images: { nodes: ShopifyImage[] };
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  compareAtPriceRange: { maxVariantPrice: Money };
  options: ProductOption[];
};

export type Product = ProductCard & {
  description: string;
  descriptionHtml: string;
  onlineStoreUrl: string | null;
  seo: { title: string | null; description: string | null };
  gallery: { nodes: ShopifyImage[] };
  variants: { nodes: ProductVariant[] };
  collections: { nodes: { handle: string; title: string }[] };
};

export type PageInfo = {
  hasNextPage: boolean;
  endCursor: string | null;
};

export type FilterValue = {
  id: string;
  label: string;
  count: number;
  input: string;
};

export type Filter = {
  id: string;
  label: string;
  type: 'LIST' | 'PRICE_RANGE' | 'BOOLEAN';
  values: FilterValue[];
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  image: ShopifyImage | null;
};

export type CollectionWithProducts = Collection & {
  products: {
    nodes: ProductCard[];
    pageInfo: PageInfo;
    filters: Filter[];
  };
};

export type MenuItem = {
  id: string;
  title: string;
  url: string | null;
  type: string;
  resourceId: string | null;
  items: MenuItem[];
};

export type Menu = {
  id: string;
  title: string;
  items: MenuItem[];
};

export type Page = {
  id: string;
  handle: string;
  title: string;
  body: string;
  bodySummary: string;
  seo: { title: string | null; description: string | null } | null;
};

export type ShopPolicy = {
  id: string;
  title: string;
  handle: string;
  body: string;
  url: string;
};

export type Shop = {
  name: string;
  description: string | null;
  primaryDomain: { url: string; host: string };
  privacyPolicy: ShopPolicy | null;
  refundPolicy: ShopPolicy | null;
  shippingPolicy: ShopPolicy | null;
  termsOfService: ShopPolicy | null;
  paymentSettings: { acceptedCardBrands: string[]; currencyCode: string };
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money; amountPerQuantity: Money; compareAtAmountPerQuantity: Money | null };
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    selectedOptions: SelectedOption[];
    image: ShopifyImage | null;
    price: Money;
    product: { id: string; handle: string; title: string; featuredImage: ShopifyImage | null };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  note: string | null;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money | null;
  };
  discountCodes: { code: string; applicable: boolean }[];
  discountAllocations: { discountedAmount: Money }[];
  lines: { nodes: CartLine[] };
};

export type Customer = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string;
  email: string | null;
  phone: string | null;
  acceptsMarketing: boolean;
  defaultAddress: MailingAddress | null;
  orders: { nodes: Order[] };
};

export type MailingAddress = {
  id: string;
  formatted: string[];
  firstName: string | null;
  lastName: string | null;
  city: string | null;
  country: string | null;
};

export type Order = {
  id: string;
  name: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string;
  statusUrl: string;
  totalPrice: Money;
  lineItems: {
    nodes: {
      title: string;
      quantity: number;
      variant: { image: ShopifyImage | null; title: string } | null;
    }[];
  };
};

export type ProductSortKey = 'BEST_SELLING' | 'CREATED_AT' | 'PRICE' | 'TITLE' | 'RELEVANCE';
export type CollectionSortKey = 'BEST_SELLING' | 'CREATED' | 'PRICE' | 'TITLE' | 'MANUAL' | 'COLLECTION_DEFAULT' | 'RELEVANCE';
