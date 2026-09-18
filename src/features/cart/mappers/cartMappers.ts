import {
  parseMoney,
  resolveImage,
  toDiet,
} from '@/features/catalog/mappers/menuMappers';
import type { ApiCart, ApiCheckoutPricing } from '../types/api';
import type {
  CartCheckoutSummary,
  CartLineItem,
  CartSummary,
} from '../types/cart';
import {
  cartLineFingerprint,
  getCartLineExtras,
} from '../utils/cartLineExtras';

export function mapApiCartToLines(cart: ApiCart): CartLineItem[] {
  return (cart.items ?? []).map(item => {
    const extras = getCartLineExtras(
      cartLineFingerprint(item.menuItemId, item.variantId, item.addonIds),
    );
    return {
      lineId: item.id,
      dishId: item.menuItemId,
      name: item.menuItem?.name ?? 'Item',
      description: item.variant?.name ?? '',
      image: resolveImage(item.menuItem?.imageUrl),
      diet: toDiet(item.menuItem?.isVeg),
      portionId: item.variantId ?? `${item.menuItemId}-regular`,
      portionLabel: item.variant?.name ?? 'Regular',
      addonIds: item.addonIds ?? [],
      addonLabels: extras?.addonLabels ?? [],
      specialInstructions: extras?.specialInstructions,
      unitPrice: parseMoney(item.unitPrice),
      quantity: item.quantity,
    };
  });
}

export function mapCartPricingToSummary(
  cart: ApiCart,
  itemCountFallback?: number,
): CartSummary {
  const items = cart.items ?? [];
  const itemCount =
    itemCountFallback ??
    items.reduce((count, item) => count + item.quantity, 0);

  return {
    itemCount,
    itemTotal: parseMoney(cart.pricing?.subtotal),
    couponDiscount: parseMoney(cart.pricing?.discount),
    handlingFee: 0,
    deliveryFee: parseMoney(cart.pricing?.deliveryFee),
    taxes: 0,
    grandTotal: parseMoney(cart.pricing?.total),
  };
}

export function mapCheckoutPricingToSummary(
  pricing: ApiCheckoutPricing,
  itemCount: number,
): CartCheckoutSummary {
  return {
    itemCount,
    itemTotal: parseMoney(pricing.subtotal),
    couponDiscount: parseMoney(pricing.discount),
    handlingFee: 0,
    deliveryFee: parseMoney(pricing.deliveryFee),
    taxes: parseMoney(pricing.tax),
    grandTotal: parseMoney(pricing.total),
    finalTotal: parseMoney(pricing.total),
  };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
