import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { getPromoOffers } from '../services/offersService';

export function useOffers() {
  const [promoCode, setPromoCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const offers = useMemo(() => {
    const result = getPromoOffers();
    return result.success ? result.data : [];
  }, []);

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
    applyCode,
    copyCode,
  };
}
