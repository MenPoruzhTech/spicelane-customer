import type { StorageService } from './types';

const memoryStore = new Map<string, string>();

/**
 * In-memory storage abstraction.
 * Replace with AsyncStorage when persistent local storage is required.
 */
export const storageService: StorageService = {
  async getItem(key: string): Promise<string | null> {
    return memoryStore.get(key) ?? null;
  },

  async setItem(key: string, value: string): Promise<void> {
    memoryStore.set(key, value);
  },

  async removeItem(key: string): Promise<void> {
    memoryStore.delete(key);
  },

  async clear(): Promise<void> {
    memoryStore.clear();
  },
};
