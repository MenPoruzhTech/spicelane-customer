import { searchDishes } from '@/features/catalog/services/catalogService';
import { calculateCartSummary } from '@/features/cart/utils/cartCalculations';
import type { CartLineItem } from '@/features/cart/types/cart';

describe('searchDishes', () => {
  it('returns biryani dishes when searching for biryani', () => {
    const result = searchDishes('biryani');

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    expect(result.data.length).toBeGreaterThanOrEqual(3);
    result.data.forEach(dish => {
      const searchable = [dish.name, dish.description, ...dish.categories]
        .join(' ')
        .toLowerCase();
      expect(searchable).toContain('biryani');
    });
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
