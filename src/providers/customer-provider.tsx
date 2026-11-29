import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { CUSTOMER_ACCOUNTS_ENABLED } from '@/constants/config';
import * as api from '@/lib/shopify/api';
import type { Customer } from '@/lib/shopify/types';
import { secureStorage, StorageKeys } from '@/lib/storage';

import { useCart } from './cart-provider';

type CustomerContextValue = {
  /** Connexion native disponible (jeton Storefront configuré) */
  enabled: boolean;
  token: string | null;
  customer: Customer | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    acceptsMarketing: boolean;
  }) => Promise<void>;
  recover: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refetch: () => void;
};

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error('useCustomer doit être utilisé dans <CustomerProvider>');
  return ctx;
}

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [restored, setRestored] = useState(!CUSTOMER_ACCOUNTS_ENABLED);
  const { attachCustomer } = useCart();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!CUSTOMER_ACCOUNTS_ENABLED) return;
    secureStorage.get(StorageKeys.customerToken).then((saved) => {
      if (saved) setToken(saved);
      setRestored(true);
    });
  }, []);

  useEffect(() => {
    attachCustomer(token);
  }, [token, attachCustomer]);

  const customerQuery = useQuery({
    queryKey: ['customer', token],
    queryFn: async () => {
      const customer = await api.getCustomer(token!);
      if (!customer) {
        // Jeton expiré
        await secureStorage.remove(StorageKeys.customerToken);
        setToken(null);
      }
      return customer;
    },
    enabled: Boolean(token),
  });

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.customerLogin(email.trim(), password);
    await secureStorage.set(StorageKeys.customerToken, result.accessToken);
    setToken(result.accessToken);
  }, []);

  const register = useCallback<CustomerContextValue['register']>(
    async (input) => {
      await api.customerRegister({ ...input, email: input.email.trim() });
      await login(input.email, input.password);
    },
    [login],
  );

  const recover = useCallback(async (email: string) => {
    await api.customerRecover(email.trim());
  }, []);

  const logout = useCallback(async () => {
    if (token) await api.customerLogout(token);
    await secureStorage.remove(StorageKeys.customerToken);
    setToken(null);
    queryClient.removeQueries({ queryKey: ['customer'] });
  }, [token, queryClient]);

  const value = useMemo<CustomerContextValue>(
    () => ({
      enabled: CUSTOMER_ACCOUNTS_ENABLED,
      token,
      customer: customerQuery.data ?? null,
      loading: !restored || (Boolean(token) && customerQuery.isLoading),
      login,
      register,
      recover,
      logout,
      refetch: () => customerQuery.refetch(),
    }),
    [token, customerQuery, restored, login, register, recover, logout],
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}
