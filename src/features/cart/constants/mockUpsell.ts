import { images } from '@/assets';
import type { ImageSourcePropType } from 'react-native';

export interface UpsellItem {
  id: string;
  name: string;
  price: number;
  image: ImageSourcePropType;
}

export const MOCK_UPSELL_ITEMS: UpsellItem[] = [
  {
    id: 'crispy-fries',
    name: 'Crispy Fries',
    price: 99,
    image: images.onboardingHero1,
  },
  {
    id: 'choco-shake',
    name: 'Choco Shake',
    price: 149,
    image: images.onboardingHero3,
  },
];
