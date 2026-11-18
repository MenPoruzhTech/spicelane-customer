import type { Result } from '@/types';
import type { HomeFeed } from '../types/home';
import { environment } from '@/config';
import {
  fetchMenuItems,
  fetchOffers,
  fetchRestaurant,
  fetchRestaurantCategories,
} from '@/features/catalog/services/catalogApi';
import {
  mapCategoryToCuisine,
  mapMenuItemToHomeDish,
  mapPromotionToHomeOffer,
} from '@/features/catalog/mappers/menuMappers';

export async function getHomeFeed(): Promise<Result<HomeFeed>> {
  const restaurantKey = environment.restaurantId;
  const [restaurantResult, categoriesResult, menuResult, offersResult] =
    await Promise.all([
      fetchRestaurant(),
      fetchRestaurantCategories(),
      fetchMenuItems({ limit: 50 }),
      fetchOffers(10),
    ]);

  if (__DEV__) {
    console.log('[HomeFeed API] calls', {
      restaurantId: restaurantKey,
      restaurant: restaurantResult.success
        ? { ok: true, name: restaurantResult.data.name }
        : {
            ok: false,
            code: restaurantResult.error.code,
            message: restaurantResult.error.message,
            statusCode: restaurantResult.error.statusCode,
          },
      categories: categoriesResult.success
        ? { ok: true, count: categoriesResult.data.length }
        : {
            ok: false,
            code: categoriesResult.error.code,
            message: categoriesResult.error.message,
            statusCode: categoriesResult.error.statusCode,
          },
      menu: menuResult.success
        ? { ok: true, count: menuResult.data.length }
        : {
            ok: false,
            code: menuResult.error.code,
            message: menuResult.error.message,
            statusCode: menuResult.error.statusCode,
          },
      offers: offersResult.success
        ? { ok: true, count: offersResult.data.length }
        : {
            ok: false,
            code: offersResult.error.code,
            message: offersResult.error.message,
          },
    });
  }

  if (!menuResult.success) {
    return menuResult;
  }

  if (!restaurantResult.success) {
    return restaurantResult;
  }

  const dishes = menuResult.data.map(mapMenuItemToHomeDish);
  const midpoint = Math.ceil(dishes.length / 2);
  const popularDishes = dishes.slice(0, midpoint || dishes.length);
  const bestSellers =
    dishes.length > 1 ? dishes.slice(midpoint) : [...dishes];

  const cuisines = categoriesResult.success
    ? categoriesResult.data.map(mapCategoryToCuisine)
    : [];

  const offers = offersResult.success
    ? offersResult.data
        .map(mapPromotionToHomeOffer)
        .filter((offer): offer is NonNullable<typeof offer> => offer !== null)
    : [];

  const restaurant = restaurantResult.data;

  return {
    success: true,
    data: {
      location: {
        label: restaurant.name || 'SpicyLane',
        address:
          restaurant.address?.trim() ||
          restaurant.city?.trim() ||
          'Delivering near you',
      },
      cartItemCount: 0,
      offers,
      cuisines,
      popularDishes,
      bestSellers,
      restaurant: restaurantResult.data,
    },
  };
}
