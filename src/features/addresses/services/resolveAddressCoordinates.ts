import { forwardGeocodeAddress } from '@/services/location/geocodingService';
import type { Result } from '@/types';

export interface AddressCoordinateFields {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface ResolvedAddressCoordinates {
  latitude: number;
  longitude: number;
  source: 'gps' | 'forward_geocode';
}

function buildAddressQuery(fields: AddressCoordinateFields): string {
  return [
    fields.addressLine1,
    fields.addressLine2,
    fields.city,
    fields.state,
    fields.postalCode,
  ]
    .map(part => part?.trim())
    .filter(Boolean)
    .join(', ');
}

function hasFiniteCoords(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): { latitude: number; longitude: number } | null {
  if (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude)
  ) {
    return { latitude, longitude };
  }
  return null;
}

/**
 * Prefer explicit GPS pin. Otherwise forward-geocode typed address fields.
 * Never returns null coords — caller must abort save on failure.
 */
export async function resolveAddressCoordinates(options: {
  fields: AddressCoordinateFields;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<Result<ResolvedAddressCoordinates>> {
  const { fields, latitude, longitude } = options;

  const gps = hasFiniteCoords(latitude, longitude);
  if (gps) {
    return {
      success: true,
      data: {
        latitude: gps.latitude,
        longitude: gps.longitude,
        source: 'gps',
      },
    };
  }

  const geocoded = await forwardGeocodeAddress(buildAddressQuery(fields));
  if (!geocoded.success) {
    return geocoded;
  }

  return {
    success: true,
    data: {
      latitude: geocoded.data.latitude,
      longitude: geocoded.data.longitude,
      source: 'forward_geocode',
    },
  };
}
