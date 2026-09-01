import { apiConfig } from './apiConfig';
import {
  getAuthHeaders,
  normalizeFetchError,
  normalizeHttpError,
} from './interceptors';
import type { RequestConfig, ApiResponse } from './types';
import type { Result } from '@/types';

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
  ): Promise<Result<T>> {
    const controller = new AbortController();
    const timeout = config?.timeout ?? this.defaultTimeout;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const authHeaders = await getAuthHeaders();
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

      if (!response.ok) {
        let errorMessage: string | undefined;
        try {
          const errorBody = await response.json();
          errorMessage = errorBody?.message;
        } catch {
          // Response body is not JSON
        }
        return {
          success: false,
          error: normalizeHttpError(response.status, errorMessage),
        };
      }

      const data = (await response.json()) as T;
      const result: ApiResponse<T> = { data, status: response.status };
      return { success: true, data: result.data };
    } catch (error) {
      clearTimeout(timeoutId);
      return { success: false, error: normalizeFetchError(error) };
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

  delete<T>(path: string, config?: RequestConfig): Promise<Result<T>> {
    return this.request<T>('DELETE', path, undefined, config);
  }
}

export const apiClient = new ApiClient();
