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

/**
 * GPS → reverse geocode. Never persists to the server.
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
