import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import { searchDishes } from '@/features/catalog/services/catalogService';
import type { DishSummary } from '@/features/catalog/types/dish';
import type { ApiError } from '@/types';

type SearchResultsState =
  | { status: 'initial'; data: DishSummary[]; error: null }
  | { status: 'loading'; data: DishSummary[]; error: null }
  | { status: 'success'; data: DishSummary[]; error: null }
  | { status: 'empty'; data: DishSummary[]; error: null }
  | { status: 'error'; data: DishSummary[]; error: ApiError };

export function useSearchResults(query: string) {
  const queryClient = useQueryClient();
  const trimmedQuery = query.trim();
  const [debouncedQuery, setDebouncedQuery] = useState(trimmedQuery);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(trimmedQuery), 250);
    return () => clearTimeout(handle);
  }, [trimmedQuery]);

  const enabled = debouncedQuery.length > 0;
  const active = useQuery({
    queryKey: queryKeys.search.dishes(debouncedQuery),
    queryFn: async () => unwrapResult(await searchDishes(debouncedQuery)),
    enabled,
    placeholderData: previous => previous,
  });

  const data = active.data ?? [];
  const apiError = active.error ? toApiError(active.error) : null;
  const waitingDebounce =
    trimmedQuery.length > 0 && trimmedQuery !== debouncedQuery;

  let state: SearchResultsState;
  if (!trimmedQuery) {
    state = { status: 'initial', data: [], error: null };
  } else if ((waitingDebounce || active.isPending) && data.length === 0) {
    state = { status: 'loading', data: [], error: null };
  } else if (apiError && data.length === 0) {
    state = { status: 'error', data: [], error: apiError };
  } else if (active.isSuccess && data.length === 0) {
    state = { status: 'empty', data: [], error: null };
  } else if (data.length > 0) {
    state = { status: 'success', data, error: null };
  } else {
    state = { status: 'loading', data: [], error: null };
  }

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      if (!debouncedQuery) {
        return;
      }
      await queryClient.refetchQueries({
        queryKey: queryKeys.search.dishes(debouncedQuery),
      });
    },
    [debouncedQuery, queryClient],
  );

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh, retry };
}
