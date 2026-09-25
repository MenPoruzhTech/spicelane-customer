import type { ApiDiscountMoney, ApiMoney } from '@/features/catalog/types/api';

export interface ApiCartItem {
  id: string;
  menuItemId: string;
  variantId?: string | null;
  quantity: number;
  /** List / original unit price from server. */
  unitPrice: ApiMoney;
  lineTotal: ApiMoney;
  discountApply?: string | '';
  discountType?: string | '';
  discountValue?: ApiDiscountMoney;
  discountAmount?: ApiDiscountMoney;
  discountApplyAmount?: ApiDiscountMoney;
  addonIds?: string[];
  menuItem?: {
    id: string;
    name: string;
    imageUrl?: string | null;
    isVeg?: boolean;
  } | null;
  variant?: { id: string; name: string } | null;
}

export interface ApiCartPricing {
  subtotal: ApiMoney;
  discount: ApiMoney;
  discountApplyAmount?: ApiMoney;
  deliveryFee: ApiMoney;
  total: ApiMoney;
  note?: string;
}

export interface ApiCart {
  id: string;
  customerId: string;
  restaurantId?: string | null;
  restaurant?: { id: string; name: string; isOpen?: boolean } | null;
  items: ApiCartItem[];
  pricing: ApiCartPricing;
  updatedAt?: string;
}

export interface ApiCheckoutPricing {
  subtotal: ApiMoney;
  discount: ApiMoney;
  deliveryFee: ApiMoney;
  tax: ApiMoney;
  gstRate?: ApiMoney;
  tip: ApiMoney;
  total: ApiMoney;
}

export interface ApiPaymentMethodRow {
  method: 'UPI' | 'COD' | 'ONLINE';
  enabled: boolean;
  reason?: string;
}

export interface ApiPaymentMethodsPayload {
  methods: ApiPaymentMethodRow[];
  rules?: Record<string, unknown>;
}

export interface ApiCheckoutPreview {
  address: unknown;
  paymentMethods: ApiPaymentMethodsPayload;
  cart: ApiCart;
  pricing: ApiCheckoutPricing;
}

/** Flat create-order payload (server 2026-09-18+). Legacy `order` nest still accepted. */
export interface ApiCreateOrderResult {
  id: string;
  orderNumber?: string;
  status?: string;
  estimatedDeliveryTime?: string | null;
  pricing: ApiCheckoutPricing;
  order?: {
    id: string;
    orderNumber?: string;
    status?: string;
    estimatedDeliveryTime?: string | null;
  };
}

export interface ApiStartPaymentResult {
  order: { id: string; orderNumber?: string };
  payment?: unknown;
  alreadyPaid?: boolean;
  gateway?: { paymentUrl?: string; transactionId?: string };
  message?: string;
}
