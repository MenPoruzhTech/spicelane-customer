export interface RequestConfig {
  headers?: Record<string, string>;
  timeout?: number;
  signal?: AbortSignal;
  /** Skip Bearer attachment */
  skipAuth?: boolean;
  /** Skip 401 refresh + retry (used by refresh itself) */
  skipRefresh?: boolean;
  /** Skip global online/offline availability updates (health probe) */
  skipAvailabilityTracking?: boolean;
}
