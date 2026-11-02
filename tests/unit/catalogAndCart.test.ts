import { calculateCartSummary } from '@/features/cart/utils/cartCalculations';
import {
  mapPromotionToPromoOffer,
  resolveOfferPrice,
} from '@/features/catalog/mappers/menuMappers';
import type { CartLineItem } from '@/features/cart/types/cart';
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

describe('resolveOfferPrice', () => {
  it('returns sale price when discountApplyAmount is below list price', () => {
    expect(resolveOfferPrice(279, 251.1)).toBe(251.1);
  });

  it('returns undefined when no discount or empty string', () => {
    expect(resolveOfferPrice(279, '')).toBeUndefined();
    expect(resolveOfferPrice(279, 279)).toBeUndefined();
  });
});

describe('mapPromotionToPromoOffer', () => {
  it('maps food promo without requiring a code', () => {
    const offer = mapPromotionToPromoOffer(
      {
        id: 'p1',
        name: 'Welcome 10%',
        description: '10% off selected dishes',
        discountApply: 'FOOD',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        startAt: '2026-09-01T00:00:00.000Z',
        endAt: '2026-12-31T00:00:00.000Z',
      },
      0,
    );

    expect(offer).not.toBeNull();
    expect(offer?.discountLabel).toBe('10% off');
    expect(offer?.scopeLabel).toContain('dishes');
    expect(offer?.dateRangeLabel).toContain('–');
  });

  it('skips inactive promotions', () => {
    expect(
      mapPromotionToPromoOffer(
        {
          id: 'p1',
          name: 'Old',
          isActive: false,
          discountType: 'FIXED',
          discountValue: 50,
        },
        0,
      ),
    ).toBeNull();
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
        available: true,
      },
    ];

    const summary = calculateCartSummary(items);

    expect(summary.itemCount).toBe(2);
    expect(summary.itemTotal).toBeCloseTo(18.98);
    expect(summary.handlingFee).toBe(20);
    expect(summary.deliveryFee).toBe(29);
    expect(summary.discount).toBe(0);
    expect(summary.grandTotal).toBeGreaterThan(summary.itemTotal);
  });

  it('applies auto food discount to checkout totals', () => {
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
        offerUnitPrice: 179,
        quantity: 3,
        available: true,
      },
    ];
    const summary = calculateCartSummary(items, 60);

    expect(summary.discount).toBe(60);
    expect(summary.grandTotal).toBeLessThan(
      calculateCartSummary(items).grandTotal,
    );
  });
});
