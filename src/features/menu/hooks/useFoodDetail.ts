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
  const [requestId, setRequestId] = useState(0);
  const [state, setState] = useState<FoodDetailState>({
    status: 'loading',
    data: null,
    error: null,
  });
  const [reviews, setReviews] = useState<ApiMenuItemReview[]>([]);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', data: null, error: null });
    setReviews([]);

    (async () => {
      const result = await getDishById(dishId);
      if (cancelled) {
        return;
      }

      if (!result.success) {
        setState({ status: 'error', data: null, error: result.error });
        return;
      }

      setState({ status: 'success', data: result.data, error: null });

      const reviewsResult = await fetchMenuItemReviews(dishId, 8);
      if (!cancelled && reviewsResult.success) {
        setReviews(reviewsResult.data);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dishId, requestId]);

  const retry = useCallback(() => {
    setRequestId(id => id + 1);
  }, []);

  return { ...state, reviews, retry };
}
