import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { appConfig } from '@/config';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import { getDishById } from '@/features/catalog/services/catalogService';
import {
  fetchMenuItemReviews,
  type ApiMenuItemReview,
} from '@/features/catalog/services/catalogApi';
import type { FoodDetail } from '@/features/catalog/types/dish';

export function useFoodDetail(dishId: string) {
  const queryClient = useQueryClient();
  const reviewsEnabled = appConfig.featureFlags.ENABLE_REVIEWS;

  const dishQuery = useQuery({
    queryKey: queryKeys.menu.dish(dishId),
    queryFn: async () => unwrapResult(await getDishById(dishId)),
    enabled: Boolean(dishId),
  });

  const reviewsQuery = useQuery({
    queryKey: queryKeys.menu.reviews(dishId),
    queryFn: async () => unwrapResult(await fetchMenuItemReviews(dishId, 8)),
    enabled: reviewsEnabled && Boolean(dishId) && dishQuery.isSuccess,
  });

  const data = dishQuery.data ?? null;
  const error = dishQuery.error ? toApiError(dishQuery.error) : null;
  const reviews: ApiMenuItemReview[] = reviewsQuery.data ?? [];

  const status =
    dishQuery.isPending && !data
      ? ('loading' as const)
      : error && !data
        ? ('error' as const)
        : data
          ? ('success' as const)
          : ('loading' as const);

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      await Promise.all([
        queryClient.refetchQueries({ queryKey: queryKeys.menu.dish(dishId) }),
        queryClient.refetchQueries({
          queryKey: queryKeys.menu.reviews(dishId),
        }),
      ]);
    },
    [dishId, queryClient],
  );

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return {
    status,
    data: data as FoodDetail | null,
    error,
    reviews,
    refresh,
    retry,
  };
}
