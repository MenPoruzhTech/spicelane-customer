import type { Result } from '@/types';
import type { DishSummary, FoodDetail } from '../types/dish';
import {
  fetchMenuItemById,
  searchCatalog,
} from './catalogApi';
import {
  mapMenuItemToDishSummary,
  mapMenuItemToFoodDetail,
} from '../mappers/menuMappers';

export async function getDishById(
  dishId: string,
): Promise<Result<FoodDetail>> {
  const result = await fetchMenuItemById(dishId);
  if (!result.success) {
    return result;
  }
  return { success: true, data: mapMenuItemToFoodDetail(result.data) };
}

export async function searchDishes(
  query: string,
): Promise<Result<DishSummary[]>> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    return { success: true, data: [] };
  }

  const result = await searchCatalog(normalizedQuery);
  if (!result.success) {
    return result;
  }

  const items = result.data.menuItems ?? [];
  return {
    success: true,
    data: items.map(mapMenuItemToDishSummary),
  };
}
