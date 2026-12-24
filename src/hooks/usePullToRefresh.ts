import { useCallback, useRef, useState } from 'react';

/**
 * Local refreshing spinner for pull-to-refresh without forcing full-screen loading.
 */
export function usePullToRefresh(
  refreshFn: () => void | Promise<void>,
): {
  refreshing: boolean;
  onRefresh: () => Promise<void>;
} {
  const [refreshing, setRefreshing] = useState(false);
  const inFlight = useRef(false);

  const onRefresh = useCallback(async () => {
    if (inFlight.current) {
      return;
    }
    inFlight.current = true;
    setRefreshing(true);
    try {
      await refreshFn();
    } finally {
      inFlight.current = false;
      setRefreshing(false);
    }
  }, [refreshFn]);

  return { refreshing, onRefresh };
}
