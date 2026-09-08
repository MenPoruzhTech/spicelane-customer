import type { Result } from '@/types';
import type { HomeFeed } from '../types/home';
import { images } from '@/assets';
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
