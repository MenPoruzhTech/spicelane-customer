import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import { getHomeFeed } from '../services/homeService';
import type { HomeFeed } from '../types/home';

function isFeedEmpty(feed: HomeFeed): boolean {
  return (
    feed.popularDishes.length === 0 && feed.bestSellers.length === 0
  );
}

export function useHomeFeed() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.home.feed,
    queryFn: async () => unwrapResult(await getHomeFeed()),
  });

  const data = query.data ?? null;
  const error = query.error ? toApiError(query.error) : null;

  let status: 'loading' | 'success' | 'empty' | 'error';
  if (query.isPending && !data) {
    status = 'loading';
  } else if (error && !data) {
    status = 'error';
  } else if (data && isFeedEmpty(data)) {
    status = 'empty';
  } else if (data) {
    status = 'success';
  } else {
    status = 'loading';
  }

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      await queryClient.refetchQueries({ queryKey: queryKeys.home.feed });
    },
    [queryClient],
  );

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return {
    status,
    data,
    error,
    refresh,
    retry,
  };
}
