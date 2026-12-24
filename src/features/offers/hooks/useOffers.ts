import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import { getPromoOffers } from '../services/offersService';

type OffersStatus = 'loading' | 'success' | 'empty' | 'error';

export function useOffers() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.offers.list,
    queryFn: async () => unwrapResult(await getPromoOffers()),
  });

  const offers = query.data ?? [];
  const error = query.error ? toApiError(query.error) : null;

  let status: OffersStatus;
  if (query.isPending && !query.data) {
    status = 'loading';
  } else if (error && !query.data) {
    status = 'error';
  } else if (offers.length === 0) {
    status = 'empty';
  } else {
    status = 'success';
  }

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      await queryClient.refetchQueries({ queryKey: queryKeys.offers.list });
    },
    [queryClient],
  );

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  return {
    offers,
    status,
    error,
    refresh,
    retry,
  };
}
