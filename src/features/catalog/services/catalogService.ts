import type { Result } from '@/types';
import type { DishSummary, FoodDetail } from '../types/dish';
import {
  fetchMenuItemById,
  fetchMenuItems,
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

/** Category-wise menu from GET /menu-items?categoryId= (optional text search). */
export async function getDishesByCategory(
  categoryId: string,
  search?: string,
): Promise<Result<DishSummary[]>> {
  const id = categoryId.trim();
  if (!id) {
    return { success: true, data: [] };
  }

  const result = await fetchMenuItems({
    categoryId: id,
    search: search?.trim() || undefined,
    limit: 50,
  });
  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: result.data.map(mapMenuItemToDishSummary),
  };
}
