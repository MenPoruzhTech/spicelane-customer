import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getLocationPermissionStatus } from '@/services/permissions/permissionService';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import { useDeliveryAddressSelection } from '../context/DeliveryAddressContext';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import type { DeliveryLocation } from '@/features/home/types/home';

/**
 * Home delivery chip:
 * - Location already granted → show current location and sync/save nearby address.
 * - Otherwise → selected / default saved address (no permission prompt on Home).
 */
export function useHomeDeliveryLocation() {
  const { selectedAddressId, setSelectedAddressId } =
    useDeliveryAddressSelection();
  const { addresses, refresh: refreshAddresses } = useSavedAddresses();
  const [currentPreview, setCurrentPreview] =
    useState<DeliveryLocation | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(false);

  const selectedAddress = useMemo(() => {
    if (addresses.length === 0) {
      return null;
    }
    return (
      addresses.find(address => address.id === selectedAddressId) ??
      addresses.find(address => address.isDefault) ??
      addresses[0]
    );
  }, [addresses, selectedAddressId]);

  const syncCurrentLocation = useCallback(async () => {
    const permission = await getLocationPermissionStatus();
    const enabled = permission === 'granted' || permission === 'limited';
    setLocationEnabled(enabled);

    if (!enabled) {
      setCurrentPreview(null);
      return;
    }

    const result = await captureCurrentLocationAddress({
      requestPermission: false,
      persist: true,
      isDefault: addresses.length === 0,
    });

    if (!result.success) {
      setCurrentPreview(null);
      return;
    }

    setCurrentPreview({
      label: 'Current location',
      address: result.data.formattedAddress,
    });

    if (result.data.savedAddress) {
      setSelectedAddressId(result.data.savedAddress.id);
      if (!result.data.reusedExisting) {
        void refreshAddresses({ silent: true });
      }
    }
  }, [addresses.length, refreshAddresses, setSelectedAddressId]);

  useFocusEffect(
    useCallback(() => {
      void refreshAddresses({ silent: true });
      void syncCurrentLocation();
    }, [refreshAddresses, syncCurrentLocation]),
  );

  const location = useMemo((): DeliveryLocation => {
    if (locationEnabled && currentPreview) {
      return currentPreview;
    }

    if (!selectedAddress) {
      return {
        label: 'Add address',
        address: 'Tap to choose delivery location',
      };
    }

    return {
      label:
        selectedAddress.label === 'Current'
          ? 'Current location'
          : selectedAddress.label,
      address: selectedAddress.addressLine,
    };
  }, [locationEnabled, currentPreview, selectedAddress]);

  return { location };
}
