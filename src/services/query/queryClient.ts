import { QueryClient } from '@tanstack/react-query';

/** Aligns with Phase-1 tab TTL — keep UI warm, soft-revalidate after. */
export const QUERY_STALE_TIME_MS = 45_000;
export const QUERY_GC_TIME_MS = 5 * 60_000;

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        gcTime: QUERY_GC_TIME_MS,
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
