import {
  distanceMeters,
  getCoordinatesIfPermitted,
  getCurrentCoordinates,
} from '@/services/location/locationService';
import { reverseGeocodeCoordinates } from '@/services/location/geocodingService';
import type { Result } from '@/types';
import { createApiError } from '@/services/api/errors';
import { createAddress, listAddresses } from './addressesService';
import type { CreateAddressInput, SavedAddress } from '../types/address';

const NEAR_METERS = 100;

function toCreateInput(
  geocoded: Awaited<ReturnType<typeof reverseGeocodeCoordinates>>,
  isDefault: boolean,
): CreateAddressInput | null {
  if (!geocoded.success) {
    return null;
  }
  const data = geocoded.data;
  return {
    label: 'Current',
    addressLine1: data.addressLine1,
    addressLine2: data.addressLine2,
    city: data.city,
    state: data.state,
    postalCode: data.postalCode,
    latitude: data.latitude,
    longitude: data.longitude,
    isDefault,
  };
}

function findNearbyCurrent(
  addresses: SavedAddress[],
  latitude: number,
  longitude: number,
): SavedAddress | null {
  let best: SavedAddress | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const address of addresses) {
    if (
      typeof address.latitude !== 'number' ||
      typeof address.longitude !== 'number' ||
      !Number.isFinite(address.latitude) ||
      !Number.isFinite(address.longitude)
    ) {
      continue;
    }
    const meters = distanceMeters(
      { latitude, longitude },
      { latitude: address.latitude, longitude: address.longitude },
    );
    if (meters <= NEAR_METERS && meters < bestDistance) {
      best = address;
      bestDistance = meters;
    }
  }
  return best;
}

export type CaptureCurrentLocationOptions = {
  /** Ask for permission if needed (button). Home preview uses false. */
  requestPermission?: boolean;
  /** Create address as default when saving a new one. */
  isDefault?: boolean;
  /** Persist to server; false = geocode only for display. */
  persist?: boolean;
};

export type CapturedCurrentLocation = {
  coords: { latitude: number; longitude: number };
  formattedAddress: string;
  addressLine1: string;
  savedAddress: SavedAddress | null;
  reusedExisting: boolean;
};

/**
 * GPS → reverse geocode → optionally create/reuse a saved address.
 */
export async function captureCurrentLocationAddress(
  options: CaptureCurrentLocationOptions = {},
): Promise<Result<CapturedCurrentLocation>> {
  const requestPermission = options.requestPermission ?? true;
  const persist = options.persist ?? true;
  const isDefault = options.isDefault ?? false;

  const location = requestPermission
    ? await getCurrentCoordinates()
    : await getCoordinatesIfPermitted();

  if (!location.success) {
    const message =
      location.reason === 'permission_blocked'
        ? 'Location permission is blocked. Enable it in settings.'
        : location.reason === 'permission_denied'
          ? 'Location permission is required to use your current location.'
          : 'Unable to read your current location. Try again.';
    return {
      success: false,
      error: createApiError('UNKNOWN_ERROR', message),
    };
  }

  const geocoded = await reverseGeocodeCoordinates(
    location.coords.latitude,
    location.coords.longitude,
  );
  if (!geocoded.success) {
    return geocoded;
  }

  if (!persist) {
    return {
      success: true,
      data: {
        coords: location.coords,
        formattedAddress: geocoded.data.formattedAddress,
        addressLine1: geocoded.data.addressLine1,
        savedAddress: null,
        reusedExisting: false,
      },
    };
  }

  const listed = await listAddresses();
  if (listed.success) {
    const nearby = findNearbyCurrent(
      listed.data,
      location.coords.latitude,
      location.coords.longitude,
    );
    if (nearby) {
      return {
        success: true,
        data: {
          coords: location.coords,
          formattedAddress: geocoded.data.formattedAddress,
          addressLine1: geocoded.data.addressLine1,
          savedAddress: nearby,
          reusedExisting: true,
        },
      };
    }
  }

  const input = toCreateInput(geocoded, isDefault);
  if (!input) {
    return {
      success: false,
      error: createApiError('UNKNOWN_ERROR', 'Unable to build address.'),
    };
  }

  // Prefer a clear label for GPS-based entries.
  const created = await createAddress({
    ...input,
    label: 'Current',
  });
  if (!created.success) {
    return created;
  }

  return {
    success: true,
    data: {
      coords: location.coords,
      formattedAddress: geocoded.data.formattedAddress,
      addressLine1: geocoded.data.addressLine1,
      savedAddress: created.data,
      reusedExisting: false,
    },
  };
}
