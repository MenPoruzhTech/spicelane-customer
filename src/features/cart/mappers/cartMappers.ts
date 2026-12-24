import {
  parseMoney,
  resolveImage,
  resolveOfferPrice,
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
    const unitPrice = parseMoney(item.unitPrice);
    const offerUnitPrice = resolveOfferPrice(
      unitPrice,
      item.discountApplyAmount,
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
      unitPrice,
      ...(offerUnitPrice != null ? { offerUnitPrice } : {}),
      quantity: item.quantity,
      available: item.available !== false,
      ...(item.expiresAt ? { expiresAt: item.expiresAt } : {}),
    };
  });
}

export function formatCartValidationIssues(issues: unknown[] | undefined): string {
  if (!issues || issues.length === 0) {
    return 'Some items in your cart need attention.';
  }
  const messages = issues
    .map(issue => {
      if (typeof issue === 'string') {
        return issue;
      }
      if (issue && typeof issue === 'object' && 'message' in issue) {
        const message = (issue as { message?: unknown }).message;
        return typeof message === 'string' ? message : null;
      }
      return null;
    })
    .filter((message): message is string => Boolean(message));
  return messages.length > 0
    ? messages.join('\n')
    : 'Some items in your cart need attention.';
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
    discount: parseMoney(cart.pricing?.discount),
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
    discount: parseMoney(pricing.discount),
    deliveryFee: parseMoney(pricing.deliveryFee),
    taxes: parseMoney(pricing.tax),
    tip: parseMoney(pricing.tip),
    grandTotal: parseMoney(pricing.total),
    finalTotal: parseMoney(pricing.total),
    hasDeliveryAddress: true,
    distanceKm: pricing.distanceKm != null ? Number(pricing.distanceKm) : null,
    gstRate:
      pricing.gstRate != null && Number.isFinite(Number(pricing.gstRate))
        ? Number(pricing.gstRate)
        : null,
    isServiceable: true,
  };
}

export function mapCartSummaryToCheckoutSummary(
  summary: CartSummary,
  hasDeliveryAddress = false,
): CartCheckoutSummary {
  return {
    ...summary,
    tip: 0,
    finalTotal: summary.grandTotal,
    hasDeliveryAddress,
  };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
