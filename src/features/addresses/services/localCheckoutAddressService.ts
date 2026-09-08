import { distanceMeters } from '@/services/location/locationService';
import { createAddress, listAddresses } from './addressesService';
import type { LocalCurrentLocation } from '../types/localCurrentLocation';
import type { Result } from '@/types';
import type { SavedAddress } from '../types/address';

const NEAR_METERS = 100;

type InflightKey = string;

let inflight:
  | { key: InflightKey; promise: Promise<Result<SavedAddress>> }
  | null = null;

function coordsKey(location: LocalCurrentLocation): InflightKey {
  return `${location.latitude.toFixed(5)},${location.longitude.toFixed(5)}`;
}

function findNearby(
  addresses: SavedAddress[],
  location: LocalCurrentLocation,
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
      { latitude: location.latitude, longitude: location.longitude },
      { latitude: address.latitude, longitude: address.longitude },
    );
    if (meters <= NEAR_METERS && meters < bestDistance) {
      best = address;
      bestDistance = meters;
    }
  }
  return best;
}

/**
 * Persist session GPS only at place-order time.
 * Dedupes concurrent calls and reuses a nearby saved address when present.
 */
export async function persistLocalCurrentForCheckout(
  location: LocalCurrentLocation,
): Promise<Result<SavedAddress>> {
  const key = coordsKey(location);
  if (inflight && inflight.key === key) {
    return inflight.promise;
  }

  const promise = (async (): Promise<Result<SavedAddress>> => {
    const listed = await listAddresses();
    if (listed.success) {
      const nearby = findNearby(listed.data, location);
      if (nearby) {
        return { success: true, data: nearby };
      }
    }

    return createAddress({
      label: 'Current',
      addressLine1: location.addressLine1,
      addressLine2: location.addressLine2,
      city: location.city,
      state: location.state,
      postalCode: location.postalCode,
      latitude: location.latitude,
      longitude: location.longitude,
      isDefault: false,
    });
  })();

  inflight = { key, promise };
  try {
    return await promise;
  } finally {
    if (inflight?.promise === promise) {
      inflight = null;
    }
  }
}
