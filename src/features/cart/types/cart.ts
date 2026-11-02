import type { ImageSourcePropType } from 'react-native';
import type { DietaryType } from '@/features/catalog/types/dish';

export interface CartLineItem {
  lineId: string;
  dishId: string;
  name: string;
  description: string;
  image: ImageSourcePropType;
  diet: DietaryType;
  portionId: string;
  portionLabel: string;
  addonIds: string[];
  addonLabels: string[];
  specialInstructions?: string;
  /** List / original unit price. */
  unitPrice: number;
  /** Sale unit price when a food promo is active. */
  offerUnitPrice?: number;
  quantity: number;
  /** false = out of stock; defaults true when server omits. */
  available: boolean;
  expiresAt?: string;
}

export interface AddCartItemInput {
  dishId: string;
  name: string;
  description: string;
  image: ImageSourcePropType;
  diet: DietaryType;
  portionId: string;
  portionLabel: string;
  addonIds: string[];
  addonLabels: string[];
  specialInstructions?: string;
  unitPrice: number;
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  itemTotal: number;
  /** Auto-applied food/category discount from server. */
  discount: number;
  handlingFee: number;
  deliveryFee: number;
  taxes: number;
  grandTotal: number;
}

export interface CartCheckoutSummary extends CartSummary {
  finalTotal: number;
}

export interface CartState {
  items: CartLineItem[];
  summary: CartSummary;
}
