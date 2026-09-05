import type { ImageSourcePropType } from 'react-native';

export type DietaryType = 'veg' | 'nonveg';

export interface DishSummary {
  id: string;
  name: string;
  description: string;
  price: number;
  rating?: number;
  diet: DietaryType;
  image: ImageSourcePropType;
  categories: string[];
}

export interface PortionOption {
  id: string;
  label: string;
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
