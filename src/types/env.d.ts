declare module '@env' {
  export const APP_ENV: string;
  export const API_BASE_URL: string;
  export const GOOGLE_MAPS_API_KEY: string;
  export const FIREBASE_PROJECT_ID: string;
  export const SENTRY_DSN: string;
  export const APP_VERSION: string;
  export const RESTAURANT_ID: string;
  /** Public Razorpay key id only — never key_secret. */
  export const RAZORPAY_KEY_ID: string;
}
