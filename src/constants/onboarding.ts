export type OnboardingSlideType = 'brand' | 'feature' | 'hero';

export interface OnboardingSlide {
  id: string;
  type: OnboardingSlideType;
  title?: string;
  description?: string;
  tagline?: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    type: 'brand',
    tagline: 'Delicious food. Delivered fresh.',
  },
  {
    id: '2',
    type: 'feature',
    title: 'Order from the best',
    description:
      'Browse curated restaurants and local favourites, all in one place.',
  },
  {
    id: '3',
    type: 'hero',
    title: 'Discover delicious food.',
    description:
      'Explore top-rated restaurants and hidden culinary gems delivered fast and fresh to your door.',
  },
];
