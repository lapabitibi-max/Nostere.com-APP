import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storage, StorageKeys } from '@/lib/storage';

import { useToast } from './toast-provider';

type WishlistContextValue = {
  ids: string[];
  has: (productId: string) => boolean;
  toggle: (productId: string) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist doit être utilisé dans <WishlistProvider>');
  return ctx;
}

/** Favoris enregistrés sur l'appareil. */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const toast = useToast();

  useEffect(() => {
    storage.get<string[]>(StorageKeys.wishlist).then((saved) => {
      if (Array.isArray(saved)) setIds(saved);
    });
  }, []);

  const toggle = useCallback(
    (productId: string) => {
      const exists = ids.includes(productId);
      const next = exists ? ids.filter((id) => id !== productId) : [productId, ...ids];
      setIds(next);
      storage.set(StorageKeys.wishlist, next);
      toast.show(exists ? 'Retiré des favoris' : 'Ajouté aux favoris');
    },
    [ids, toast],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({ ids, has: (id) => ids.includes(id), toggle }),
    [ids, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
