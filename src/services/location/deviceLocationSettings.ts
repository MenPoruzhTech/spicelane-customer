import { Alert, Linking, NativeModules, Platform } from 'react-native';
import { openAppSettings } from '@/services/permissions/permissionService';

type LocationSettingsNative = {
  promptForEnableLocation: () => Promise<boolean>;
};

const NativeLocationSettings =
  NativeModules.SpicyLaneLocationSettings as LocationSettingsNative | undefined;

/**
 * Android: shows Google Play "Turn on location" dialog (in-app).
 * iOS: cannot force-enable — offers Open Settings.
 * Returns true when device location should be usable.
 */
export async function ensureDeviceLocationEnabled(): Promise<boolean> {
  if (Platform.OS === 'android') {
    if (!NativeLocationSettings?.promptForEnableLocation) {
      return true;
    }
    try {
      await NativeLocationSettings.promptForEnableLocation();
      return true;
    } catch {
      return false;
    }
  }

  if (Platform.OS === 'ios') {
    // iOS never auto-enables Location Services; guide the user.
    return new Promise(resolve => {
      Alert.alert(
        'Turn on Location',
        'Location Services are off. Enable them in Settings so SpicyLane can find your delivery address.',
        [
          {
            text: 'Not now',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            text: 'Open Settings',
            onPress: () => {
              void openAppSettings().finally(() => resolve(false));
            },
          },
        ],
      );
    });
  }

  return true;
}

/** When app permission is permanently denied, send user to Settings. */
export async function promptOpenAppSettingsForLocation(): Promise<void> {
  return new Promise(resolve => {
    Alert.alert(
      'Location permission needed',
      'Allow location access for SpicyLane in Settings to detect your address.',
      [
        { text: 'Not now', style: 'cancel', onPress: () => resolve() },
        {
          text: 'Open Settings',
          onPress: () => {
            void openAppSettings().finally(() => resolve());
          },
        },
      ],
    );
  });
}

export async function openSystemLocationSettings(): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
      return;
    } catch {
      // fall through
    }
  }
  await openAppSettings();
}
