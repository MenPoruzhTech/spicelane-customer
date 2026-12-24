import type { ImageSourcePropType } from 'react-native';
import type { ApiRestaurantSummary } from '@/features/catalog/types/api';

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
  /** Present when API sends startAt and/or endAt. */
  dateRangeLabel?: string;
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
  /** List / original unit price. */
  price: number;
  /** Sale unit price when a food promo is active. */
  offerPrice?: number;
  rating?: number;
  reviewCount?: number;
  /** false = out of stock / unavailable. */
  available: boolean;
  diet: DietaryType;
  image: ImageSourcePropType;
}

export interface HomeFeed {
  location: DeliveryLocation;
  cartItemCount: number;
  offers: HomeOffer[];
  cuisines: CuisineCategory[];
  popularDishes: HomeDish[];
  bestSellers: HomeDish[];
  restaurant?: ApiRestaurantSummary | null;
}
