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
  categoryId?: string;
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
  if (params?.categoryId?.trim()) {
    query.set('categoryId', params.categoryId.trim());
  }

  const result = await apiClient.get<unknown>(
    `${BASE}/menu-items?${query.toString()}`,
  );
  if (!result.success) {
    return result;
  }
  if (Array.isArray(result.data)) {
    return { success: true, data: result.data as ApiMenuItem[] };
  }
  if (
    result.data &&
    typeof result.data === 'object' &&
    Array.isArray((result.data as { items?: unknown }).items)
  ) {
    return {
      success: true,
      data: (result.data as { items: ApiMenuItem[] }).items,
    };
  }
  return { success: true, data: [] };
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
  const result = await apiClient.get<unknown>(
    `${BASE}/offers?${query.toString()}`,
  );
  if (!result.success) {
    return result;
  }
  if (Array.isArray(result.data)) {
    return { success: true, data: result.data as ApiPromotion[] };
  }
  if (
    result.data &&
    typeof result.data === 'object' &&
    Array.isArray((result.data as { items?: unknown }).items)
  ) {
    return {
      success: true,
      data: (result.data as { items: ApiPromotion[] }).items,
    };
  }
  return { success: true, data: [] };
}

export interface ApiBanner {
  id?: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  ctaLabel?: string;
  [key: string]: unknown;
}

export async function fetchBanners(
  limit = 5,
): Promise<Result<ApiBanner[]>> {
  const query = new URLSearchParams({
    page: '1',
    limit: String(limit),
  });
  const result = await apiClient.get<unknown>(
    `${BASE}/banners?${query.toString()}`,
  );
  if (!result.success) {
    return result;
  }
  if (Array.isArray(result.data)) {
    return { success: true, data: result.data as ApiBanner[] };
  }
  if (
    result.data &&
    typeof result.data === 'object' &&
    Array.isArray((result.data as { items?: unknown }).items)
  ) {
    return {
      success: true,
      data: (result.data as { items: ApiBanner[] }).items,
    };
  }
  return { success: true, data: [] };
}

export interface ApiMenuItemReview {
  id: string;
  foodRating?: number;
  deliveryRating?: number;
  comment?: string | null;
  createdAt?: string;
  customer?: {
    firstName?: string | null;
    lastName?: string | null;
  } | null;
}

export async function fetchMenuItemReviews(
  menuItemId: string,
  limit = 10,
): Promise<Result<ApiMenuItemReview[]>> {
  const query = new URLSearchParams({
    page: '1',
    limit: String(limit),
  });
  const result = await apiClient.get<unknown>(
    `${BASE}/menu-items/${encodeURIComponent(menuItemId)}/reviews?${query.toString()}`,
  );
  if (!result.success) {
    return result;
  }
  if (Array.isArray(result.data)) {
    return { success: true, data: result.data as ApiMenuItemReview[] };
  }
  if (
    result.data &&
    typeof result.data === 'object' &&
    Array.isArray((result.data as { items?: unknown }).items)
  ) {
    return {
      success: true,
      data: (result.data as { items: ApiMenuItemReview[] }).items,
    };
  }
  return { success: true, data: [] };
}
