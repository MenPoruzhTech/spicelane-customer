import { Linking, NativeModules, Platform } from 'react-native';
import { showModal } from '@/services/feedback/feedbackBus';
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
      showModal({
        title: 'Turn on Location',
        message:
          'Location Services are off. Enable them in Settings so SpicyLane can find your delivery address.',
        variant: 'info',
        actions: [
          {
            label: 'Not now',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            label: 'Open Settings',
            style: 'primary',
            onPress: () => {
              void openAppSettings().finally(() => resolve(false));
            },
          },
        ],
      });
    });
  }

  return true;
}

/** When app permission is permanently denied, send user to Settings. */
export async function promptOpenAppSettingsForLocation(): Promise<void> {
  return new Promise(resolve => {
    showModal({
      title: 'Location permission needed',
      message:
        'Allow location access for SpicyLane in Settings to detect your address.',
      variant: 'info',
      actions: [
        { label: 'Not now', style: 'cancel', onPress: () => resolve() },
        {
          label: 'Open Settings',
          style: 'primary',
          onPress: () => {
            void openAppSettings().finally(() => resolve());
          },
        },
      ],
    });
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
