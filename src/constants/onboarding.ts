import type { ImageSourcePropType } from 'react-native';
import { images } from '@/assets';

export interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Delicious food. Delivered fresh.',
    description:
      'SpicyLane brings restaurant-quality meals to your door, hot and ready when you are.',
    image: images.onboardingHero1,
  },
  {
    id: '2',
    title: 'Order from the best',
    description:
      'Browse curated restaurants and local favourites, all in one place.',
    image: images.onboardingHero2,
  },
  {
    id: '3',
    title: 'Discover delicious food.',
    description:
      'Explore top-rated restaurants and hidden culinary gems delivered fast and fresh to your door.',
    image: images.onboardingHero3,
  },
];
