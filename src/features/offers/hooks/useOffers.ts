import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/types';
import { getPromoOffers } from '../services/offersService';
import type { PromoOffer } from '../types/offer';

type OffersStatus = 'loading' | 'success' | 'empty' | 'error';

export function useOffers() {
  const [offers, setOffers] = useState<PromoOffer[]>([]);
  const [status, setStatus] = useState<OffersStatus>('loading');
  const [error, setError] = useState<ApiError | null>(null);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setStatus('loading');
    }
    setError(null);

    const result = await getPromoOffers();
    if (!result.success) {
      setStatus('error');
      setError(result.error);
      setOffers([]);
      return;
    }

    setOffers(result.data);
    setStatus(result.data.length === 0 ? 'empty' : 'success');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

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
