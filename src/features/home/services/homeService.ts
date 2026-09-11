import type { Result } from '@/types';
import type { HomeFeed } from '../types/home';
import { images } from '@/assets';
import { environment } from '@/config';
import {
  fetchBanners,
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
  const [
    restaurantResult,
    categoriesResult,
    menuResult,
    offersResult,
    bannersResult,
  ] = await Promise.all([
    fetchRestaurant(),
    fetchRestaurantCategories(),
    fetchMenuItems({ limit: 50 }),
    fetchOffers(5),
    fetchBanners(5),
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
      banners: bannersResult.success
        ? { ok: true, count: bannersResult.data.length }
        : {
            ok: false,
            code: bannersResult.error.code,
            message: bannersResult.error.message,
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

  const offerFromBanner =
    bannersResult.success && bannersResult.data[0]
      ? {
          id: String(bannersResult.data[0].id ?? 'banner-0'),
          tag: 'Featured',
          title: String(bannersResult.data[0].title ?? 'SpicyLane'),
          headline: String(
            bannersResult.data[0].subtitle ??
              bannersResult.data[0].title ??
              'Order your favourites',
          ),
          ctaLabel: String(bannersResult.data[0].ctaLabel ?? 'Order Now'),
          image: bannersResult.data[0].imageUrl
            ? { uri: String(bannersResult.data[0].imageUrl) }
            : images.offerBanner1,
        }
      : null;

  const offer =
    offerFromBanner ??
    mapPromotionToHomeOffer(
      offersResult.success ? offersResult.data[0] : undefined,
    );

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
      offer,
      cuisines,
      popularDishes,
      bestSellers,
    },
  };
}
