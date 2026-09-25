export type ApiMoney = string | number;

export interface ApiCategoryRef {
  id: string;
  name: string;
  imageUrl?: string | null;
  description?: string | null;
}

export interface ApiRestaurantSummary {
  id: string;
  code?: string;
  name: string;
  city?: string | null;
  address?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}

export interface ApiMenuItemVariant {
  id: string;
  menuItemId?: string;
  name: string;
  price: ApiMoney;
  isAvailable?: boolean;
}

export interface ApiMenuItemAddon {
  id: string;
  menuItemId?: string;
  name: string;
  price: ApiMoney;
  isAvailable?: boolean;
}

export interface ApiMenuItem {
  id: string;
  code?: string;
  restaurantId?: string;
  categoryId?: string | null;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  price: ApiMoney;
  isVeg?: boolean;
  isAvailable?: boolean;
  restaurant?: ApiRestaurantSummary | null;
  category?: ApiCategoryRef | null;
  variants?: ApiMenuItemVariant[];
  addons?: ApiMenuItemAddon[];
}

export interface ApiPromotionCoupon {
  id: string;
  code: string;
  isActive?: boolean;
}

/**
 * Matches server `Promotion` (code on the promotion itself).
 * `coupons[]` kept optional for older/alternate payloads.
 */
export interface ApiPromotion {
  id: string;
  name: string;
  description?: string | null;
  /** Promo code (server schema: unique on Promotion). */
  code?: string | null;
  discountType?: string;
  discountValue?: ApiMoney;
  minimumOrderAmount?: ApiMoney | null;
  maximumDiscount?: ApiMoney | null;
  startAt?: string;
  endAt?: string;
  isActive?: boolean;
  coupons?: ApiPromotionCoupon[];
}

export interface ApiSearchPayload {
  restaurants?: ApiRestaurantSummary[];
  menuItems?: ApiMenuItem[];
}
