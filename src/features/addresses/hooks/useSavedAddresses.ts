import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import {
  addCurrentLocationAddress,
  deleteSavedAddress,
  getSavedAddresses,
} from '../services/addressesService';
import type { SavedAddress } from '../constants/mockAddresses';

export function useSavedAddresses() {
  const initial = getSavedAddresses();
  const [addresses, setAddresses] = useState<SavedAddress[]>(
    initial.success ? initial.data : [],
  );

  const removeAddress = useCallback((id: string) => {
    Alert.alert('Delete Address', 'Remove this saved address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const result = deleteSavedAddress(id);
          if (result.success) {
            setAddresses(result.data);
          }
        },
      },
    ]);
  }, []);

  const useCurrentLocation = useCallback(() => {
    const result = addCurrentLocationAddress();
    if (result.success) {
      setAddresses(result.data);
      Alert.alert('Location Added', 'Current location saved to your addresses.');
    }
  }, []);

  const addNewAddress = useCallback(() => {
    Alert.alert(
      'Add New Address',
      'Address form will open here once location APIs are connected.',
    );
  }, []);

  const editAddress = useCallback((address: SavedAddress) => {
    Alert.alert('Edit Address', `Editing ${address.label} will open soon.`);
  }, []);

  return {
    addresses,
    removeAddress,
    useCurrentLocation,
    addNewAddress,
    editAddress,
  };
}
