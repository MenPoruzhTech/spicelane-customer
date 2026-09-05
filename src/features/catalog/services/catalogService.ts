import type { Result } from '@/types';
import type { DishSummary, FoodDetail } from '../types/dish';
import { MOCK_DISHES, MOCK_FOOD_DETAILS } from './mockCatalog';

export function getAllDishes(): DishSummary[] {
  return MOCK_DISHES;
}

export function getDishById(dishId: string): Result<FoodDetail> {
  const dish = MOCK_FOOD_DETAILS[dishId];

  if (!dish) {
    return {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'This dish is no longer available.',
      },
    };
  }

  return { success: true, data: dish };
}

export function searchDishes(query: string): Result<DishSummary[]> {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return { success: true, data: [] };
  }

  const results = MOCK_DISHES.filter(dish => {
    const haystack = [
      dish.name,
      dish.description,
      ...dish.categories,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return { success: true, data: results };
}
