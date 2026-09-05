import { getDietaryLabel } from '@/features/home/utils/dietary';
import { getHomeFeed } from '@/features/home/services/homeService';

describe('getHomeFeed', () => {
  it('returns a successful home catalog with the sections from the approved design', () => {
    const result = getHomeFeed();

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    expect(result.data.location.label).toBeTruthy();
    expect(result.data.location.address).toBeTruthy();
    expect(result.data.offer.title).toBeTruthy();
    expect(result.data.offer.headline).toBeTruthy();
    expect(result.data.cuisines.length).toBeGreaterThanOrEqual(4);
    expect(result.data.popularDishes.length).toBeGreaterThanOrEqual(2);
    expect(result.data.bestSellers.length).toBeGreaterThanOrEqual(2);
  });

  it('keeps dish prices as numbers for display formatting', () => {
    const result = getHomeFeed();

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    const dishes = [...result.data.popularDishes, ...result.data.bestSellers];

    dishes.forEach(dish => {
      expect(typeof dish.price).toBe('number');
      expect(dish.price).toBeGreaterThan(0);
      expect(dish.name).toBeTruthy();
      expect(dish.diet === 'veg' || dish.diet === 'nonveg').toBe(true);
    });
  });
});

describe('getDietaryLabel', () => {
  it('does not communicate diet through color alone', () => {
    expect(getDietaryLabel('veg')).toBe('Vegetarian');
    expect(getDietaryLabel('nonveg')).toBe('Non-vegetarian');
  });
});
