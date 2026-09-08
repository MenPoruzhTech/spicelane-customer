import { environment } from '@/config/environment';

export const APP_NAME = 'SpiceLane';
export const APP_DEVELOPER = 'MenporuzhTech';
/** Fallback only; runtime version comes from `APP_VERSION` env via `appConfig.version`. */
export const APP_VERSION = environment.appVersion;
export const SUPPORTED_CURRENCY = 'INR';

export const SUPPORTED_ENVIRONMENTS = [
  'development',
  'staging',
  'production',
] as const;
