import { calculateCartSummary } from '@/features/cart/utils/cartCalculations';
import { mapPromotionsToCartCoupons } from '@/features/cart/constants/coupons';
import { mapPromotionToPromoOffer } from '@/features/catalog/mappers/menuMappers';
import type { CartLineItem } from '@/features/cart/types/cart';
import type { ApiPromotion } from '@/features/catalog/types/api';
import { formatOfferDateRange } from '@/utils/formatDate';

describe('formatOfferDateRange', () => {
  it('formats start and end when both exist', () => {
    const label = formatOfferDateRange(
      '2026-09-01T00:00:00.000Z',
      '2026-12-31T00:00:00.000Z',
    );
    expect(label).toContain('–');
  });

  it('returns undefined when neither date exists', () => {
    expect(formatOfferDateRange(undefined, null)).toBeUndefined();
  });
});

describe('mapPromotionsToCartCoupons', () => {
  it('maps server promotions that expose code on the root', () => {
    const promotions: ApiPromotion[] = [
      {
        id: 'p1',
        name: 'Welcome 10%',
        code: 'WELCOME10',
        discountValue: 10,
        minimumOrderAmount: 199,
      },
      {
        id: 'p2',
        name: 'Flat 50',
        code: 'FLAT50',
        discountValue: 50,
        minimumOrderAmount: 299,
      },
    ];

    const coupons = mapPromotionsToCartCoupons(promotions);

    expect(coupons).toHaveLength(2);
    expect(coupons.map(c => c.code)).toEqual(['WELCOME10', 'FLAT50']);
    expect(coupons[0].minOrder).toBe(199);
  });

  it('skips inactive promotions', () => {
    const promotions: ApiPromotion[] = [
      {
        id: 'p1',
        name: 'Old',
        code: 'OLD',
        isActive: false,
      },
    ];
    expect(mapPromotionsToCartCoupons(promotions)).toHaveLength(0);
  });
});

describe('mapPromotionToPromoOffer', () => {
  it('uses root promotion code for Offers screen', () => {
    const offer = mapPromotionToPromoOffer(
      {
        id: 'p1',
        name: 'Welcome 10%',
        description: '10% off',
        code: 'welcome10',
        minimumOrderAmount: 199,
        startAt: '2026-09-01T00:00:00.000Z',
        endAt: '2026-12-31T00:00:00.000Z',
      },
      0,
    );

    expect(offer).not.toBeNull();
    expect(offer?.code).toBe('WELCOME10');
    expect(offer?.dateRangeLabel).toContain('–');
  });
});

describe('calculateCartSummary', () => {
  it('calculates display totals for cart items', () => {
    const items: CartLineItem[] = [
      {
        lineId: 'line-1',
        dishId: 'veg-biryani',
        name: 'Veg Biryani',
        description: 'Spicy',
        image: 0,
        diet: 'veg',
        portionId: 'regular',
        portionLabel: 'Regular',
        addonIds: [],
        addonLabels: [],
        unitPrice: 9.49,
        quantity: 2,
      },
    ];

    const summary = calculateCartSummary(items);

    expect(summary.itemCount).toBe(2);
    expect(summary.itemTotal).toBeCloseTo(18.98);
    expect(summary.handlingFee).toBe(20);
    expect(summary.deliveryFee).toBe(29);
    expect(summary.couponDiscount).toBe(0);
    expect(summary.grandTotal).toBeGreaterThan(summary.itemTotal);
  });

  it('applies coupon discount to checkout totals', () => {
    const items: CartLineItem[] = [
      {
        lineId: 'line-1',
        dishId: 'paneer-burger',
        name: 'Spicy Paneer Burger',
        description: 'Spicy',
        image: 0,
        diet: 'veg',
        portionId: 'regular',
        portionLabel: 'Regular',
        addonIds: [],
        addonLabels: [],
        unitPrice: 199,
        quantity: 3,
      },
    ];
    const summary = calculateCartSummary(items, 125);

    expect(summary.couponDiscount).toBe(125);
    expect(summary.grandTotal).toBeLessThan(
      calculateCartSummary(items).grandTotal,
    );
  });
});
