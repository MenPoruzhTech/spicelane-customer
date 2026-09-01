import { createApiError } from './errors';

type AuthTokenProvider = () => Promise<string | null>;

let authTokenProvider: AuthTokenProvider | null = null;

export function setAuthTokenProvider(provider: AuthTokenProvider): void {
  authTokenProvider = provider;
}

export async function getAuthHeaders(): Promise<Record<string, string>> {
  if (!authTokenProvider) {
    return {};
  }

  const token = await authTokenProvider();
  if (!token) {
    return {};
  }

  return { Authorization: `Bearer ${token}` };
}

export function normalizeFetchError(
  error: unknown,
): ReturnType<typeof createApiError> {
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return createApiError('TIMEOUT', 'Request timed out');
    }
    return createApiError('NETWORK_ERROR', error.message);
  }
  return createApiError('UNKNOWN_ERROR', 'An unexpected error occurred');
}

export function normalizeHttpError(
  status: number,
  message?: string,
): ReturnType<typeof createApiError> {
  const defaultMessage = message ?? 'Request failed';

  switch (status) {
    case 401:
      return createApiError('UNAUTHORIZED', defaultMessage, status);
    case 403:
      return createApiError('FORBIDDEN', defaultMessage, status);
    case 404:
      return createApiError('NOT_FOUND', defaultMessage, status);
    case 409:
      return createApiError('CONFLICT', defaultMessage, status);
    case 422:
      return createApiError('VALIDATION_ERROR', defaultMessage, status);
    default:
      if (status >= 500) {
        return createApiError('SERVER_ERROR', defaultMessage, status);
      }
      return createApiError('UNKNOWN_ERROR', defaultMessage, status);
  }
}
