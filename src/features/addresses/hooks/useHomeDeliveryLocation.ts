import { useCallback, useMemo, useRef } from 'react';
import { getLocationPermissionStatus } from '@/services/permissions/permissionService';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import { useDeliveryAddressSelection } from '../context/DeliveryAddressContext';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { useStaleRefreshWhenActive } from '@/hooks/useStaleRefreshWhenActive';
import type { DeliveryLocation } from '@/features/home/types/home';

const LOCATION_TTL_MS = 60_000;

/**
 * Home delivery chip:
 * - Location already granted → refresh local GPS preview (no server save).
 * - Does not override an explicit saved-address selection.
 * - Otherwise → selected / default saved address.
 */
export function useHomeDeliveryLocation() {
  const { activeTab } = useMainTabsNavigation();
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
  const lastGpsAtRef = useRef(0);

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
    const now = Date.now();
    if (
      lastGpsAtRef.current > 0 &&
      now - lastGpsAtRef.current < LOCATION_TTL_MS
    ) {
      return;
    }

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

    lastGpsAtRef.current = Date.now();
    // Keep GPS cached for display / later checkout — never POST from Home.
    setLocalCurrentLocation(result.data);

    // Only auto-use current location when user has not picked a saved address.
    if (!selectedAddressIdRef.current || preferLocalRef.current) {
      useLocalCurrentForDelivery(result.data);
    }
  }, [setLocalCurrentLocation, useLocalCurrentForDelivery]);

  const refreshHomeLocation = useCallback(async () => {
    await refreshAddresses({ silent: true });
    await syncCurrentLocation();
  }, [refreshAddresses, syncCurrentLocation]);

  useStaleRefreshWhenActive(activeTab === 'Home', refreshHomeLocation, {
    ttlMs: LOCATION_TTL_MS,
    skipInitial: false,
  });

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

  const coordinates = useMemo((): {
    latitude: number;
    longitude: number;
  } | null => {
    if (preferLocalCurrent && localCurrentLocation) {
      return {
        latitude: localCurrentLocation.latitude,
        longitude: localCurrentLocation.longitude,
      };
    }
    if (
      selectedAddress?.latitude != null &&
      selectedAddress?.longitude != null &&
      Number.isFinite(Number(selectedAddress.latitude)) &&
      Number.isFinite(Number(selectedAddress.longitude))
    ) {
      return {
        latitude: Number(selectedAddress.latitude),
        longitude: Number(selectedAddress.longitude),
      };
    }
    if (localCurrentLocation) {
      return {
        latitude: localCurrentLocation.latitude,
        longitude: localCurrentLocation.longitude,
      };
    }
    return null;
  }, [preferLocalCurrent, localCurrentLocation, selectedAddress]);

  return {
    location,
    selectedAddress,
    preferLocalCurrent,
    localCurrentLocation,
    coordinates,
    refreshHomeLocation,
  };
}
