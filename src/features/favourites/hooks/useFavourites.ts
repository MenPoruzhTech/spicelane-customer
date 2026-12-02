import { useCallback, useMemo } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import {
  fetchFavouriteDishes,
  removeFavourite as removeFavouriteApi,
} from '../services/favouritesService';
import type { FavouriteDish } from '../types/favourite';

export function useFavourites() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.favourites.list,
    queryFn: async () => unwrapResult(await fetchFavouriteDishes()),
  });

  const items = query.data ?? [];
  const error = query.error ? toApiError(query.error).message : '';

  const removeMutation = useMutation({
    mutationFn: async (menuItemId: string) =>
      unwrapResult(await removeFavouriteApi(menuItemId)),
    onMutate: async menuItemId => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favourites.list });
      const previous = queryClient.getQueryData<FavouriteDish[]>(
        queryKeys.favourites.list,
      );
      queryClient.setQueryData<FavouriteDish[]>(
        queryKeys.favourites.list,
        current => (current ?? []).filter(item => item.menuItemId !== menuItemId),
      );
      return { previous };
    },
    onError: (err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.favourites.list, context.previous);
      }
      showToast({
        title: 'Favourites',
        message: toApiError(err).message,
        variant: 'error',
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.favourites.list,
      });
    },
  });

  const refresh = useCallback(async () => {
    await queryClient.refetchQueries({ queryKey: queryKeys.favourites.list });
  }, [queryClient]);

  const removeFavourite = useCallback(
    async (menuItemId: string) => {
      await removeMutation.mutateAsync(menuItemId);
    },
    [removeMutation],
  );

  const isEmpty = useMemo(
    () => !query.isPending && items.length === 0 && !error,
    [error, items.length, query.isPending],
  );

  return {
    items,
    isEmpty,
    loading: query.isPending && !query.data,
    refreshing: query.isFetching && !!query.data,
    error,
    refresh,
    removeFavourite,
  };
}
