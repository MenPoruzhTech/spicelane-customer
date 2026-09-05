import { images } from '@/assets';
import type { DishSummary, FoodDetail } from '../types/dish';

const DEFAULT_PORTIONS = [
  { id: 'regular', label: 'Regular', priceModifier: 0, isDefault: true },
  {
    id: 'large-meal',
    label: 'Large Meal (Fries & Drink)',
    priceModifier: 4.5,
  },
] as const;

const DEFAULT_ADDONS = [
  { id: 'extra-cheese', label: 'Extra Cheese', price: 1 },
  { id: 'extra-jalapenos', label: 'Extra Jalapenos', price: 0.75 },
  { id: 'spicy-mayo', label: 'Side of Spicy Mayo', price: 1.25 },
] as const;

function createDetail(
  dish: DishSummary,
  longDescription: string,
  ratingCount: number,
): FoodDetail {
  return {
    ...dish,
    longDescription,
    ratingCount,
    portions: DEFAULT_PORTIONS.map(portion => ({ ...portion })),
    addons: DEFAULT_ADDONS.map(addon => ({ ...addon })),
  };
}

export const MOCK_DISHES: DishSummary[] = [
  {
    id: 'molten-lava-cake',
    name: 'Molten Lava Cake',
    description: 'Warm chocolate cake with a gooey centre.',
    price: 6.99,
    rating: 4.8,
    diet: 'veg',
    image: images.onboardingHero3,
    categories: ['Desserts', 'Bakery'],
  },
  {
    id: 'butter-chicken',
    name: 'Butter Chicken',
    description: 'Creamy tomato gravy with tender chicken.',
    price: 12.99,
    rating: 4.7,
    diet: 'nonveg',
    image: images.onboardingHero2,
    categories: ['Indian', 'Curry'],
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    description: 'Fragrant basmati rice with mixed vegetables.',
    price: 9.49,
    rating: 4.6,
    diet: 'veg',
    image: images.onboardingHero1,
    categories: ['Biryani', 'Indian'],
  },
  {
    id: 'classic-margherita',
    name: 'Classic Margherita',
    description: 'Tomato, mozzarella and basil.',
    price: 14.99,
    diet: 'veg',
    image: images.onboardingHero3,
    categories: ['Pizza', 'Italian'],
  },
  {
    id: 'chicken-burger',
    name: 'Chicken Burger',
    description: 'Crispy chicken fillet with house sauce.',
    price: 11.49,
    diet: 'nonveg',
    image: images.onboardingHero1,
    categories: ['Burgers', 'American'],
  },
  {
    id: 'sushi-platter',
    name: 'Sushi Platter',
    description: "Chef's selection of fresh rolls.",
    price: 18.99,
    diet: 'nonveg',
    image: images.onboardingHero2,
    categories: ['Sushi', 'Japanese'],
  },
  {
    id: 'hyderabadi-chicken-biryani',
    name: 'Hyderabadi Chicken Biryani',
    description: 'Slow-cooked dum biryani with saffron rice.',
    price: 13.99,
    rating: 4.9,
    diet: 'nonveg',
    image: images.onboardingHero2,
    categories: ['Biryani', 'Indian'],
  },
  {
    id: 'paneer-tikka-biryani',
    name: 'Paneer Tikka Biryani',
    description: 'Smoky paneer tikka layered with spiced rice.',
    price: 11.99,
    rating: 4.7,
    diet: 'veg',
    image: images.onboardingHero1,
    categories: ['Biryani', 'Indian'],
  },
  {
    id: 'mutton-biryani',
    name: 'Mutton Biryani',
    description: 'Tender mutton pieces with aromatic basmati.',
    price: 15.49,
    rating: 4.8,
    diet: 'nonveg',
    image: images.onboardingHero2,
    categories: ['Biryani', 'Indian'],
  },
  {
    id: 'egg-biryani',
    name: 'Egg Biryani',
    description: 'Spiced rice topped with masala boiled eggs.',
    price: 8.99,
    rating: 4.5,
    diet: 'nonveg',
    image: images.onboardingHero3,
    categories: ['Biryani', 'Indian'],
  },
  {
    id: 'spicy-inferno-burger',
    name: 'Spicy Inferno Burger',
    description: 'Double patty burger with ghost pepper sauce.',
    price: 14.99,
    rating: 4.8,
    diet: 'nonveg',
    image: images.onboardingHero1,
    categories: ['Burgers', 'American', 'Fast Food'],
  },
  {
    id: 'paneer-tikka-masala',
    name: 'Paneer Tikka Masala',
    description: 'Spicy and tangy cottage cheese curry.',
    price: 14.99,
    diet: 'veg',
    image: images.onboardingHero3,
    categories: ['Indian', 'Curry'],
  },
];

const FOOD_DETAIL_COPY: Record<
  string,
  { longDescription: string; ratingCount: number }
> = {
  'spicy-inferno-burger': {
    longDescription:
      'A fiery double beef patty stacked with ghost pepper sauce, jalapenos, pepper jack cheese, and crispy onion rings on a toasted brioche bun. Warning: extremely hot!',
    ratingCount: 1200,
  },
  'veg-biryani': {
    longDescription:
      'Long-grain basmati rice cooked with seasonal vegetables, whole spices, and fried onions. Served with raita on the side.',
    ratingCount: 860,
  },
  'hyderabadi-chicken-biryani': {
    longDescription:
      'Authentic dum-style biryani with marinated chicken, saffron milk, and caramelized onions sealed and slow cooked.',
    ratingCount: 2100,
  },
  'paneer-tikka-biryani': {
    longDescription:
      'Char-grilled paneer tikka layered with fragrant rice, mint, and fried onions for a smoky vegetarian biryani.',
    ratingCount: 940,
  },
  'mutton-biryani': {
    longDescription:
      'Succulent mutton pieces slow-braised with whole spices and finished in sealed dum biryani style.',
    ratingCount: 1500,
  },
  'egg-biryani': {
    longDescription:
      'Comfort-style biryani with masala eggs, curry leaves, and short-grain basmati tossed in house spice blend.',
    ratingCount: 620,
  },
};

export const MOCK_FOOD_DETAILS: Record<string, FoodDetail> =
  Object.fromEntries(
    MOCK_DISHES.map(dish => {
      const copy = FOOD_DETAIL_COPY[dish.id] ?? {
        longDescription: dish.description,
        ratingCount: 480,
      };
      return [dish.id, createDetail(dish, copy.longDescription, copy.ratingCount)];
    }),
  );
