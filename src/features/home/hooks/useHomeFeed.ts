import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/types';
import { getHomeFeed } from '../services/homeService';
import type { HomeFeed } from '../types/home';

type HomeFeedState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'success'; data: HomeFeed; error: null }
  | { status: 'empty'; data: HomeFeed; error: null }
  | { status: 'error'; data: null; error: ApiError };

function isFeedEmpty(feed: HomeFeed): boolean {
  return (
    feed.popularDishes.length === 0 && feed.bestSellers.length === 0
  );
}

export function useHomeFeed() {
  const [state, setState] = useState<HomeFeedState>({
    status: 'loading',
    data: null,
    error: null,
  });

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setState({ status: 'loading', data: null, error: null });
    }

    const result = await getHomeFeed();

    if (!result.success) {
      if (__DEV__) {
        console.warn('[HomeFeed API] error', {
          code: result.error.code,
          message: result.error.message,
          statusCode: result.error.statusCode,
          details: result.error.details,
        });
      }
      setState({ status: 'error', data: null, error: result.error });
      return;
    }

    if (__DEV__) {
      console.log('[HomeFeed API] success', {
        cuisines: result.data.cuisines.length,
        popularDishes: result.data.popularDishes.length,
        bestSellers: result.data.bestSellers.length,
        offers: result.data.offers.length,
        location: result.data.location,
      });
    }

    if (isFeedEmpty(result.data)) {
      setState({ status: 'empty', data: result.data, error: null });
      return;
    }

    setState({ status: 'success', data: result.data, error: null });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh, retry };
}
