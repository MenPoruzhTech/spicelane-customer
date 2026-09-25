import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import type { ApiError } from '@/types';
import { getPromoOffers } from '../services/offersService';
import type { PromoOffer } from '../types/offer';

type OffersStatus = 'loading' | 'success' | 'empty' | 'error';

export function useOffers() {
  const [promoCode, setPromoCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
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

  const applyCode = useCallback(() => {
    const normalized = promoCode.trim().toUpperCase();
    if (!normalized) {
      Alert.alert('Promo Code', 'Enter a promo code to apply.');
      return;
    }

    const match = offers.find(offer => offer.code === normalized);
    if (!match) {
      Alert.alert('Invalid Code', 'This promo code is not available.');
      return;
    }

    setAppliedCode(match.code);
    Alert.alert('Applied', `${match.code} applied successfully.`);
  }, [offers, promoCode]);

  const copyCode = useCallback((code: string) => {
    setPromoCode(code);
    Alert.alert('Copied', `${code} is ready to apply.`);
  }, []);

  return {
    promoCode,
    setPromoCode,
    appliedCode,
    offers,
    status,
    error,
    refresh,
    retry,
    applyCode,
    copyCode,
  };
}
