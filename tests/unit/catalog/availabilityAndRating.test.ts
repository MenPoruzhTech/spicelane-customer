import {
  mapMenuItemToDishSummary,
  mapMenuItemToFoodDetail,
  mapMenuItemToHomeDish,
} from '@/features/catalog/mappers/menuMappers';
import type { ApiMenuItem } from '@/features/catalog/types/api';
import { mapApiCartToLines } from '@/features/cart/mappers/cartMappers';
import type { ApiCart } from '@/features/cart/types/api';

const baseItem: ApiMenuItem = {
  id: 'mit-1',
  name: 'Butter Chicken',
  description: 'Creamy tomato gravy',
  imageUrl: 'https://cdn.example.com/butter.jpg',
  price: '12.50',
  isVeg: false,
};

describe('menu availability and ratings', () => {
  it('maps available=false and ratingAvg/reviewCount onto home dish', () => {
    const dish = mapMenuItemToHomeDish({
      ...baseItem,
      available: false,
      isAvailable: true,
      ratingAvg: 4.3,
      reviewCount: 12,
    });
    expect(dish.available).toBe(false);
    expect(dish.rating).toBe(4.3);
    expect(dish.reviewCount).toBe(12);
  });

  it('treats missing available as in stock when isAvailable is not false', () => {
    const dish = mapMenuItemToHomeDish(baseItem);
    expect(dish.available).toBe(true);
    expect(dish.rating).toBeUndefined();
  });

  it('maps rating onto dish summary and food detail ratingCount', () => {
    const summary = mapMenuItemToDishSummary({
      ...baseItem,
      available: true,
      ratingAvg: 4.7,
      reviewCount: 42,
    });
    expect(summary.available).toBe(true);
    expect(summary.rating).toBe(4.7);
    expect(summary.reviewCount).toBe(42);

    const detail = mapMenuItemToFoodDetail({
      ...baseItem,
      ratingAvg: 4.7,
      reviewCount: 42,
    });
    expect(detail.rating).toBe(4.7);
    expect(detail.ratingCount).toBe(42);
  });
});

describe('cart line availability and expiry', () => {
  it('maps available, expiresAt, and cart warnings from ApiCart', () => {
    const cart: ApiCart = {
      id: 'cart-1',
      customerId: 'cust-1',
      cartTtlHours: 24,
      warnings: ['Butter Chicken is out of stock'],
      items: [
        {
          id: 'line-1',
          menuItemId: 'mit-1',
          quantity: 1,
          unitPrice: '12.50',
          lineTotal: '12.50',
          available: false,
          createdAt: '2026-10-14T10:00:00.000Z',
          expiresAt: '2026-10-15T10:00:00.000Z',
          menuItem: { id: 'mit-1', name: 'Butter Chicken', isVeg: false },
        },
      ],
      pricing: {
        subtotal: '12.50',
        discount: '0',
        deliveryFee: '0',
        total: '12.50',
      },
    };

    const lines = mapApiCartToLines(cart);
    expect(lines[0].available).toBe(false);
    expect(lines[0].expiresAt).toBe('2026-10-15T10:00:00.000Z');
  });
});
