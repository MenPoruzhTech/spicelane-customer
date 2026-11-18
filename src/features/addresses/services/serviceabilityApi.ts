import { apiClient } from '@/services/api';
import type { Result } from '@/types';

export interface ApiServiceabilityResult {
  isServiceable: boolean;
  distanceKm: number | null;
  maxDeliveryDistanceKm: number;
  restaurant?: {
    id: string;
    name: string;
    isOpen?: boolean;
  } | null;
  reason?: string | null;
  message?: string | null;
}

export async function checkServiceability(params: {
  latitude?: number;
  longitude?: number;
  addressId?: string;
  restaurantId?: string;
}): Promise<Result<ApiServiceabilityResult>> {
  const query = new URLSearchParams();
  if (params.latitude != null) {
    query.set('latitude', String(params.latitude));
  }
  if (params.longitude != null) {
    query.set('longitude', String(params.longitude));
  }
  if (params.addressId) {
    query.set('addressId', params.addressId);
  }
  if (params.restaurantId) {
    query.set('restaurantId', params.restaurantId);
  }

  const qs = query.toString();
  const endpoint = `/customer/v1/serviceability${qs ? `?${qs}` : ''}`;
  return apiClient.get<ApiServiceabilityResult>(endpoint);
}
