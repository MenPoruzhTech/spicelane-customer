import { apiClient } from '@/services/api';
import type { Result } from '@/types';

const BASE = '/customer/v1';

export interface ApiCustomerProfile {
  customerId?: string;
  id?: string;
  phone?: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  dateOfBirth?: string | null;
  isVerified?: boolean;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  profileImageUrl?: string;
}

export async function fetchProfile(): Promise<Result<ApiCustomerProfile>> {
  return apiClient.get<ApiCustomerProfile>(`${BASE}/profile`);
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<Result<ApiCustomerProfile>> {
  return apiClient.patch<ApiCustomerProfile>(`${BASE}/profile`, input);
}

export async function presignProfileImage(input: {
  fileName: string;
  contentType: string;
}): Promise<Result<Record<string, unknown>>> {
  return apiClient.post<Record<string, unknown>>(
    `${BASE}/uploads/presign`,
    input,
  );
}
