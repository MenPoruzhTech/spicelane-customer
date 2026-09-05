import { useMemo } from 'react';
import type { ApiError } from '@/types';
import { getDishById } from '@/features/catalog/services/catalogService';
import type { FoodDetail } from '@/features/catalog/types/dish';

type FoodDetailState =
  | { status: 'success'; data: FoodDetail; error: null }
  | { status: 'error'; data: null; error: ApiError };

export function useFoodDetail(dishId: string): FoodDetailState {
  return useMemo(() => {
    const result = getDishById(dishId);

    if (!result.success) {
      return { status: 'error', data: null, error: result.error };
    }

    return { status: 'success', data: result.data, error: null };
  }, [dishId]);
}
