import { useCallback, useMemo, useState } from 'react';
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
    feed.cuisines.length === 0 &&
    feed.popularDishes.length === 0 &&
    feed.bestSellers.length === 0
  );
}

export function useHomeFeed() {
  const [requestId, setRequestId] = useState(0);

  const state = useMemo<HomeFeedState>(() => {
    const result = getHomeFeed();

    if (!result.success) {
      return { status: 'error', data: null, error: result.error };
    }

    if (isFeedEmpty(result.data)) {
      return { status: 'empty', data: result.data, error: null };
    }

    return { status: 'success', data: result.data, error: null };
  }, [requestId]);

  const retry = useCallback(() => {
    setRequestId(id => id + 1);
  }, []);

  return { ...state, retry };
}
