import { parseMoney } from '@/features/catalog/mappers/menuMappers';
import type { ApiPromotion } from '@/features/catalog/types/api';
import { formatOfferDateRange } from '@/utils/formatDate';

export interface CartCoupon {
  id: string;
  code: string;
  discount: number;
  minOrder: number;
  title: string;
  /** Present when API sends startAt and/or endAt. */
  dateRangeLabel?: string;
}

function promotionCodes(promotion: ApiPromotion): { id: string; code: string }[] {
  if (promotion.isActive === false) {
    return [];
  }

  const root = promotion.code?.trim();
  if (root) {
    return [{ id: promotion.id, code: root.toUpperCase() }];
  }

  return (
    promotion.coupons
      ?.filter(c => c.code?.trim() && c.isActive !== false)
      .map(c => ({
        id: c.id || `${promotion.id}:${c.code}`,
        code: c.code.trim().toUpperCase(),
      })) ?? []
  );
}

export function mapPromotionsToCartCoupons(
  promotions: ApiPromotion[],
): CartCoupon[] {
  const coupons: CartCoupon[] = [];

  for (const promotion of promotions) {
    const codes = promotionCodes(promotion);
    if (codes.length === 0) {
      continue;
    }

    const minOrder = parseMoney(promotion.minimumOrderAmount);
    const discount = parseMoney(promotion.discountValue);
    const title = promotion.name?.trim() || codes[0].code;
    const dateRangeLabel = formatOfferDateRange(
      promotion.startAt,
      promotion.endAt,
    );

    for (const coupon of codes) {
      coupons.push({
        id: coupon.id,
        code: coupon.code,
        discount,
        minOrder,
        title,
        dateRangeLabel,
      });
    }
  }

  return coupons;
}
