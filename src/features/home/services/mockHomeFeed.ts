import { images } from '@/assets';
import type { HomeFeed } from '../types/home';

export const MOCK_HOME_FEED: HomeFeed = {
  location: {
    label: 'Home',
    address: '42 Wallaby Way',
  },
  cartItemCount: 2,
  offer: {
    id: 'limited-premium',
    tag: 'LIMITED OFFER',
    title: '20% OFF',
    headline: 'On selected premium dishes',
    ctaLabel: 'Order Now',
    image: images.offerBanner1,
  },
  cuisines: [
    { id: 'biryani', name: 'Biryani', image: images.onboardingHero2 },
    { id: 'burgers', name: 'Burgers', image: images.onboardingHero1 },
    { id: 'pizza', name: 'Pizza', image: images.onboardingHero3 },
    { id: 'sushi', name: 'Sushi', image: images.onboardingHero2 },
    { id: 'desserts', name: 'Desserts', image: images.onboardingHero3 },
  ],
  popularDishes: [
    {
      id: 'molten-lava-cake',
      name: 'Molten Lava Cake',
      description: 'Warm chocolate cake with a gooey centre.',
      price: 6.99,
      rating: 4.8,
      diet: 'veg',
      image: images.onboardingHero3,
    },
    {
      id: 'butter-chicken',
      name: 'Butter Chicken',
      description: 'Creamy tomato gravy with tender chicken.',
      price: 12.99,
      rating: 4.7,
      diet: 'nonveg',
      image: images.onboardingHero2,
    },
    {
      id: 'veg-biryani',
      name: 'Veg Biryani',
      description: 'Fragrant basmati rice with mixed vegetables.',
      price: 9.49,
      rating: 4.6,
      diet: 'veg',
      image: images.onboardingHero1,
    },
  ],
  bestSellers: [
    {
      id: 'classic-margherita',
      name: 'Classic Margherita',
      description: 'Tomato, mozzarella and basil.',
      price: 14.99,
      diet: 'veg',
      image: images.onboardingHero3,
    },
    {
      id: 'chicken-burger',
      name: 'Chicken Burger',
      description: 'Crispy chicken fillet with house sauce.',
      price: 11.49,
      diet: 'nonveg',
      image: images.onboardingHero1,
    },
    {
      id: 'sushi-platter',
      name: 'Sushi Platter',
      description: "Chef's selection of fresh rolls.",
      price: 18.99,
      diet: 'nonveg',
      image: images.onboardingHero2,
    },
  ],
};
