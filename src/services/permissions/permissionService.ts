import { Linking, Platform } from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  check,
  checkNotifications,
  openSettings,
  request,
  requestNotifications,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type AppPermissionStatus =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable'
  | 'limited';

function mapStatus(status: PermissionStatus): AppPermissionStatus {
  switch (status) {
    case RESULTS.GRANTED:
      return 'granted';
    case RESULTS.LIMITED:
      return 'limited';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.UNAVAILABLE:
      return 'unavailable';
    case RESULTS.DENIED:
    default:
      return 'denied';
  }
}

function locationWhenInUsePermission(): Permission | null {
  if (Platform.OS === 'android') {
    return PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
  }
  if (Platform.OS === 'ios') {
    return PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
  }
  return null;
}

async function checkAndRequest(
  permission: Permission | null,
): Promise<AppPermissionStatus> {
  if (!permission) {
    return 'unavailable';
  }

  const current = mapStatus(await check(permission));
  if (current === 'granted' || current === 'limited') {
    return current;
  }
  if (current === 'blocked' || current === 'unavailable') {
    return current;
  }

  return mapStatus(await request(permission));
}

/** Strict: only call at an approved moment (post-login). */
export async function requestNotificationPermission(): Promise<AppPermissionStatus> {
  const current = mapStatus((await checkNotifications()).status);
  if (current === 'granted' || current === 'limited') {
    return current;
  }
  if (current === 'blocked' || current === 'unavailable') {
    return current;
  }
  return mapStatus((await requestNotifications(['alert', 'badge', 'sound'])).status);
}

export async function getNotificationPermissionStatus(): Promise<AppPermissionStatus> {
  return mapStatus((await checkNotifications()).status);
}

export async function getLocationPermissionStatus(): Promise<AppPermissionStatus> {
  const permission = locationWhenInUsePermission();
  if (!permission) {
    return 'unavailable';
  }
  return mapStatus(await check(permission));
}

/** Strict: only call when location is needed (e.g. Track Order). */
export async function requestLocationWhenInUsePermission(): Promise<AppPermissionStatus> {
  return checkAndRequest(locationWhenInUsePermission());
}

export async function openAppSettings(): Promise<void> {
  try {
    await openSettings();
  } catch {
    await Linking.openSettings();
  }
}
