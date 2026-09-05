import { useMemo } from 'react';
import { searchDishes } from '@/features/catalog/services/catalogService';
import type { DishSummary } from '@/features/catalog/types/dish';

type SearchResultsState =
  | { status: 'initial'; data: DishSummary[] }
  | { status: 'success'; data: DishSummary[] }
  | { status: 'empty'; data: DishSummary[] };

export function useSearchResults(query: string): SearchResultsState {
  return useMemo(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return { status: 'initial', data: [] };
    }

    const result = searchDishes(trimmedQuery);

    if (!result.success) {
      return { status: 'empty', data: [] };
    }

    if (result.data.length === 0) {
      return { status: 'empty', data: [] };
    }

    return { status: 'success', data: result.data };
  }, [query]);
}
