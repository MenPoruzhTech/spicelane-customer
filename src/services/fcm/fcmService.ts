import { Platform } from 'react-native';
import {
  getMessaging,
  getToken,
  isDeviceRegisteredForRemoteMessages,
  registerDeviceForRemoteMessages,
} from '@react-native-firebase/messaging';
import { apiClient } from '@/services/api';
import { getDeviceId } from '@/services/session/sessionStore';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from '@/services/permissions/permissionService';
import type { Result } from '@/types';

const FCM_PATH = '/customer/v1/fcm-token';

async function ensureIosRemoteMessages(): Promise<void> {
  if (Platform.OS !== 'ios') {
    return;
  }
  const messaging = getMessaging();
  if (!isDeviceRegisteredForRemoteMessages(messaging)) {
    await registerDeviceForRemoteMessages(messaging);
  }
}

async function fetchFcmToken(): Promise<string | null> {
  try {
    await ensureIosRemoteMessages();
    const token = await getToken(getMessaging());
    return token?.trim() ? token : null;
  } catch {
    return null;
  }
}

export async function registerFcmTokenWithServer(): Promise<Result<unknown>> {
  const permission = await requestNotificationPermission();
  if (permission !== 'granted' && permission !== 'limited') {
    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'Notification permission was not granted.',
      },
    };
  }

  const token = await fetchFcmToken();
  if (!token) {
    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'Unable to obtain an FCM token.',
      },
    };
  }

  const deviceId = await getDeviceId();
  return apiClient.post(FCM_PATH, { token, deviceId });
}

/** Re-register when session restores and permission is already granted. */
export async function syncFcmTokenIfPermitted(): Promise<void> {
  const permission = await getNotificationPermissionStatus();
  if (permission !== 'granted' && permission !== 'limited') {
    return;
  }

  const token = await fetchFcmToken();
  if (!token) {
    return;
  }

  const deviceId = await getDeviceId();
  await apiClient.post(FCM_PATH, { token, deviceId });
}

export async function removeFcmTokenFromServer(): Promise<void> {
  try {
    const deviceId = await getDeviceId();
    await apiClient.delete(FCM_PATH, { deviceId });
  } catch {
    // Best-effort; logout must continue
  }
}
