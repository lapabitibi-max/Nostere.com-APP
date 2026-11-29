import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Stockage local simple (identifiant du panier, favoris…). */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Stockage indisponible : l'app continue sans persistance.
    }
  },
  async remove(key: string) {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignoré
    }
  },
};

/** Stockage chiffré pour le jeton de connexion client (Keychain / Keystore). */
export const secureStorage = {
  async get(key: string) {
    try {
      if (Platform.OS === 'web') return await AsyncStorage.getItem(key);
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: string) {
    try {
      if (Platform.OS === 'web') return await AsyncStorage.setItem(key, value);
      await SecureStore.setItemAsync(key, value);
    } catch {
      // ignoré
    }
  },
  async remove(key: string) {
    try {
      if (Platform.OS === 'web') return await AsyncStorage.removeItem(key);
      await SecureStore.deleteItemAsync(key);
    } catch {
      // ignoré
    }
  },
};

export const StorageKeys = {
  cartId: 'nostere.cartId',
  wishlist: 'nostere.wishlist',
  customerToken: 'nostere.customerToken',
  recentSearches: 'nostere.recentSearches',
} as const;
