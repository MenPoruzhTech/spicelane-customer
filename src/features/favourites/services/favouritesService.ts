import { apiClient } from '@/services/api';
import {
  mapRatingFields,
  parseMoney,
  resolveImage,
  resolveMenuAvailable,
  resolveOfferPrice,
  toDiet,
} from '@/features/catalog/mappers/menuMappers';
import type { Result } from '@/types';
import type { FavouriteDish } from '../types/favourite';

const BASE = '/customer/v1/favourites';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function mapFavouriteRow(raw: unknown): FavouriteDish | null {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const menuItem = asRecord(row.menuItem);
  if (!menuItem || typeof menuItem.id !== 'string') {
    return null;
  }
  const restaurant = asRecord(menuItem.restaurant);
  const price = parseMoney(menuItem.price as never);
  const offerPrice = resolveOfferPrice(
    price,
    menuItem.discountApplyAmount as never,
  );
  const ratingFields = mapRatingFields({
    ratingAvg:
      typeof menuItem.ratingAvg === 'number' ? menuItem.ratingAvg : null,
    reviewCount:
      typeof menuItem.reviewCount === 'number' ? menuItem.reviewCount : null,
  });
  const reviewCount = ratingFields.reviewCount ?? 0;
  return {
    id: menuItem.id,
    menuItemId: menuItem.id,
    favouriteId: typeof row.id === 'string' ? row.id : undefined,
    name: typeof menuItem.name === 'string' ? menuItem.name : 'Dish',
    description:
      typeof menuItem.description === 'string' && menuItem.description.trim()
        ? menuItem.description.trim()
        : 'Chef special',
    price,
    ...(offerPrice != null ? { offerPrice } : {}),
    ...ratingFields,
    reviewCountLabel:
      reviewCount > 0
        ? `(${reviewCount})`
        : '',
    prepTimeMinutes: 25,
    available: resolveMenuAvailable({
      available:
        typeof menuItem.available === 'boolean'
          ? menuItem.available
          : undefined,
      isAvailable:
        typeof menuItem.isAvailable === 'boolean'
          ? menuItem.isAvailable
          : undefined,
    }),
    diet: toDiet(menuItem.isVeg as boolean | undefined),
    image: resolveImage(
      typeof menuItem.imageUrl === 'string' ? menuItem.imageUrl : null,
    ),
    restaurantName:
      typeof restaurant?.name === 'string' ? restaurant.name : undefined,
  };
}

export async function fetchFavouriteDishes(options?: {
  page?: number;
  limit?: number;
}): Promise<Result<FavouriteDish[]>> {
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 50;
  const result = await apiClient.get<unknown>(
    `${BASE}?page=${page}&limit=${limit}`,
  );
  if (!result.success) {
    return result;
  }
  const root = asRecord(result.data);
  const list = Array.isArray(root?.items)
    ? root.items
    : Array.isArray(result.data)
      ? result.data
      : [];
  const items = list
    .map(mapFavouriteRow)
    .filter((item): item is FavouriteDish => item !== null);
  return { success: true, data: items };
}

export async function addFavourite(
  menuItemId: string,
): Promise<Result<FavouriteDish>> {
  const result = await apiClient.post<unknown>(BASE, { menuItemId });
  if (!result.success) {
    return result;
  }
  const mapped = mapFavouriteRow(result.data);
  if (!mapped) {
    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'Favourite payload was invalid.',
      },
    };
  }
  return { success: true, data: mapped };
}

export async function removeFavourite(
  menuItemId: string,
): Promise<Result<{ deleted: boolean }>> {
  return apiClient.delete(`${BASE}/${encodeURIComponent(menuItemId)}`);
}

export async function getFavouriteStatus(
  menuItemId: string,
): Promise<Result<{ isFavourite: boolean; favouriteId: string | null }>> {
  const result = await apiClient.get<unknown>(
    `${BASE}/${encodeURIComponent(menuItemId)}/status`,
  );
  if (!result.success) {
    return result;
  }
  const row = asRecord(result.data) ?? {};
  return {
    success: true,
    data: {
      isFavourite: Boolean(row.isFavourite),
      favouriteId: typeof row.favouriteId === 'string' ? row.favouriteId : null,
    },
  };
}
