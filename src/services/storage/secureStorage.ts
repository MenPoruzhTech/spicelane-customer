import type { SecureStorageService } from './types';

const secureMemoryStore = new Map<string, string>();

/**
 * Secure storage abstraction.
 * Replace with react-native-keychain when authentication is implemented.
 */
export const secureStorage: SecureStorageService = {
  async getSecureItem(key: string): Promise<string | null> {
    return secureMemoryStore.get(key) ?? null;
  },

  async setSecureItem(key: string, value: string): Promise<void> {
    secureMemoryStore.set(key, value);
  },

  async removeSecureItem(key: string): Promise<void> {
    secureMemoryStore.delete(key);
  },
};
