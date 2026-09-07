import type { Result } from '@/types';
import { MOCK_PROMO_OFFERS, type PromoOffer } from '../constants/mockOffers';

export function getPromoOffers(): Result<PromoOffer[]> {
  return { success: true, data: MOCK_PROMO_OFFERS };
}
