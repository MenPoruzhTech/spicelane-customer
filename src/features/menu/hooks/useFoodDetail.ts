import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/types';
import { getDishById } from '@/features/catalog/services/catalogService';
import {
  fetchMenuItemReviews,
  type ApiMenuItemReview,
} from '@/features/catalog/services/catalogApi';
import type { FoodDetail } from '@/features/catalog/types/dish';

type FoodDetailState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'success'; data: FoodDetail; error: null }
  | { status: 'error'; data: null; error: ApiError };

export function useFoodDetail(dishId: string) {
  const [state, setState] = useState<FoodDetailState>({
    status: 'loading',
    data: null,
    error: null,
  });
  const [reviews, setReviews] = useState<ApiMenuItemReview[]>([]);

  const refresh = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) {
        setState({ status: 'loading', data: null, error: null });
        setReviews([]);
      }

      const result = await getDishById(dishId);
      if (!result.success) {
        setState({ status: 'error', data: null, error: result.error });
        return;
      }

      setState({ status: 'success', data: result.data, error: null });

      const reviewsResult = await fetchMenuItemReviews(dishId, 8);
      if (reviewsResult.success) {
        setReviews(reviewsResult.data);
      }
    },
    [dishId],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return { ...state, reviews, refresh, retry };
}
