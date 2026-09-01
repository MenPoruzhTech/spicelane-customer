import type { ApiError, ApiErrorCode } from '@/types';

export type { ApiError, ApiErrorCode };

export function createApiError(
  code: ApiErrorCode,
  message: string,
  statusCode?: number,
  details?: Record<string, unknown>,
): ApiError {
  return { code, message, statusCode, details };
}

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
}
