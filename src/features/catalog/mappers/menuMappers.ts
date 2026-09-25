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

export function mapMenuItemToHomeDish(item: ApiMenuItem): HomeDish {
  return {
    id: item.id,
    name: item.name,
    description: item.description?.trim() || 'Chef special',
    price: parseMoney(item.price),
    diet: toDiet(item.isVeg),
    image: resolveImage(item.imageUrl),
  };
}

export function mapMenuItemToDishSummary(item: ApiMenuItem): DishSummary {
  const categoryName = item.category?.name;
  return {
    id: item.id,
    name: item.name,
    description: item.description?.trim() || '',
    price: parseMoney(item.price),
    diet: toDiet(item.isVeg),
    image: resolveImage(item.imageUrl),
    categories: categoryName ? [categoryName] : [],
  };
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

  return {
    ...mapMenuItemToDishSummary(item),
    longDescription: item.description?.trim() || 'Freshly prepared to order.',
    ratingCount: 0,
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

function resolvePromotionCode(promotion: ApiPromotion): string | undefined {
  const root = promotion.code?.trim();
  if (root) {
    return root.toUpperCase();
  }
  const nested = promotion.coupons?.find(c => c.code?.trim())?.code?.trim();
  return nested ? nested.toUpperCase() : undefined;
}

export function mapPromotionToHomeOffer(
  promotion: ApiPromotion,
): HomeOffer | null {
  if (promotion.isActive === false) {
    return null;
  }

  const coupon = resolvePromotionCode(promotion);
  return {
    id: promotion.id,
    tag: 'LIMITED OFFER',
    title: promotion.name,
    headline:
      promotion.description?.trim() || 'Special offer on selected dishes',
    ctaLabel: coupon ? `Use ${coupon}` : 'Order Now',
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

  const code = resolvePromotionCode(promotion);
  if (!code) {
    return null;
  }

  const min = parseMoney(promotion.minimumOrderAmount);

  return {
    id: promotion.id,
    title: promotion.name,
    subtitle: promotion.description?.trim() || 'Special discount for you.',
    code,
    minOrderLabel: min > 0 ? `Min order ${min}` : undefined,
    dateRangeLabel: formatOfferDateRange(promotion.startAt, promotion.endAt),
    accent: index % 2 === 0 ? 'primary' : 'secondary',
  };
}
