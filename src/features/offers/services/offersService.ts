import type { Result } from '@/types';
import {
  fetchMenuItems,
  fetchOffers,
  fetchRestaurantCategories,
} from '@/features/catalog/services/catalogApi';
import { mapPromotionToPromoOffer } from '@/features/catalog/mappers/menuMappers';
import type { PromoOffer } from '../types/offer';

export async function getPromoOffers(): Promise<Result<PromoOffer[]>> {
  const [offersResult, categoriesResult, menuItemsResult] = await Promise.all([
    fetchOffers(20),
    fetchRestaurantCategories(),
    fetchMenuItems({ limit: 100 }),
  ]);

  if (!offersResult.success) {
    return offersResult;
  }

  const categoryNameById = new Map<string, string>();
  if (categoriesResult.success) {
    for (const category of categoriesResult.data) {
      if (category.id && category.name) {
        categoryNameById.set(category.id, category.name);
      }
    }
  }

  const menuItemNameById = new Map<string, string>();
  if (menuItemsResult.success) {
    for (const item of menuItemsResult.data) {
      if (item.id && item.name) {
        menuItemNameById.set(item.id, item.name);
      }
    }
  }

  const offers = offersResult.data
    .map((promotion, index) =>
      mapPromotionToPromoOffer(promotion, index, {
        categoryNameById,
        menuItemNameById,
      }),
    )
    .filter((offer): offer is PromoOffer => offer !== null);

  return { success: true, data: offers };
}
