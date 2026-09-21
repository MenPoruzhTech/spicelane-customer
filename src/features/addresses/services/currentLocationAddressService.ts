import {
  getCoordinatesIfPermitted,
  getCurrentCoordinates,
} from '@/services/location/locationService';
import { reverseGeocodeCoordinates } from '@/services/location/geocodingService';
import type { Result } from '@/types';
import { createApiError } from '@/services/api/errors';
import type { LocalCurrentLocation } from '../types/localCurrentLocation';

export type CaptureCurrentLocationOptions = {
  /** Ask for permission if needed (button). Home preview uses false. */
  requestPermission?: boolean;
};

export type CapturedCurrentLocation = LocalCurrentLocation;

function fallbackFromCoords(
  latitude: number,
  longitude: number,
): CapturedCurrentLocation {
  const pin = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  return {
    formattedAddress: pin,
    addressLine1: 'Current location',
    addressLine2: pin,
    city: 'Unknown',
    state: 'NA',
    postalCode: '000000',
    latitude,
    longitude,
  };
}

/**
 * GPS → reverse geocode. Never persists to the server.
 * If geocode flakes, still returns GPS pin so address can be saved / edited.
 */
export async function captureCurrentLocationAddress(
  options: CaptureCurrentLocationOptions = {},
): Promise<Result<CapturedCurrentLocation>> {
  const requestPermission = options.requestPermission ?? true;

  const location = requestPermission
    ? await getCurrentCoordinates()
    : await getCoordinatesIfPermitted();

  if (!location.success) {
    const message =
      location.reason === 'permission_blocked'
        ? 'Location permission is blocked. Enable it in settings.'
        : location.reason === 'permission_denied'
          ? 'Location permission is required to use your current location.'
          : location.reason === 'services_disabled'
            ? 'Device location is turned off. Enable Location / GPS and try again.'
            : 'Unable to read your current location. Move near a window, enable GPS, and try again.';
    return {
      success: false,
      error: createApiError('UNKNOWN_ERROR', message),
    };
  }

  const { latitude, longitude } = location.coords;

  let geocoded = await reverseGeocodeCoordinates(latitude, longitude);
  if (!geocoded.success) {
    // One retry for transient network / TIMEOUT
    const code = geocoded.error.code;
    if (code === 'TIMEOUT' || code === 'NETWORK_ERROR') {
      geocoded = await reverseGeocodeCoordinates(latitude, longitude);
    }
  }

  if (!geocoded.success) {
    // Pin still valid — form fields stay editable; do not fail the whole action.
    return {
      success: true,
      data: fallbackFromCoords(latitude, longitude),
    };
  }

  return {
    success: true,
    data: {
      formattedAddress: geocoded.data.formattedAddress,
      addressLine1: geocoded.data.addressLine1,
      addressLine2: geocoded.data.addressLine2,
      city: geocoded.data.city,
      state: geocoded.data.state,
      postalCode: geocoded.data.postalCode,
      latitude: geocoded.data.latitude,
      longitude: geocoded.data.longitude,
    },
  };
}
