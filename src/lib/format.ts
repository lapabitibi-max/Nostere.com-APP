import type { Money } from './shopify/types';

/**
 * Format des prix identique à celui de nostere.com (« ${{amount}} »),
 * soit « $64.99 ».
 */
export function formatMoney(money: Money | null | undefined, { withCurrency = false } = {}) {
  if (!money) return '';
  const value = Number(money.amount);
  const amount = Number.isFinite(value) ? value.toFixed(2) : money.amount;
  return withCurrency ? `$${amount} ${money.currencyCode}` : `$${amount}`;
}

export function isDiscounted(price: Money | null | undefined, compareAt: Money | null | undefined) {
  if (!price || !compareAt) return false;
  return Number(compareAt.amount) > Number(price.amount);
}

export function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('fr-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

/** « 1 article », « 3 articles » */
export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count > 1 ? plural : singular}`;
}

const FULFILLMENT_LABELS: Record<string, string> = {
  FULFILLED: 'Expédiée',
  IN_PROGRESS: 'En préparation',
  ON_HOLD: 'En attente',
  OPEN: 'Confirmée',
  PARTIALLY_FULFILLED: 'Partiellement expédiée',
  PENDING_FULFILLMENT: 'En préparation',
  RESTOCKED: 'Remise en stock',
  SCHEDULED: 'Planifiée',
  UNFULFILLED: 'Confirmée',
};

const FINANCIAL_LABELS: Record<string, string> = {
  AUTHORIZED: 'Autorisée',
  PAID: 'Payée',
  PARTIALLY_PAID: 'Partiellement payée',
  PARTIALLY_REFUNDED: 'Partiellement remboursée',
  PENDING: 'Paiement en attente',
  REFUNDED: 'Remboursée',
  VOIDED: 'Annulée',
};

export function fulfillmentLabel(status: string) {
  return FULFILLMENT_LABELS[status] ?? status;
}

export function financialLabel(status: string | null) {
  return status ? (FINANCIAL_LABELS[status] ?? status) : '';
}
