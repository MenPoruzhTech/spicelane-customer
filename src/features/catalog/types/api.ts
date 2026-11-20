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
  /** Null for base Regular priced from menuItem.price (omit variantId on cart). */
  id: string | null;
  menuItemId?: string;
  name: string;
  price: ApiMoney;
  isAvailable?: boolean;
  isDefault?: boolean;
}

export interface ApiMenuItemAddon {
  id: string;
  menuItemId?: string;
  name: string;
  price: ApiMoney;
  isAvailable?: boolean;
}

/** Empty string when no active promo (server food discount fields). */
export type ApiDiscountMoney = ApiMoney | '';

export interface ApiMenuItemDiscount {
  discountApply?: string | '';
  discountType?: string | '';
  /** Promo config: percent or flat ₹. */
  discountValue?: ApiDiscountMoney;
  /** Rupees off the unit. */
  discountAmount?: ApiDiscountMoney;
  /** Unit sale price after discount. */
  discountApplyAmount?: ApiDiscountMoney;
}

export interface ApiMenuItem extends ApiMenuItemDiscount {
  id: string;
  code?: string;
  restaurantId?: string;
  categoryId?: string | null;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  price: ApiMoney;
  isVeg?: boolean;
  /** Raw flag from menu item row. Prefer `available` when present. */
  isAvailable?: boolean;
  /**
   * Derived stock flag from server (`isAvailable` + inventory).
   * UI should treat `available === false` as out of stock.
   */
  available?: boolean;
  /** Average food rating (1 decimal) or null when no reviews. */
  ratingAvg?: number | null;
  reviewCount?: number | null;
  inventory?: {
    quantity?: number;
    isAvailable?: boolean;
  } | null;
  restaurant?: ApiRestaurantSummary | null;
  category?: ApiCategoryRef | null;
  variants?: ApiMenuItemVariant[];
  addons?: ApiMenuItemAddon[];
}

/**
 * Active food/category promotion. Codes unused for new promos;
 * discounts auto-apply on matching menu items.
 */
export interface ApiPromotion {
  id: string;
  name: string;
  description?: string | null;
  /** Banner / card image from panel upload. */
  imageUrl?: string | null;
  /** Legacy; unused for food-applied promos. */
  code?: string | null;
  discountApply?: string;
  discountType?: string;
  /** Alias of discountAmount from server serialize. */
  discountValue?: ApiMoney;
  discountAmount?: ApiMoney;
  minimumOrderAmount?: ApiMoney | null;
  maximumDiscount?: ApiMoney | null;
  startAt?: string;
  endAt?: string;
  isActive?: boolean;
  menuItemIds?: string[];
  categoryIds?: string[];
}

export interface ApiSearchPayload {
  restaurants?: ApiRestaurantSummary[];
  menuItems?: ApiMenuItem[];
}
