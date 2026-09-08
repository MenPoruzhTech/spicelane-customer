import { apiClient } from '@/services/api';
import type { Result } from '@/types';
import type {
  ApiCheckoutPreview,
  ApiCreateOrderResult,
  ApiPaymentMethodsPayload,
  ApiStartPaymentResult,
} from '../types/api';

const BASE = '/customer/v1';

export type ServerPaymentMethod = 'UPI' | 'COD' | 'ONLINE';

export async function fetchPaymentMethods(): Promise<
  Result<ApiPaymentMethodsPayload>
> {
  return apiClient.get<ApiPaymentMethodsPayload>(`${BASE}/payment-methods`);
}

export async function previewCheckout(input: {
  addressId: string;
  paymentMethod?: ServerPaymentMethod;
  couponCode?: string;
  tip?: number;
}): Promise<Result<ApiCheckoutPreview>> {
  return apiClient.post<ApiCheckoutPreview>(`${BASE}/checkout/preview`, input);
}

export async function createOrder(
  input: {
    addressId: string;
    paymentMethod: ServerPaymentMethod;
    couponCode?: string;
    specialInstructions?: string;
    tip?: number;
  },
  idempotencyKey: string,
): Promise<Result<ApiCreateOrderResult>> {
  return apiClient.post<ApiCreateOrderResult>(`${BASE}/orders`, input, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
}

export async function startOrderPayment(
  orderId: string,
): Promise<Result<ApiStartPaymentResult>> {
  return apiClient.post<ApiStartPaymentResult>(
    `${BASE}/orders/${encodeURIComponent(orderId)}/payment`,
  );
}

export function createIdempotencyKey(): string {
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
