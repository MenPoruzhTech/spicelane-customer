import { useCallback, useMemo, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getLocationPermissionStatus } from '@/services/permissions/permissionService';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import { useDeliveryAddressSelection } from '../context/DeliveryAddressContext';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import type { DeliveryLocation } from '@/features/home/types/home';

/**
 * Home delivery chip:
 * - Location already granted → refresh local GPS preview (no server save).
 * - Does not override an explicit saved-address selection.
 * - Otherwise → selected / default saved address.
 */
export function useHomeDeliveryLocation() {
  const {
    selectedAddressId,
    preferLocalCurrent,
    localCurrentLocation,
    setLocalCurrentLocation,
    useLocalCurrentForDelivery,
  } = useDeliveryAddressSelection();
  const { addresses, refresh: refreshAddresses } = useSavedAddresses();
  const selectedAddressIdRef = useRef(selectedAddressId);
  selectedAddressIdRef.current = selectedAddressId;
  const preferLocalRef = useRef(preferLocalCurrent);
  preferLocalRef.current = preferLocalCurrent;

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

    if (!enabled) {
      return;
    }

    const result = await captureCurrentLocationAddress({
      requestPermission: false,
    });

    if (!result.success) {
      return;
    }

    // Keep GPS cached for display / later checkout — never POST from Home.
    setLocalCurrentLocation(result.data);

    // Only auto-use current location when user has not picked a saved address.
    if (!selectedAddressIdRef.current || preferLocalRef.current) {
      useLocalCurrentForDelivery(result.data);
    }
  }, [setLocalCurrentLocation, useLocalCurrentForDelivery]);

  useFocusEffect(
    useCallback(() => {
      void refreshAddresses({ silent: true });
      void syncCurrentLocation();
    }, [refreshAddresses, syncCurrentLocation]),
  );

  const location = useMemo((): DeliveryLocation => {
    if (preferLocalCurrent && localCurrentLocation) {
      return {
        label: 'Current location',
        address: localCurrentLocation.formattedAddress,
      };
    }

    if (!selectedAddress) {
      if (localCurrentLocation) {
        return {
          label: 'Current location',
          address: localCurrentLocation.formattedAddress,
        };
      }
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
  }, [preferLocalCurrent, localCurrentLocation, selectedAddress]);

  return { location };
}
