import type { ImageSourcePropType } from 'react-native';
import type { DietaryType } from '@/features/catalog/types/dish';

export interface FavouriteDish {
  id: string;
  menuItemId: string;
  favouriteId?: string;
  name: string;
  description: string;
  price: number;
  /** Sale unit price when a food promo is active. */
  offerPrice?: number;
  rating?: number;
  reviewCountLabel: string;
  prepTimeMinutes: number;
  available: boolean;
  diet: DietaryType;
  image: ImageSourcePropType;
  restaurantName?: string;
}
