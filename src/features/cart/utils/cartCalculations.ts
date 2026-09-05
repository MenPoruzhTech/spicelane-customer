import type {
  CartCheckoutSummary,
  CartLineItem,
  CartState,
  CartSummary,
} from '../types/cart';

const DELIVERY_FEE = 29;
const HANDLING_FEE = 20;
const TAX_RATE = 0.05;

export function createLineId(): string {
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function calculateCartSummary(
  items: CartLineItem[],
  couponDiscount = 0,
): CartSummary {
  const itemTotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const handlingFee = items.length > 0 ? HANDLING_FEE : 0;
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const taxableAmount = Math.max(
    itemTotal + handlingFee + deliveryFee - couponDiscount,
    0,
  );
  const taxes = taxableAmount * TAX_RATE;
  const grandTotal = taxableAmount + taxes;

  return {
    itemCount,
    itemTotal,
    couponDiscount,
    handlingFee,
    deliveryFee,
    taxes,
    grandTotal,
  };
}

export function calculateCheckoutSummary(
  items: CartLineItem[],
  couponDiscount = 0,
): CartCheckoutSummary {
  const summary = calculateCartSummary(items, couponDiscount);

  return {
    ...summary,
    finalTotal: summary.grandTotal,
  };
}

export function buildCartState(items: CartLineItem[]): CartState {
  return {
    items,
    summary: calculateCartSummary(items),
  };
}

export function generateOrderId(): string {
  const suffix = Math.floor(10000 + Math.random() * 89999);
  return `#SL-${suffix}`;
}
