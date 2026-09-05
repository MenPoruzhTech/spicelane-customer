import type { ImageSourcePropType } from 'react-native';

export type DietaryType = 'veg' | 'nonveg';

export interface DeliveryLocation {
  label: string;
  address: string;
}

export interface HomeOffer {
  id: string;
  tag: string;
  title: string;
  headline: string;
  ctaLabel: string;
  image: ImageSourcePropType;
}

export interface CuisineCategory {
  id: string;
  name: string;
  image: ImageSourcePropType;
}

export interface HomeDish {
  id: string;
  name: string;
  description: string;
  price: number;
  rating?: number;
  diet: DietaryType;
  image: ImageSourcePropType;
}

export interface HomeFeed {
  location: DeliveryLocation;
  cartItemCount: number;
  offer: HomeOffer;
  cuisines: CuisineCategory[];
  popularDishes: HomeDish[];
  bestSellers: HomeDish[];
}
