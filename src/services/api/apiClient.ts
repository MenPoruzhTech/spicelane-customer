import { apiConfig } from './apiConfig';
import {
  isServiceOutageError,
  markApiReachable,
  markApiUnreachable,
} from './apiAvailability';
import { parseServerEnvelope } from './envelope';
import {
  getAuthHeaders,
  normalizeFetchError,
  notifySessionRevoked,
} from './interceptors';
import type { RequestConfig } from './types';
import type { Result } from '@/types';
import { secureStorage } from '@/services/storage';
import { SESSION_KEYS } from '@/services/session/sessionKeys';

type TokenPair = {
  accessToken: string;
  refreshToken: string;
  expiresIn?: string;
  sessionId?: string;
};

let refreshInFlight: Promise<boolean> | null = null;

async function readRefreshToken(): Promise<string | null> {
  return secureStorage.getSecureItem(SESSION_KEYS.refreshToken);
}

async function persistTokens(tokens: TokenPair): Promise<void> {
  await secureStorage.setSecureItem(
    SESSION_KEYS.accessToken,
    tokens.accessToken,
  );
  await secureStorage.setSecureItem(
    SESSION_KEYS.refreshToken,
    tokens.refreshToken,
  );
  if (tokens.sessionId) {
    await secureStorage.setSecureItem(SESSION_KEYS.sessionId, tokens.sessionId);
  }
}

async function tryRefreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const refreshToken = await readRefreshToken();
    if (!refreshToken) {
      return false;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      apiConfig.timeout,
    );

    try {
      const response = await fetch(
        `${apiConfig.baseUrl}/customer/v1/refresh`,
        {
          method: 'POST',
          headers: { ...apiConfig.headers },
          body: JSON.stringify({ refreshToken }),
          signal: controller.signal,
        },
      );
      clearTimeout(timeoutId);

      let body: unknown;
      try {
        body = await response.json();
      } catch {
        body = null;
      }

      const parsed = parseServerEnvelope<TokenPair>(body, response.status);
      if (!parsed.ok || !parsed.data?.accessToken || !parsed.data?.refreshToken) {
        return false;
      }

      await persistTokens(parsed.data);
      return true;
    } catch {
      clearTimeout(timeoutId);
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

class ApiClient {
  private baseUrl: string;
  private defaultTimeout: number;
  private defaultHeaders: Record<string, string>;

  constructor() {
    this.baseUrl = apiConfig.baseUrl;
    this.defaultTimeout = apiConfig.timeout;
    this.defaultHeaders = { ...apiConfig.headers };
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    config?: RequestConfig,
    isRetry = false,
  ): Promise<Result<T>> {
    const controller = new AbortController();
    const timeout = config?.timeout ?? this.defaultTimeout;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const authHeaders = config?.skipAuth ? {} : await getAuthHeaders();
      const hadBearer = Boolean(authHeaders.Authorization);
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          ...this.defaultHeaders,
          ...authHeaders,
          ...config?.headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: config?.signal ?? controller.signal,
      });

      clearTimeout(timeoutId);

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }

      const parsed = parseServerEnvelope<T>(responseBody, response.status);

      // Only refresh/revoke when we actually sent a Bearer token.
      // Unauthenticated probes must not wipe a session that just logged in.
      if (
        !parsed.ok &&
        parsed.error.code === 'UNAUTHORIZED' &&
        hadBearer &&
        !config?.skipAuth &&
        !config?.skipRefresh &&
        !isRetry
      ) {
        const refreshed = await tryRefreshAccessToken();
        if (refreshed) {
          return this.request<T>(method, path, body, config, true);
        }
        await notifySessionRevoked();
        return { success: false, error: parsed.error };
      }

      if (!parsed.ok) {
        if (
          !config?.skipAvailabilityTracking &&
          isServiceOutageError(parsed.error)
        ) {
          markApiUnreachable();
        }
        return { success: false, error: parsed.error };
      }

      if (!config?.skipAvailabilityTracking) {
        markApiReachable();
      }
      return { success: true, data: parsed.data };
    } catch (error) {
      clearTimeout(timeoutId);
      const normalized = normalizeFetchError(error);
      if (
        !config?.skipAvailabilityTracking &&
        isServiceOutageError(normalized)
      ) {
        markApiUnreachable();
      }
      return { success: false, error: normalized };
    }
  }

  get<T>(path: string, config?: RequestConfig): Promise<Result<T>> {
    return this.request<T>('GET', path, undefined, config);
  }

  post<T>(
    path: string,
    body?: unknown,
    config?: RequestConfig,
  ): Promise<Result<T>> {
    return this.request<T>('POST', path, body, config);
  }

  put<T>(
    path: string,
    body?: unknown,
    config?: RequestConfig,
  ): Promise<Result<T>> {
    return this.request<T>('PUT', path, body, config);
  }

  patch<T>(
    path: string,
    body?: unknown,
    config?: RequestConfig,
  ): Promise<Result<T>> {
    return this.request<T>('PATCH', path, body, config);
  }

  delete<T>(
    path: string,
    body?: unknown,
    config?: RequestConfig,
  ): Promise<Result<T>> {
    return this.request<T>('DELETE', path, body, config);
  }
}

export const apiClient = new ApiClient();
