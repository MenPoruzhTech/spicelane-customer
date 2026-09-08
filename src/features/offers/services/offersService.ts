import type { Result } from '@/types';
import { fetchOffers } from '@/features/catalog/services/catalogApi';
import { mapPromotionToPromoOffer } from '@/features/catalog/mappers/menuMappers';
import type { PromoOffer } from '../constants/mockOffers';

export async function getPromoOffers(): Promise<Result<PromoOffer[]>> {
  const result = await fetchOffers(20);
  if (!result.success) {
    return result;
  }

  const offers = result.data
    .map((promotion, index) => mapPromotionToPromoOffer(promotion, index))
    .filter((offer): offer is PromoOffer => offer !== null);

  return { success: true, data: offers };
}
