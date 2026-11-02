import { images } from '@/assets';
import type { ImageSourcePropType } from 'react-native';
import type {
  DishSummary,
  FoodDetail,
  PortionOption,
  AddonOption,
  DietaryType,
} from '../types/dish';
import type {
  ApiMenuItem,
  ApiMoney,
  ApiPromotion,
  ApiCategoryRef,
  ApiDiscountMoney,
} from '../types/api';
import type { CuisineCategory, HomeDish, HomeOffer } from '@/features/home/types/home';
import type { PromoOffer } from '@/features/offers/types/offer';
import { formatOfferDateRange } from '@/utils/formatDate';

export function parseMoney(value: ApiMoney | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Server sends '' when no active promo. */
export function parseOptionalMoney(
  value: ApiDiscountMoney | null | undefined,
): number | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** Sale unit price when discountApplyAmount is set and below list price. */
export function resolveOfferPrice(
  listPrice: number,
  discountApplyAmount: ApiDiscountMoney | null | undefined,
): number | undefined {
  const offer = parseOptionalMoney(discountApplyAmount);
  if (offer == null || offer >= listPrice || offer < 0) {
    return undefined;
  }
  return offer;
}

export function resolveImage(
  imageUrl?: string | null,
  fallback: ImageSourcePropType = images.onboardingHero1,
): ImageSourcePropType {
  if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
    return { uri: imageUrl };
  }
  return fallback;
}

export function toDiet(isVeg?: boolean): DietaryType {
  return isVeg === false ? 'nonveg' : 'veg';
}

/** Prefer derived `available`; fall back to `isAvailable`; default in stock. */
export function resolveMenuAvailable(item: {
  available?: boolean;
  isAvailable?: boolean;
}): boolean {
  if (typeof item.available === 'boolean') {
    return item.available;
  }
  return item.isAvailable !== false;
}

export function mapRatingFields(item: {
  ratingAvg?: number | null;
  reviewCount?: number | null;
}): { rating?: number; reviewCount?: number } {
  const avg = item.ratingAvg;
  const rating =
    avg != null && Number.isFinite(Number(avg))
      ? Math.round(Number(avg) * 10) / 10
      : undefined;
  const reviewCount =
    typeof item.reviewCount === 'number' && Number.isFinite(item.reviewCount)
      ? item.reviewCount
      : undefined;
  return {
    ...(rating != null ? { rating } : {}),
    ...(reviewCount != null ? { reviewCount } : {}),
  };
}

function withOfferPrice<T extends { price: number }>(
  dish: T,
  item: ApiMenuItem,
): T & { offerPrice?: number } {
  const offerPrice = resolveOfferPrice(dish.price, item.discountApplyAmount);
  return offerPrice != null ? { ...dish, offerPrice } : dish;
}

export function mapMenuItemToHomeDish(item: ApiMenuItem): HomeDish {
  return withOfferPrice(
    {
      id: item.id,
      name: item.name,
      description: item.description?.trim() || 'Chef special',
      price: parseMoney(item.price),
      diet: toDiet(item.isVeg),
      image: resolveImage(item.imageUrl),
      available: resolveMenuAvailable(item),
      ...mapRatingFields(item),
    },
    item,
  );
}

export function mapMenuItemToDishSummary(item: ApiMenuItem): DishSummary {
  const categoryName = item.category?.name;
  return withOfferPrice(
    {
      id: item.id,
      name: item.name,
      description: item.description?.trim() || '',
      price: parseMoney(item.price),
      diet: toDiet(item.isVeg),
      image: resolveImage(item.imageUrl),
      categories: categoryName ? [categoryName] : [],
      available: resolveMenuAvailable(item),
      ...mapRatingFields(item),
    },
    item,
  );
}

export function mapMenuItemToFoodDetail(item: ApiMenuItem): FoodDetail {
  const basePrice = parseMoney(item.price);
  const variants = (item.variants ?? []).filter(
    variant => variant.isAvailable !== false,
  );
  const addons = (item.addons ?? []).filter(
    addon => addon.isAvailable !== false,
  );

  const portions: PortionOption[] =
    variants.length > 0
      ? variants.map((variant, index) => ({
          id: variant.id,
          label: variant.name,
          priceModifier: parseMoney(variant.price) - basePrice,
          isDefault: index === 0,
        }))
      : [
          {
            id: `${item.id}-regular`,
            label: 'Regular',
            priceModifier: 0,
            isDefault: true,
          },
        ];

  const mappedAddons: AddonOption[] = addons.map(addon => ({
    id: addon.id,
    label: addon.name,
    price: parseMoney(addon.price),
  }));

  const summary = mapMenuItemToDishSummary(item);
  return {
    ...summary,
    longDescription: item.description?.trim() || 'Freshly prepared to order.',
    ratingCount: summary.reviewCount ?? 0,
    portions,
    addons: mappedAddons,
  };
}

export function mapCategoryToCuisine(category: ApiCategoryRef): CuisineCategory {
  return {
    id: category.id,
    name: category.name,
    image: resolveImage(category.imageUrl, images.onboardingHero2),
  };
}

function formatPromotionDiscountLabel(promotion: ApiPromotion): string {
  const value = parseMoney(
    promotion.discountValue ?? promotion.discountAmount,
  );
  const type = (promotion.discountType ?? '').toUpperCase();
  if (!(value > 0)) {
    return 'Special offer';
  }
  if (type === 'PERCENTAGE') {
    return `${value}% off`;
  }
  return `₹${value} off`;
}

function formatPromotionScopeLabel(promotion: ApiPromotion): string {
  const apply = (promotion.discountApply ?? 'FOOD').toUpperCase();
  if (apply === 'CATEGORY') {
    return 'Auto-applied on selected categories';
  }
  return 'Auto-applied on selected dishes';
}

export function mapPromotionToHomeOffer(
  promotion: ApiPromotion,
): HomeOffer | null {
  if (promotion.isActive === false) {
    return null;
  }

  const discountLabel = formatPromotionDiscountLabel(promotion);
  return {
    id: promotion.id,
    tag: 'LIMITED OFFER',
    title: promotion.name,
    headline: promotion.description?.trim() || discountLabel,
    ctaLabel: 'Order Now',
    image: images.offerBanner1,
    dateRangeLabel: formatOfferDateRange(promotion.startAt, promotion.endAt),
  };
}

export function mapPromotionToPromoOffer(
  promotion: ApiPromotion,
  index: number,
): PromoOffer | null {
  if (promotion.isActive === false) {
    return null;
  }

  return {
    id: promotion.id,
    title: promotion.name,
    subtitle:
      promotion.description?.trim() ||
      'Discount applies automatically on matching dishes.',
    discountLabel: formatPromotionDiscountLabel(promotion),
    scopeLabel: formatPromotionScopeLabel(promotion),
    dateRangeLabel: formatOfferDateRange(promotion.startAt, promotion.endAt),
    accent: index % 2 === 0 ? 'primary' : 'secondary',
  };
}
