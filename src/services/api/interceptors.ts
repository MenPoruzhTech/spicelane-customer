import { createApiError } from './errors';
import { toUserFacingMessage } from './userMessages';

type AuthTokenProvider = () => Promise<string | null>;
type SessionRevokedHandler = () => void | Promise<void>;

let authTokenProvider: AuthTokenProvider | null = null;
let sessionRevokedHandler: SessionRevokedHandler | null = null;

export function setAuthTokenProvider(provider: AuthTokenProvider): void {
  authTokenProvider = provider;
}

export function setSessionRevokedHandler(
  handler: SessionRevokedHandler | null,
): void {
  sessionRevokedHandler = handler;
}

export async function notifySessionRevoked(): Promise<void> {
  if (sessionRevokedHandler) {
    await sessionRevokedHandler();
  }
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
      return createApiError(
        'TIMEOUT',
        toUserFacingMessage('TIMEOUT'),
      );
    }
    return createApiError(
      'NETWORK_ERROR',
      toUserFacingMessage('NETWORK_ERROR'),
    );
  }
  return createApiError(
    'UNKNOWN_ERROR',
    toUserFacingMessage(undefined, undefined),
  );
}

export function normalizeHttpError(
  status: number,
  message?: string,
  serverCode?: string,
): ReturnType<typeof createApiError> {
  const userMessage = toUserFacingMessage(serverCode, message);

  switch (status) {
    case 401:
      return createApiError('UNAUTHORIZED', userMessage, status, {
        serverCode,
      });
    case 403:
      return createApiError('FORBIDDEN', userMessage, status, {
        serverCode,
      });
    case 404:
      return createApiError('NOT_FOUND', userMessage, status, {
        serverCode,
      });
    case 409:
      return createApiError('CONFLICT', userMessage, status, {
        serverCode,
      });
    case 422:
      return createApiError('VALIDATION_ERROR', userMessage, status, {
        serverCode,
      });
    default:
      if (status >= 500) {
        return createApiError('SERVER_ERROR', userMessage, status, {
          serverCode,
        });
      }
      return createApiError('UNKNOWN_ERROR', userMessage, status, {
        serverCode,
      });
  }
}
