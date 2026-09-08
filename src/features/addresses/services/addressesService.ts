import { apiClient } from '@/services/api';
import { createApiError } from '@/services/api/errors';
import type { Result } from '@/types';
import type {
  ApiCustomerAddress,
  CreateAddressInput,
  SavedAddress,
  AddressLabel,
} from '../types/address';

const BASE = '/customer/v1/addresses';

function toLabel(raw: string): AddressLabel {
  if (raw === 'Home' || raw === 'Work' || raw === 'Other' || raw === 'Current') {
    return raw;
  }
  return 'Other';
}

function formatAddressLine(address: ApiCustomerAddress): string {
  return [
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    address.city,
    address.state,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(', ');
}

export function mapApiAddress(address: ApiCustomerAddress): SavedAddress {
  return {
    id: address.id,
    label: toLabel(address.label),
    addressLine: formatAddressLine(address),
    isDefault: address.isDefault,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 ?? undefined,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    latitude: Number(address.latitude),
    longitude: Number(address.longitude),
  };
}

function asAddressArray(data: unknown): ApiCustomerAddress[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (
    data &&
    typeof data === 'object' &&
    Array.isArray((data as { items?: unknown }).items)
  ) {
    return (data as { items: ApiCustomerAddress[] }).items;
  }
  return [];
}

export async function listAddresses(): Promise<Result<SavedAddress[]>> {
  const result = await apiClient.get<unknown>(`${BASE}?page=1&limit=50`);
  if (!result.success) {
    return result;
  }
  return {
    success: true,
    data: asAddressArray(result.data).map(mapApiAddress),
  };
}

export async function createAddress(
  input: CreateAddressInput,
): Promise<Result<SavedAddress>> {
  const result = await apiClient.post<ApiCustomerAddress>(BASE, {
    label: input.label,
    addressLine1: input.addressLine1,
    addressLine2: input.addressLine2,
    landmark: input.landmark,
    city: input.city,
    state: input.state,
    postalCode: input.postalCode,
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    isDefault: input.isDefault ?? false,
  });
  if (!result.success) {
    return result;
  }
  if (!result.data || typeof result.data !== 'object' || !('id' in result.data)) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Address was saved but the server response was invalid.',
      ),
    };
  }
  return { success: true, data: mapApiAddress(result.data) };
}

export async function deleteAddress(id: string): Promise<Result<unknown>> {
  return apiClient.delete(`${BASE}/${encodeURIComponent(id)}`);
}

export async function setDefaultAddress(
  id: string,
): Promise<Result<SavedAddress>> {
  const result = await apiClient.patch<ApiCustomerAddress>(
    `${BASE}/${encodeURIComponent(id)}/default`,
  );
  if (!result.success) {
    return result;
  }
  return { success: true, data: mapApiAddress(result.data) };
}

export async function updateAddress(
  id: string,
  input: CreateAddressInput,
): Promise<Result<SavedAddress>> {
  const result = await apiClient.patch<ApiCustomerAddress>(
    `${BASE}/${encodeURIComponent(id)}`,
    {
      label: input.label,
      addressLine1: input.addressLine1,
      addressLine2: input.addressLine2,
      landmark: input.landmark,
      city: input.city,
      state: input.state,
      postalCode: input.postalCode,
      latitude: Number(input.latitude),
      longitude: Number(input.longitude),
      isDefault: input.isDefault,
    },
  );
  if (!result.success) {
    return result;
  }
  return { success: true, data: mapApiAddress(result.data) };
}
