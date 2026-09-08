import { apiClient } from '@/services/api';
import type { Result } from '@/types';
import type { ApiCart } from '../types/api';

const BASE = '/customer/v1/cart';

export async function fetchCart(): Promise<Result<ApiCart>> {
  return apiClient.get<ApiCart>(BASE);
}

export async function addCartItem(input: {
  menuItemId: string;
  variantId?: string;
  addonIds?: string[];
  quantity: number;
}): Promise<Result<ApiCart>> {
  return apiClient.post<ApiCart>(`${BASE}/items`, input);
}

export async function updateCartItem(
  lineId: string,
  input: { quantity?: number; variantId?: string | null; addonIds?: string[] },
): Promise<Result<ApiCart>> {
  return apiClient.patch<ApiCart>(
    `${BASE}/items/${encodeURIComponent(lineId)}`,
    input,
  );
}

export async function removeCartItem(lineId: string): Promise<Result<ApiCart>> {
  return apiClient.delete<ApiCart>(
    `${BASE}/items/${encodeURIComponent(lineId)}`,
  );
}

export async function clearServerCart(): Promise<Result<ApiCart>> {
  return apiClient.delete<ApiCart>(BASE);
}

export async function applyCartCoupon(code: string): Promise<Result<ApiCart>> {
  return apiClient.post<ApiCart>(`${BASE}/apply-coupon`, { code });
}

export async function removeCartCoupon(): Promise<Result<ApiCart>> {
  return apiClient.delete<ApiCart>(`${BASE}/coupon`);
}

export async function validateCart(): Promise<
  Result<{ valid: boolean; issues?: unknown[]; cart: ApiCart }>
> {
  return apiClient.post(`${BASE}/validate`);
}
