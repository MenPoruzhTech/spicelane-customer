import { apiClient } from '@/services/api';
import {
  markApiReachable,
  markApiUnreachable,
} from '@/services/api/apiAvailability';

interface HealthPayload {
  status?: string;
  checks?: Record<string, string>;
  timestamp?: string;
}

/**
 * Lightweight reachability probe. Does not attach auth.
 * Updates global API availability based on result.
 */
export async function probeServerHealth(): Promise<boolean> {
  const result = await apiClient.get<HealthPayload>('/v1/health', {
    skipAuth: true,
    skipRefresh: true,
    skipAvailabilityTracking: true,
    timeout: 8000,
  });

  if (result.success) {
    markApiReachable();
    return true;
  }

  markApiUnreachable();
  return false;
}
