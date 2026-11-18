import {
  mapCartPricingToSummary,
  mapCartSummaryToCheckoutSummary,
  mapCheckoutPricingToSummary,
} from '@/features/cart/mappers/cartMappers';
import {
  mapPromotionToPromoOffer,
  resolveOfferPrice,
} from '@/features/catalog/mappers/menuMappers';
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

describe('cart pricing mappers', () => {
  it('maps server cart pricing to authoritative summary', () => {
    const summary = mapCartPricingToSummary({
      id: 'cart-1',
      customerId: 'cust-1',
      items: [
        {
          id: 'line-1',
          menuItemId: 'dish-1',
          quantity: 2,
          unitPrice: 150,
          lineTotal: 300,
        },
      ],
      pricing: {
        subtotal: 300,
        discount: 30,
        deliveryFee: 0,
        total: 270,
      },
    });

    expect(summary.itemCount).toBe(2);
    expect(summary.itemTotal).toBe(300);
    expect(summary.discount).toBe(30);
    expect(summary.grandTotal).toBe(270);
  });

  it('maps cart summary to checkout summary with hasDeliveryAddress indicator', () => {
    const cartSummary = {
      itemCount: 2,
      itemTotal: 300,
      discount: 30,
      deliveryFee: 0,
      taxes: 0,
      grandTotal: 270,
    };

    const checkoutSummaryNoAddress = mapCartSummaryToCheckoutSummary(
      cartSummary,
      false,
    );
    expect(checkoutSummaryNoAddress.hasDeliveryAddress).toBe(false);
    expect(checkoutSummaryNoAddress.finalTotal).toBe(270);
    expect(checkoutSummaryNoAddress.itemTotal).toBe(300);

    const checkoutSummaryWithAddress = mapCheckoutPricingToSummary(
      {
        subtotal: 300,
        discount: 30,
        deliveryFee: 40,
        tax: 15,
        tip: 10,
        total: 335,
      },
      2,
    );
    expect(checkoutSummaryWithAddress.hasDeliveryAddress).toBe(true);
    expect(checkoutSummaryWithAddress.deliveryFee).toBe(40);
    expect(checkoutSummaryWithAddress.taxes).toBe(15);
    expect(checkoutSummaryWithAddress.finalTotal).toBe(335);
  });
});
