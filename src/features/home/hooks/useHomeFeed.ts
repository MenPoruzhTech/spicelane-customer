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
  const [requestId, setRequestId] = useState(0);
  const [state, setState] = useState<HomeFeedState>({
    status: 'loading',
    data: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    setState({ status: 'loading', data: null, error: null });

    (async () => {
      const result = await getHomeFeed();
      if (cancelled) {
        return;
      }

      if (!result.success) {
        setState({ status: 'error', data: null, error: result.error });
        return;
      }

      if (isFeedEmpty(result.data)) {
        setState({ status: 'empty', data: result.data, error: null });
        return;
      }

      setState({ status: 'success', data: result.data, error: null });
    })();

    return () => {
      cancelled = true;
    };
  }, [requestId]);

  const retry = useCallback(() => {
    setRequestId(id => id + 1);
  }, []);

  return { ...state, retry };
}
