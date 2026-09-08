import { useEffect, useState } from 'react';
import type { ApiError } from '@/types';
import { searchDishes } from '@/features/catalog/services/catalogService';
import type { DishSummary } from '@/features/catalog/types/dish';

type SearchResultsState =
  | { status: 'initial'; data: DishSummary[]; error: null }
  | { status: 'loading'; data: DishSummary[]; error: null }
  | { status: 'success'; data: DishSummary[]; error: null }
  | { status: 'empty'; data: DishSummary[]; error: null }
  | { status: 'error'; data: DishSummary[]; error: ApiError };

export function useSearchResults(query: string): SearchResultsState {
  const [state, setState] = useState<SearchResultsState>({
    status: 'initial',
    data: [],
    error: null,
  });

  useEffect(() => {
    const trimmedQuery = query.trim();
    let cancelled = false;

    if (!trimmedQuery) {
      setState({ status: 'initial', data: [], error: null });
      return;
    }

    setState(prev => ({
      status: 'loading',
      data: prev.data,
      error: null,
    }));

    const handle = setTimeout(() => {
      (async () => {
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
      clearTimeout(handle);
    };
  }, [query]);

  return state;
}
