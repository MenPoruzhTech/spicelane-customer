import Geolocation from '@react-native-community/geolocation';
import {
  getLocationPermissionStatus,
  requestLocationWhenInUsePermission,
} from '@/services/permissions/permissionService';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type LocationResult =
  | { success: true; coords: Coordinates }
  | {
      success: false;
      reason: 'permission_denied' | 'permission_blocked' | 'unavailable';
    };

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
      () => {
        resolve({ success: false, reason: 'unavailable' });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  });
}

/**
 * Strict: request when-in-use location only at call site (Track Order / explicit action).
 * Foreground single fix — no watch, no background.
 */
export async function getCurrentCoordinates(): Promise<LocationResult> {
  const permission = await requestLocationWhenInUsePermission();
  if (permission === 'blocked' || permission === 'unavailable') {
    return {
      success: false,
      reason: permission === 'blocked' ? 'permission_blocked' : 'unavailable',
    };
  }
  if (permission !== 'granted' && permission !== 'limited') {
    return { success: false, reason: 'permission_denied' };
  }

  return readPosition();
}

/** No permission prompt — only reads GPS when already granted. */
export async function getCoordinatesIfPermitted(): Promise<LocationResult> {
  const permission = await getLocationPermissionStatus();
  if (permission !== 'granted' && permission !== 'limited') {
    return { success: false, reason: 'permission_denied' };
  }
  return readPosition();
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
