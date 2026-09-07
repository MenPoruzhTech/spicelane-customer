import * as Keychain from 'react-native-keychain';
import type { SecureStorageService } from './types';

const SERVICE_PREFIX = 'com.spicelane.customer';

function serviceFor(key: string): string {
  return `${SERVICE_PREFIX}.${key}`;
}

/**
 * Keychain / Keystore-backed secure storage for session credentials.
 */
export const secureStorage: SecureStorageService = {
  async getSecureItem(key: string): Promise<string | null> {
    try {
      const result = await Keychain.getGenericPassword({
        service: serviceFor(key),
      });
      if (!result) {
        return null;
      }
      return result.password;
    } catch {
      return null;
    }
  },

  async setSecureItem(key: string, value: string): Promise<void> {
    await Keychain.setGenericPassword('spicelane', value, {
      service: serviceFor(key),
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async removeSecureItem(key: string): Promise<void> {
    try {
      await Keychain.resetGenericPassword({ service: serviceFor(key) });
    } catch {
      // Already removed or unavailable
    }
  },
};
