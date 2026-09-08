import { apiClient } from '@/services/api';
import { environment } from '@/config';
import type { Result } from '@/types';
import type {
  ApiCategoryRef,
  ApiMenuItem,
  ApiPromotion,
  ApiRestaurantSummary,
  ApiSearchPayload,
} from '../types/api';

const BASE = '/customer/v1';

function restaurantId(): string {
  return environment.restaurantId;
}

export async function fetchRestaurant(): Promise<
  Result<ApiRestaurantSummary>
> {
  return apiClient.get<ApiRestaurantSummary>(
    `${BASE}/restaurants/${encodeURIComponent(restaurantId())}`,
  );
}

export async function fetchRestaurantCategories(): Promise<
  Result<ApiCategoryRef[]>
> {
  return apiClient.get<ApiCategoryRef[]>(
    `${BASE}/restaurants/${encodeURIComponent(restaurantId())}/categories`,
  );
}

export async function fetchMenuItems(params?: {
  search?: string;
  limit?: number;
  page?: number;
}): Promise<Result<ApiMenuItem[]>> {
  const query = new URLSearchParams({
    restaurantId: restaurantId(),
    page: String(params?.page ?? 1),
    limit: String(params?.limit ?? 50),
  });
  if (params?.search?.trim()) {
    query.set('search', params.search.trim());
  }

  return apiClient.get<ApiMenuItem[]>(
    `${BASE}/menu-items?${query.toString()}`,
  );
}

export async function fetchMenuItemById(
  id: string,
): Promise<Result<ApiMenuItem>> {
  return apiClient.get<ApiMenuItem>(
    `${BASE}/menu-items/${encodeURIComponent(id)}`,
  );
}

export async function searchCatalog(
  q: string,
): Promise<Result<ApiSearchPayload>> {
  const query = new URLSearchParams({
    q: q.trim(),
    restaurantId: restaurantId(),
    page: '1',
    limit: '40',
  });

  return apiClient.get<ApiSearchPayload>(
    `${BASE}/search?${query.toString()}`,
  );
}

export async function fetchOffers(limit = 20): Promise<Result<ApiPromotion[]>> {
  const query = new URLSearchParams({
    page: '1',
    limit: String(limit),
  });
  return apiClient.get<ApiPromotion[]>(`${BASE}/offers?${query.toString()}`);
}
