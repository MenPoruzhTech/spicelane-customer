import { rawEnv } from './env';
import type { AppEnvironment, EnvironmentConfig } from '@/types';

const VALID_ENVIRONMENTS: AppEnvironment[] = [
  'development',
  'staging',
  'production',
];

function isValidEnvironment(value: string): value is AppEnvironment {
  return VALID_ENVIRONMENTS.includes(value as AppEnvironment);
}

function requireEnv(key: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(
      `[SpicyLane] Missing required environment variable: ${key}. ` +
        'Copy .env.example to .env and provide the required values.',
    );
  }
  return value.trim();
}

function parseEnvironment(): EnvironmentConfig {
  const appEnv = requireEnv('APP_ENV', rawEnv.APP_ENV);

  if (!isValidEnvironment(appEnv)) {
    throw new Error(
      `[SpicyLane] Invalid APP_ENV "${appEnv}". ` +
        `Expected one of: ${VALID_ENVIRONMENTS.join(', ')}`,
    );
  }

  return {
    appEnv,
    apiBaseUrl: requireEnv('API_BASE_URL', rawEnv.API_BASE_URL),
    googleMapsApiKey: rawEnv.GOOGLE_MAPS_API_KEY?.trim() ?? '',
    firebaseProjectId: rawEnv.FIREBASE_PROJECT_ID?.trim() ?? '',
    sentryDsn: rawEnv.SENTRY_DSN?.trim() ?? '',
    appVersion: requireEnv('APP_VERSION', rawEnv.APP_VERSION),
    restaurantId: requireEnv('RESTAURANT_ID', rawEnv.RESTAURANT_ID),
    razorpayKeyId: rawEnv.RAZORPAY_KEY_ID?.trim() ?? '',
  };
}

export const environment = parseEnvironment();
