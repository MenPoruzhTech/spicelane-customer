import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import {
  getLocationPermissionStatus,
  requestLocationWhenInUsePermission,
} from '@/services/permissions/permissionService';
import {
  ensureDeviceLocationEnabled,
  promptOpenAppSettingsForLocation,
} from './deviceLocationSettings';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type LocationResult =
  | { success: true; coords: Coordinates }
  | {
      success: false;
      reason:
        | 'permission_denied'
        | 'permission_blocked'
        | 'services_disabled'
        | 'unavailable';
    };

type GeolocationErrorLike = {
  code?: number;
  message?: string;
};

function isServicesDisabledError(error: GeolocationErrorLike | undefined): boolean {
  if (!error) {
    return false;
  }
  // 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT
  if (error.code === 2) {
    return true;
  }
  const message = (error.message ?? '').toLowerCase();
  return (
    message.includes('no location provider') ||
    message.includes('location services') ||
    message.includes('location provider') ||
    message.includes('disabled')
  );
}

function readPosition(): Promise<LocationResult> {
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          success: true,
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      (error: GeolocationErrorLike) => {
        if (isServicesDisabledError(error)) {
          resolve({ success: false, reason: 'services_disabled' });
          return;
        }
        resolve({ success: false, reason: 'unavailable' });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10_000,
      },
    );
  });
}

async function ensureReadyThenRead(options: {
  requestPermission: boolean;
  promptServices: boolean;
}): Promise<LocationResult> {
  const permission = options.requestPermission
    ? await requestLocationWhenInUsePermission()
    : await getLocationPermissionStatus();

  if (permission === 'blocked') {
    if (options.promptServices) {
      await promptOpenAppSettingsForLocation();
    }
    return { success: false, reason: 'permission_blocked' };
  }
  if (permission === 'unavailable') {
    return { success: false, reason: 'unavailable' };
  }
  if (permission !== 'granted' && permission !== 'limited') {
    return { success: false, reason: 'permission_denied' };
  }

  if (options.promptServices) {
    // Android: native dialog to turn GPS on. iOS: only alert if we detect off after a failed read.
    if (Platform.OS === 'android') {
      const enabled = await ensureDeviceLocationEnabled();
      if (!enabled) {
        return { success: false, reason: 'services_disabled' };
      }
    }
  }

  const first = await readPosition();
  if (first.success) {
    return first;
  }

  if (first.reason === 'services_disabled' && options.promptServices) {
    const enabled = await ensureDeviceLocationEnabled();
    if (!enabled) {
      return { success: false, reason: 'services_disabled' };
    }
    return readPosition();
  }

  return first;
}

/**
 * Strict: request when-in-use location only at call site (Track Order / explicit action).
 * Also prompts to enable device Location / GPS when it is off (Android system dialog).
 */
export async function getCurrentCoordinates(): Promise<LocationResult> {
  return ensureReadyThenRead({
    requestPermission: true,
    promptServices: true,
  });
}

/** No permission / GPS prompts — only reads when already ready (e.g. Home preview). */
export async function getCoordinatesIfPermitted(): Promise<LocationResult> {
  return ensureReadyThenRead({
    requestPermission: false,
    promptServices: false,
  });
}

/** Rough distance in meters (enough for “same place” dedupe). */
export function distanceMeters(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earth = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.sqrt(h));
}
