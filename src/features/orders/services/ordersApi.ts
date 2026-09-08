import { apiClient } from '@/services/api';
import type { Result } from '@/types';
import type { ApiCart } from '@/features/cart/types/api';
import type {
  ApiOrderDetail,
  ApiOrderListItem,
  ApiOrderTimelinePayload,
} from '../types/api';
import { asOrderArray } from '../mappers/orderMappers';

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

export async function cancelOrder(
  orderId: string,
  reason?: string,
): Promise<Result<unknown>> {
  return apiClient.post(`${BASE}/${encodeURIComponent(orderId)}/cancel`, {
    reason,
  });
}

export async function reorderOrder(
  orderId: string,
): Promise<Result<ApiCart>> {
  return apiClient.post<ApiCart>(
    `${BASE}/${encodeURIComponent(orderId)}/reorder`,
  );
}
