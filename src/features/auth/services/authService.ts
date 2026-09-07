import { apiClient } from '@/services/api';
import { getDeviceId } from '@/services/session/sessionStore';
import type {
  AuthTokens,
  AuthUserSummary,
  LoginOtpResponse,
} from '../types/auth';
import { normalizeAuthUser } from '../types/auth';
import type { Result } from '@/types';

const AUTH_BASE = '/customer/v1';

export async function requestOtp(
  phone: string,
): Promise<Result<LoginOtpResponse>> {
  return apiClient.post<LoginOtpResponse>(
    `${AUTH_BASE}/login`,
    { phone },
    { skipAuth: true, skipRefresh: true },
  );
}

export async function verifyOtp(input: {
  phone: string;
  otp: string;
  verificationToken: string;
}): Promise<Result<AuthTokens>> {
  const deviceId = await getDeviceId();
  const result = await apiClient.post<AuthTokens & { user: Record<string, unknown> }>(
    `${AUTH_BASE}/verify`,
    {
      phone: input.phone,
      otp: input.otp,
      verificationToken: input.verificationToken,
      deviceId,
    },
    { skipAuth: true, skipRefresh: true },
  );

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: {
      ...result.data,
      user: normalizeAuthUser(
        (result.data.user ?? {}) as unknown as Record<string, unknown>,
      ),
    },
  };
}

export async function resendOtp(
  phone: string,
): Promise<Result<LoginOtpResponse>> {
  return apiClient.post<LoginOtpResponse>(
    `${AUTH_BASE}/resend-otp`,
    { phone },
    { skipAuth: true, skipRefresh: true },
  );
}

export async function logoutSession(): Promise<Result<unknown>> {
  return apiClient.post(`${AUTH_BASE}/logout`, undefined);
}

export async function getMe(): Promise<Result<AuthUserSummary>> {
  const result = await apiClient.get<Record<string, unknown>>(`${AUTH_BASE}/me`);
  if (!result.success) {
    return result;
  }
  return { success: true, data: normalizeAuthUser(result.data) };
}

/**
 * TODO(Phase later): register FCM via POST /customer/v1/fcm-token after Firebase approval.
 */
export async function registerFcmTokenPlaceholder(): Promise<void> {
  return;
}
