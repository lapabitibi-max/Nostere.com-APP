import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import * as api from '@/lib/shopify/api';
import type { Cart } from '@/lib/shopify/types';
import { storage, StorageKeys } from '@/lib/storage';

import { useToast } from './toast-provider';

type CartContextValue = {
  cart: Cart | null;
  /** Chargement initial du panier sauvegardé */
  ready: boolean;
  /** Une opération est en cours */
  busy: boolean;
  count: number;
  addItem: (variantId: string, quantity?: number, options?: { silent?: boolean }) => Promise<boolean>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<boolean>;
  removeDiscount: (code: string) => Promise<void>;
  updateNote: (note: string) => Promise<void>;
  checkout: () => Promise<void>;
  refresh: () => Promise<void>;
  attachCustomer: (customerAccessToken: string | null) => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}

function haptic() {
  if (Platform.OS !== 'web') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const customerToken = useRef<string | null>(null);
  const cartRef = useRef<Cart | null>(null);
  const toast = useToast();

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  const persist = useCallback(async (next: Cart | null) => {
    setCart(next);
    if (next) await storage.set(StorageKeys.cartId, next.id);
    else await storage.remove(StorageKeys.cartId);
  }, []);

  // Restaure le panier sauvegardé au démarrage.
  useEffect(() => {
    (async () => {
      const id = await storage.get<string>(StorageKeys.cartId);
      if (id) {
        try {
          const saved = await api.getCart(id);
          // Un panier payé n'existe plus côté Shopify : on repart à zéro.
          await persist(saved);
        } catch {
          // Hors ligne : on garde l'identifiant pour plus tard.
        }
      }
      setReady(true);
    })();
  }, [persist]);

  const run = useCallback(
    async <T,>(task: () => Promise<T>, errorMessage: string): Promise<T | undefined> => {
      setBusy(true);
      try {
        return await task();
      } catch (error) {
        const message = error instanceof Error && error.message ? error.message : errorMessage;
        toast.show(message, { tone: 'error' });
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );

  const ensureCart = useCallback(async () => {
    if (cart) return cart;
    const created = await api.createCart(
      [],
      customerToken.current ? { customerAccessToken: customerToken.current } : undefined,
    );
    await persist(created);
    return created;
  }, [cart, persist]);

  const addItem = useCallback<CartContextValue['addItem']>(
    async (variantId, quantity = 1, options) => {
      const result = await run(async () => {
        let next: Cart;
        if (cart) {
          try {
            next = await api.addCartLines(cart.id, [{ merchandiseId: variantId, quantity }]);
          } catch (error) {
            // Panier expiré ou déjà payé : on en crée un nouveau.
            const fresh = await api.getCart(cart.id).catch(() => null);
            if (fresh) throw error;
            next = await api.createCart([{ merchandiseId: variantId, quantity }]);
          }
        } else {
          next = await api.createCart(
            [{ merchandiseId: variantId, quantity }],
            customerToken.current ? { customerAccessToken: customerToken.current } : undefined,
          );
        }
        await persist(next);
        return next;
      }, 'Impossible d’ajouter cet article au panier.');
      if (result) {
        haptic();
        if (!options?.silent) {
          toast.show('Ajouté au panier', {
            action: { label: 'Voir le panier', onPress: () => router.push('/panier') },
          });
        }
        return true;
      }
      return false;
    },
    [cart, persist, run, toast],
  );

  const updateQuantity = useCallback<CartContextValue['updateQuantity']>(
    async (lineId, quantity) => {
      if (!cart) return;
      await run(async () => {
        const next =
          quantity <= 0
            ? await api.removeCartLines(cart.id, [lineId])
            : await api.updateCartLines(cart.id, [{ id: lineId, quantity }]);
        await persist(next);
      }, 'Impossible de modifier la quantité.');
    },
    [cart, persist, run],
  );

  const removeLine = useCallback<CartContextValue['removeLine']>(
    async (lineId) => {
      if (!cart) return;
      await run(async () => {
        await persist(await api.removeCartLines(cart.id, [lineId]));
      }, 'Impossible de retirer cet article.');
    },
    [cart, persist, run],
  );

  const applyDiscount = useCallback<CartContextValue['applyDiscount']>(
    async (code) => {
      const trimmed = code.trim();
      if (!trimmed) return false;
      const next = await run(async () => {
        const current = await ensureCart();
        const codes = Array.from(new Set([...current.discountCodes.map((d) => d.code), trimmed]));
        const updated = await api.updateCartDiscountCodes(current.id, codes);
        await persist(updated);
        return updated;
      }, 'Impossible d’appliquer ce code.');
      if (!next) return false;
      const applied = next.discountCodes.find((d) => d.code.toLowerCase() === trimmed.toLowerCase());
      if (applied && !applied.applicable) {
        // Code refusé par Shopify : on le retire du panier.
        try {
          const cleaned = await api.updateCartDiscountCodes(
            next.id,
            next.discountCodes.filter((d) => d !== applied).map((d) => d.code),
          );
          await persist(cleaned);
        } catch {
          // ignoré
        }
        toast.show('Ce code promo n’est pas valide pour ce panier.', { tone: 'error' });
        return false;
      }
      toast.show('Code promo appliqué');
      return true;
    },
    [ensureCart, persist, run, toast],
  );

  const removeDiscount = useCallback<CartContextValue['removeDiscount']>(
    async (code) => {
      if (!cart) return;
      await run(async () => {
        const codes = cart.discountCodes.map((d) => d.code).filter((c) => c !== code);
        await persist(await api.updateCartDiscountCodes(cart.id, codes));
      }, 'Impossible de retirer ce code.');
    },
    [cart, persist, run],
  );

  const updateNote = useCallback<CartContextValue['updateNote']>(
    async (note) => {
      if (!cart || note === (cart.note ?? '')) return;
      await run(async () => {
        await persist(await api.updateCartNote(cart.id, note));
      }, 'Impossible d’enregistrer la note.');
    },
    [cart, persist, run],
  );

  const refresh = useCallback(async () => {
    if (!cart) return;
    try {
      const fresh = await api.getCart(cart.id);
      await persist(fresh && fresh.totalQuantity >= 0 ? fresh : null);
    } catch {
      // Hors ligne : on garde l'état actuel.
    }
  }, [cart, persist]);

  /** Paiement sécurisé Shopify (même caisse que nostere.com). */
  const checkout = useCallback(async () => {
    if (!cart || cart.totalQuantity === 0) return;
    let checkoutUrl = cart.checkoutUrl;
    if (customerToken.current) {
      // Le client connecté retrouve ses coordonnées à la caisse.
      try {
        const updated = await api.updateCartBuyerIdentity(cart.id, customerToken.current);
        await persist(updated);
        checkoutUrl = updated.checkoutUrl;
      } catch {
        // On continue en invité.
      }
    }
    if (Platform.OS === 'web') {
      window.location.assign(checkoutUrl);
      return;
    }
    await WebBrowser.openBrowserAsync(checkoutUrl, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      dismissButtonStyle: 'close',
      controlsColor: '#151413',
    });
    // Au retour : si la commande est passée, Shopify a vidé le panier.
    try {
      const fresh = await api.getCart(cart.id);
      if (!fresh || fresh.totalQuantity === 0) {
        await persist(null);
        if (!fresh) toast.show('Merci pour ta commande !');
      } else {
        await persist(fresh);
      }
    } catch {
      // ignoré
    }
  }, [cart, persist, toast]);

  const attachCustomer = useCallback(
    async (token: string | null) => {
      if (customerToken.current === token) return;
      customerToken.current = token;
      const current = cartRef.current;
      if (token && current) {
        try {
          await persist(await api.updateCartBuyerIdentity(current.id, token));
        } catch {
          // Le panier reste anonyme.
        }
      }
    },
    [persist],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      busy,
      count: cart?.totalQuantity ?? 0,
      addItem,
      updateQuantity,
      removeLine,
      applyDiscount,
      removeDiscount,
      updateNote,
      checkout,
      refresh,
      attachCustomer,
    }),
    [cart, ready, busy, addItem, updateQuantity, removeLine, applyDiscount, removeDiscount, updateNote, checkout, refresh, attachCustomer],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
