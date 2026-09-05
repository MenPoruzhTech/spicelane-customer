import { useMemo, useState } from 'react';
import type { CartCoupon } from '../constants/mockCoupons';
import { MOCK_CART_COUPONS } from '../constants/mockCoupons';
import {
  DEFAULT_PAYMENT_METHOD,
  type PaymentMethodId,
} from '../constants/paymentMethods';
import type { UpsellItem } from '../constants/mockUpsell';
import type { AddCartItemInput, CartCheckoutSummary, CartLineItem } from '../types/cart';
import {
  calculateCheckoutSummary,
  generateOrderId,
} from '../utils/cartCalculations';

export interface PlaceOrderResult {
  orderId: string;
  estimatedDelivery: string;
}

export function useCartCheckout(items: CartLineItem[]) {
  const [selectedCoupon, setSelectedCoupon] = useState<CartCoupon | null>(null);
  const [paymentMethodId, setPaymentMethodId] =
    useState<PaymentMethodId>(DEFAULT_PAYMENT_METHOD);

  const applicableCoupon = useMemo(() => {
    if (!selectedCoupon) {
      return null;
    }

    const itemTotal = items.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );

    if (itemTotal < selectedCoupon.minOrder) {
      return null;
    }

    return selectedCoupon;
  }, [items, selectedCoupon]);

  const checkoutSummary: CartCheckoutSummary = useMemo(() => {
    const couponDiscount = applicableCoupon?.discount ?? 0;
    return calculateCheckoutSummary(items, couponDiscount);
  }, [applicableCoupon, items]);

  const selectCoupon = (coupon: CartCoupon) => {
    setSelectedCoupon(current =>
      current?.id === coupon.id ? null : coupon,
    );
  };

  const placeOrder = (): PlaceOrderResult => {
    return {
      orderId: generateOrderId(),
      estimatedDelivery: '25-35 mins',
    };
  };

  return {
    coupons: MOCK_CART_COUPONS,
    selectedCouponId: applicableCoupon?.id,
    paymentMethodId,
    checkoutSummary,
    selectCoupon,
    setPaymentMethodId,
    placeOrder,
  };
}

export function mapUpsellToCartInput(item: UpsellItem): AddCartItemInput {
  return {
    dishId: item.id,
    name: item.name,
    description: item.name,
    image: item.image,
    diet: 'veg',
    portionId: 'standard',
    portionLabel: 'Standard',
    addonIds: [],
    addonLabels: [],
    unitPrice: item.price,
    quantity: 1,
  };
}
