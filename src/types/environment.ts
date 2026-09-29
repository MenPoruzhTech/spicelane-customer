export type AppEnvironment = 'development' | 'staging' | 'production';

export interface EnvironmentConfig {
  appEnv: AppEnvironment;
  apiBaseUrl: string;
  googleMapsApiKey: string;
  firebaseProjectId: string;
  sentryDsn: string;
  appVersion: string;
  /** Single restaurant this app sells for (UUID or RST-…) */
  restaurantId: string;
  /**
   * Public Razorpay key id only (rzp_test_… / rzp_live_…).
   * Never put key_secret in the app.
   */
  razorpayKeyId: string;
}
