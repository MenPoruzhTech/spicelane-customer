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
}
