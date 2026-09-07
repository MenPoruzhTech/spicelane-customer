import type { Result } from '@/types';
import {
  MOCK_SAVED_ADDRESSES,
  type SavedAddress,
} from '../constants/mockAddresses';

let addresses: SavedAddress[] = [...MOCK_SAVED_ADDRESSES];

export function getSavedAddresses(): Result<SavedAddress[]> {
  return { success: true, data: [...addresses] };
}

export function deleteSavedAddress(id: string): Result<SavedAddress[]> {
  addresses = addresses.filter(address => address.id !== id);
  return { success: true, data: [...addresses] };
}

export function addCurrentLocationAddress(): Result<SavedAddress[]> {
  const alreadyExists = addresses.some(address => address.id === 'current');
  if (alreadyExists) {
    return { success: true, data: [...addresses] };
  }

  addresses = [
    ...addresses,
    {
      id: 'current',
      label: 'Other',
      addressLine: 'Current location near Culinary Ave, Food District',
    },
  ];

  return { success: true, data: [...addresses] };
}
