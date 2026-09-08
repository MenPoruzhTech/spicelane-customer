import { environment } from '@/config';
import type { Result } from '@/types';
import { createApiError } from '@/services/api/errors';

export interface ReverseGeocodedAddress {
  formattedAddress: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}

interface GoogleAddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

interface GoogleGeocodeResult {
  formatted_address?: string;
  address_components?: GoogleAddressComponent[];
}

interface GoogleGeocodeResponse {
  status: string;
  error_message?: string;
  results?: GoogleGeocodeResult[];
}

function component(
  components: GoogleAddressComponent[],
  type: string,
  useShort = false,
): string {
  const match = components.find(item => item.types.includes(type));
  if (!match) {
    return '';
  }
  return useShort ? match.short_name : match.long_name;
}

function mapGeocodeResult(
  result: GoogleGeocodeResult,
  latitude: number,
  longitude: number,
): ReverseGeocodedAddress | null {
  const components = result.address_components ?? [];
  const streetNumber = component(components, 'street_number');
  const route = component(components, 'route');
  const premise = component(components, 'premise');
  const sublocality =
    component(components, 'sublocality_level_1') ||
    component(components, 'sublocality') ||
    component(components, 'neighborhood');

  const addressLine1 =
    [streetNumber, route].filter(Boolean).join(' ').trim() ||
    premise ||
    sublocality ||
    result.formatted_address?.split(',')[0]?.trim() ||
    '';

  const addressLine2 = sublocality && addressLine1 !== sublocality
    ? sublocality
    : undefined;

  const city =
    component(components, 'locality') ||
    component(components, 'administrative_area_level_2') ||
    component(components, 'postal_town') ||
    'Unknown';

  const state =
    component(components, 'administrative_area_level_1', true) ||
    component(components, 'administrative_area_level_1') ||
    'NA';

  const postalCode = component(components, 'postal_code') || '000000';

  if (!addressLine1) {
    return null;
  }

  return {
    formattedAddress: result.formatted_address?.trim() || addressLine1,
    addressLine1,
    addressLine2,
    city,
    state,
    postalCode,
    latitude,
    longitude,
  };
}

/**
 * Reverse geocode via Google Geocoding API.
 * Requires Geocoding API enabled on GOOGLE_MAPS_API_KEY.
 */
export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number,
): Promise<Result<ReverseGeocodedAddress>> {
  const apiKey = environment.googleMapsApiKey?.trim();
  if (!apiKey) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Maps API key is not configured for geocoding.',
      ),
    };
  }

  const url =
    `https://maps.googleapis.com/maps/api/geocode/json` +
    `?latlng=${encodeURIComponent(`${latitude},${longitude}`)}` +
    `&key=${encodeURIComponent(apiKey)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    const body = (await response.json()) as GoogleGeocodeResponse;

    if (body.status !== 'OK' || !body.results?.length) {
      return {
        success: false,
        error: createApiError(
          'UNKNOWN_ERROR',
          body.error_message ||
            (body.status === 'REQUEST_DENIED'
              ? 'Geocoding denied. Enable Geocoding API for this key.'
              : 'Unable to resolve this location to an address.'),
        ),
      };
    }

    const mapped = mapGeocodeResult(body.results[0], latitude, longitude);
    if (!mapped) {
      return {
        success: false,
        error: createApiError(
          'UNKNOWN_ERROR',
          'Unable to resolve this location to an address.',
        ),
      };
    }

    return { success: true, data: mapped };
  } catch (error) {
    const aborted =
      error instanceof Error && error.name === 'AbortError';
    return {
      success: false,
      error: createApiError(
        aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        aborted
          ? 'Location lookup timed out. Try again.'
          : 'Unable to reach Google Geocoding. Check your connection.',
      ),
    };
  }
}
