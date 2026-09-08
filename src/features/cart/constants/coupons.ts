import { parseMoney } from '@/features/catalog/mappers/menuMappers';
import type { ApiPromotion } from '@/features/catalog/types/api';

export interface CartCoupon {
  id: string;
  code: string;
  discount: number;
  minOrder: number;
  title: string;
}

/** Fallback if offers API is empty / unreachable (apply still validated by API). */
export const KNOWN_CART_COUPONS: CartCoupon[] = [
  {
    id: 'welcome10',
    code: 'WELCOME10',
    discount: 0,
    minOrder: 0,
    title: 'WELCOME10',
  },
];

export function mapPromotionsToCartCoupons(
  promotions: ApiPromotion[],
): CartCoupon[] {
  const coupons: CartCoupon[] = [];

  for (const promotion of promotions) {
    const codes =
      promotion.coupons?.filter(c => c.code && c.isActive !== false) ?? [];
    const minOrder = parseMoney(promotion.minimumOrderAmount);
    const discount = parseMoney(promotion.discountValue);

    if (codes.length === 0) {
      continue;
    }

    for (const coupon of codes) {
      coupons.push({
        id: coupon.id || `${promotion.id}:${coupon.code}`,
        code: coupon.code,
        discount,
        minOrder,
        title: promotion.name?.trim() || coupon.code,
      });
    }
  }

  return coupons;
}
