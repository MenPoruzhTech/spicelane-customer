import { apiClient } from '@/services/api';

/**
 * Read max delivery km from public config when the server exposes it.
 * Do not invent a value when the field is absent.
 */
export async function fetchPublicMaxDeliveryDistanceKm(): Promise<number | null> {
  const result = await apiClient.get<Record<string, unknown>>('/v1/config');
  if (!result.success || !result.data || typeof result.data !== 'object') {
    return null;
  }

  const raw =
    result.data.maxDeliveryDistanceKm ?? result.data.max_delivery_distance_km;

  if (raw == null || raw === '') {
    return null;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }

  return value;
}
