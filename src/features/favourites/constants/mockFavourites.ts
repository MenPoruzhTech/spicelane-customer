import { images } from '@/assets';
import type { DietaryType } from '@/features/catalog/types/dish';
import type { ImageSourcePropType } from 'react-native';

export interface FavouriteDish {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviewCountLabel: string;
  prepTimeMinutes: number;
  diet: DietaryType;
  image: ImageSourcePropType;
}

export const MOCK_FAVOURITES: FavouriteDish[] = [
  {
    id: 'spicy-paneer-burger',
    name: 'Spicy Paneer Burger',
    description: 'Crispy paneer patty with spicy sauce',
    price: 8.5,
    rating: 4.5,
    reviewCountLabel: '(120+)',
    prepTimeMinutes: 20,
    diet: 'veg',
    image: images.onboardingHero1,
  },
  {
    id: 'hyderabadi-chicken-biryani',
    name: 'Chicken Biryani',
    description: 'Aromatic basmati rice with tender chicken',
    price: 15,
    rating: 4.8,
    reviewCountLabel: '(250+)',
    prepTimeMinutes: 35,
    diet: 'nonveg',
    image: images.onboardingHero2,
  },
  {
    id: 'classic-margherita',
    name: 'Farmhouse Pizza',
    description: 'Loaded veggies with mozzarella',
    price: 12.99,
    rating: 4.7,
    reviewCountLabel: '(180+)',
    prepTimeMinutes: 30,
    diet: 'veg',
    image: images.onboardingHero3,
  },
  {
    id: 'aloo-tikki-wrap',
    name: 'Aloo Tikki Wrap',
    description: 'Crispy potato tikki in soft wrap',
    price: 6.5,
    rating: 4.3,
    reviewCountLabel: '(90+)',
    prepTimeMinutes: 15,
    diet: 'veg',
    image: images.onboardingHero1,
  },
  {
    id: 'veg-cheese-sandwich',
    name: 'Veg Cheese Sandwich',
    description: 'Grilled veggies with melted cheese',
    price: 5.99,
    rating: 4.4,
    reviewCountLabel: '(70+)',
    prepTimeMinutes: 10,
    diet: 'veg',
    image: images.onboardingHero3,
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    description: 'Crispy dosa with potato masala',
    price: 9,
    rating: 4.9,
    reviewCountLabel: '(300+)',
    prepTimeMinutes: 25,
    diet: 'veg',
    image: images.onboardingHero2,
  },
  {
    id: 'cold-coffee',
    name: 'Cold Coffee',
    description: 'Chilled creamy coffee shake',
    price: 4.5,
    rating: 4.6,
    reviewCountLabel: '(140+)',
    prepTimeMinutes: 5,
    diet: 'veg',
    image: images.onboardingHero1,
  },
];
