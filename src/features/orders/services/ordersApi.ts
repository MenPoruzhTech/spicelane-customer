import { apiClient } from '@/services/api';
import type { Result } from '@/types';
import type { ApiCart } from '@/features/cart/types/api';
import type {
  ApiOrderDetail,
  ApiOrderListItem,
  ApiOrderReview,
  ApiOrderTimelinePayload,
} from '../types/api';
import { asOrderArray } from '../mappers/orderMappers';
import {
  parseCancelOrderResult,
  type CancelOrderResult,
} from '../utils/cancelOutcome';

export type { CancelOrderResult } from '../utils/cancelOutcome';
export {
  formatCancelOutcomeMessage,
  parseCancelOrderResult,
} from '../utils/cancelOutcome';

const BASE = '/customer/v1/orders';

export async function listOrders(options?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<Result<ApiOrderListItem[]>> {
  const query = new URLSearchParams();
  query.set('page', String(options?.page ?? 1));
  query.set('limit', String(options?.limit ?? 50));
  if (options?.status) {
    query.set('status', options.status);
  }

  const result = await apiClient.get<unknown>(`${BASE}?${query.toString()}`);
  if (!result.success) {
    return result;
  }
  return { success: true, data: asOrderArray(result.data) };
}

export async function getOrder(
  orderId: string,
): Promise<Result<ApiOrderDetail>> {
  return apiClient.get<ApiOrderDetail>(
    `${BASE}/${encodeURIComponent(orderId)}`,
  );
}

export async function getOrderTimeline(
  orderId: string,
): Promise<Result<ApiOrderTimelinePayload>> {
  return apiClient.get<ApiOrderTimelinePayload>(
    `${BASE}/${encodeURIComponent(orderId)}/timeline`,
  );
}

/** Server `CancelOrderDto.customerCancelReason` — required, 1–500 chars. */
export const DEFAULT_CUSTOMER_CANCEL_REASON = 'Cancelled by customer';

export async function cancelOrder(
  orderId: string,
  customerCancelReason: string = DEFAULT_CUSTOMER_CANCEL_REASON,
): Promise<Result<CancelOrderResult>> {
  const reason = customerCancelReason.trim() || DEFAULT_CUSTOMER_CANCEL_REASON;
  const result = await apiClient.post<unknown>(
    `${BASE}/${encodeURIComponent(orderId)}/cancel`,
    { customerCancelReason: reason },
  );
  if (!result.success) {
    return result;
  }
  return { success: true, data: parseCancelOrderResult(result.data) };
}

export async function reorderOrder(
  orderId: string,
): Promise<Result<ApiCart>> {
  return apiClient.post<ApiCart>(
    `${BASE}/${encodeURIComponent(orderId)}/reorder`,
    {},
  );
}

export interface ApiOrderTrackingPayload {
  orderId: string;
  status: string;
  liveLocation?: { latitude: number; longitude: number } | null;
  trip?: {
    partner?: {
      name?: string | null;
      phone?: string | null;
      vehicleType?: string | null;
      vehicleNumber?: string | null;
    } | null;
  } | null;
  current?: { lat?: number; lng?: number; ts?: string } | null;
  polyline?: Array<{ lat?: number; lng?: number; ts?: string }>;
  pickup?: { lat?: number; lng?: number } | null;
  drop?: { lat?: number; lng?: number } | null;
  seq?: number;
}

export interface ApiOrderInvoicePayload {
  invoiceNumber: string;
  orderNumber: string;
  pricing: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    tax: number;
    tip: number;
    total: number;
  };
  status: string;
}

export async function getOrderTracking(
  orderId: string,
): Promise<Result<ApiOrderTrackingPayload>> {
  return apiClient.get<ApiOrderTrackingPayload>(
    `${BASE}/${encodeURIComponent(orderId)}/tracking`,
  );
}

export async function getOrderInvoice(
  orderId: string,
): Promise<Result<ApiOrderInvoicePayload>> {
  return apiClient.get<ApiOrderInvoicePayload>(
    `${BASE}/${encodeURIComponent(orderId)}/invoice`,
  );
}

export async function getOrderReview(
  orderId: string,
): Promise<Result<ApiOrderReview>> {
  return apiClient.get<ApiOrderReview>(
    `${BASE}/${encodeURIComponent(orderId)}/review`,
  );
}

export async function createOrderReview(
  orderId: string,
  input: {
    foodRating: number;
    deliveryRating: number;
    comment?: string;
  },
): Promise<Result<ApiOrderReview>> {
  return apiClient.post<ApiOrderReview>(
    `${BASE}/${encodeURIComponent(orderId)}/review`,
    input,
  );
}
