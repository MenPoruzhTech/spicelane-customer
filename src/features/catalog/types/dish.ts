import type { ImageSourcePropType } from 'react-native';

export type DietaryType = 'veg' | 'nonveg';

export interface DishSummary {
  id: string;
  name: string;
  description: string;
  /** List / original unit price. */
  price: number;
  /** Sale unit price when a food promo is active. */
  offerPrice?: number;
  rating?: number;
  reviewCount?: number;
  /** false = out of stock / unavailable. Defaults true when omitted by older payloads. */
  available: boolean;
  diet: DietaryType;
  image: ImageSourcePropType;
  categories: string[];
}

export interface PortionOption {
  id: string;
  label: string;
  price: number;
  offerPrice?: number;
  priceModifier: number;
  isDefault?: boolean;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
}

export interface FoodDetail extends DishSummary {
  longDescription: string;
  ratingCount: number;
  portions: PortionOption[];
  addons: AddonOption[];
}
