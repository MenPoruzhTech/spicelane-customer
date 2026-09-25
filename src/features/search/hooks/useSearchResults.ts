import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/types';
import { searchDishes } from '@/features/catalog/services/catalogService';
import type { DishSummary } from '@/features/catalog/types/dish';

type SearchResultsState =
  | { status: 'initial'; data: DishSummary[]; error: null }
  | { status: 'loading'; data: DishSummary[]; error: null }
  | { status: 'success'; data: DishSummary[]; error: null }
  | { status: 'empty'; data: DishSummary[]; error: null }
  | { status: 'error'; data: DishSummary[]; error: ApiError };

export function useSearchResults(query: string) {
  const [state, setState] = useState<SearchResultsState>({
    status: 'initial',
    data: [],
    error: null,
  });

  const refresh = useCallback(
    async (options?: { silent?: boolean }) => {
      const trimmedQuery = query.trim();
      if (!trimmedQuery) {
        setState({ status: 'initial', data: [], error: null });
        return;
      }

      if (!options?.silent) {
        setState(prev => ({
          status: 'loading',
          data: prev.data,
          error: null,
        }));
      }

      const result = await searchDishes(trimmedQuery);
      if (!result.success) {
        setState({ status: 'error', data: [], error: result.error });
        return;
      }

      if (result.data.length === 0) {
        setState({ status: 'empty', data: [], error: null });
        return;
      }

      setState({ status: 'success', data: result.data, error: null });
    },
    [query],
  );

  useEffect(() => {
    const trimmedQuery = query.trim();
    let cancelled = false;
    let handle: ReturnType<typeof setTimeout> | undefined;

    if (!trimmedQuery) {
      setState({ status: 'initial', data: [], error: null });
      return;
    }

    setState(prev => ({
      status: 'loading',
      data: prev.data,
      error: null,
    }));

    handle = setTimeout(() => {
      void (async () => {
        const result = await searchDishes(trimmedQuery);
        if (cancelled) {
          return;
        }

        if (!result.success) {
          setState({ status: 'error', data: [], error: result.error });
          return;
        }

        if (result.data.length === 0) {
          setState({ status: 'empty', data: [], error: null });
          return;
        }

        setState({ status: 'success', data: result.data, error: null });
      })();
    }, 250);

    return () => {
      cancelled = true;
      if (handle) {
        clearTimeout(handle);
      }
    };
  }, [query]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh, retry };
}
