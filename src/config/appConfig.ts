import { APP_NAME, SUPPORTED_CURRENCY } from '@/constants';
import { environment } from './environment';

export const appConfig = {
  appName: APP_NAME,
  version: environment.appVersion,
  environment: environment.appEnv,
  supportedCurrency: SUPPORTED_CURRENCY,
  featureFlags: {
    ENABLE_OFFERS: false,
    ENABLE_FAVOURITES: false,
    ENABLE_REVIEWS: false,
    ENABLE_PROMOTIONS: false,
  },
} as const;
