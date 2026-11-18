import { getDietaryLabel } from '@/features/home/utils/dietary';
import {
  mapMenuItemToFoodDetail,
  mapMenuItemToHomeDish,
  parseMoney,
} from '@/features/catalog/mappers/menuMappers';
import type { ApiMenuItem } from '@/features/catalog/types/api';

const sampleItem: ApiMenuItem = {
  id: 'mit-1',
  name: 'Butter Chicken',
  description: 'Creamy tomato gravy',
  imageUrl: 'https://cdn.example.com/butter.jpg',
  price: '12.50',
  isVeg: false,
  category: { id: 'c1', name: 'Mains' },
  variants: [
    { id: 'v1', name: 'Regular', price: '12.50' },
    { id: 'v2', name: 'Large', price: '15.00' },
  ],
  addons: [{ id: 'a1', name: 'Extra gravy', price: '2.00' }],
};

describe('menuMappers', () => {
  it('parses decimal money strings', () => {
    expect(parseMoney('12.50')).toBe(12.5);
    expect(parseMoney(10)).toBe(10);
  });

  it('maps menu items to home dishes', () => {
    const dish = mapMenuItemToHomeDish(sampleItem);
    expect(dish.id).toBe('mit-1');
    expect(dish.price).toBe(12.5);
    expect(dish.diet).toBe('nonveg');
    expect(dish.image).toEqual({ uri: 'https://cdn.example.com/butter.jpg' });
  });

  it('maps variants to portion price modifiers relative to base price', () => {
    const detail = mapMenuItemToFoodDetail(sampleItem);
    expect(detail.portions[0].price).toBe(12.5);
    expect(detail.portions[0].priceModifier).toBe(0);
    expect(detail.portions[1].price).toBe(15);
    expect(detail.portions[1].priceModifier).toBe(2.5);
    expect(detail.addons[0].price).toBe(2);
    expect(detail.categories).toEqual(['Mains']);
  });

  it('maps null base Regular variant id to a stable synthetic portion id', () => {
    const detail = mapMenuItemToFoodDetail({
      ...sampleItem,
      variants: [
        { id: null, name: 'Regular', price: '12.50' },
        { id: 'v2', name: 'Large', price: '15.00' },
      ],
    });

    expect(detail.portions[0].id).toBe('mit-1-regular');
    expect(detail.portions[1].id).toBe('v2');
  });
});

describe('getDietaryLabel', () => {
  it('does not communicate diet through color alone', () => {
    expect(getDietaryLabel('veg')).toBe('Vegetarian');
    expect(getDietaryLabel('nonveg')).toBe('Non-vegetarian');
  });
});
