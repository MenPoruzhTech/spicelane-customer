import { createApiError } from './errors';
import { toUserFacingMessage } from './userMessages';
import type { ApiError } from '@/types';

export interface ServerErrorBody {
  code?: string;
  message?: string;
  details?: unknown;
}

export interface ServerEnvelope<T = unknown> {
  success?: boolean;
  data?: T;
  message?: string;
  error?: ServerErrorBody;
  meta?: Record<string, unknown>;
}

function mapServerCodeToApiError(
  serverCode: string | undefined,
  message: string | undefined,
  statusCode?: number,
  details?: unknown,
): ApiError {
  const normalized = (serverCode ?? '').toUpperCase();
  const userMessage = toUserFacingMessage(normalized, message);
  const extraDetails =
    details && typeof details === 'object'
      ? (details as Record<string, unknown>)
      : undefined;

  switch (normalized) {
    case 'OTP_INVALID':
    case 'OTP_EXPIRED':
    case 'VALIDATION_ERROR':
    case 'OUTSIDE_DELIVERY_RADIUS':
      return createApiError('VALIDATION_ERROR', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
    case 'ADDRESS_IN_USE':
      return createApiError('CONFLICT', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
    case 'UNAUTHORIZED':
    case 'SESSION_REVOKED':
      return createApiError('UNAUTHORIZED', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
    case 'FORBIDDEN':
      return createApiError('FORBIDDEN', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
    case 'NOT_FOUND':
      return createApiError('NOT_FOUND', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
    default:
      if (statusCode === 401) {
        return createApiError('UNAUTHORIZED', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      if (statusCode === 403) {
        return createApiError('FORBIDDEN', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      if (statusCode === 404) {
        return createApiError('NOT_FOUND', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      if (statusCode === 409) {
        return createApiError('CONFLICT', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      if (statusCode === 422) {
        return createApiError('VALIDATION_ERROR', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      if (statusCode !== undefined && statusCode >= 500) {
        return createApiError('SERVER_ERROR', userMessage, statusCode, {
          serverCode: normalized || undefined,
          ...extraDetails,
        });
      }
      return createApiError('UNKNOWN_ERROR', userMessage, statusCode, {
        serverCode: normalized || undefined,
        ...extraDetails,
      });
  }
}

/**
 * Parse a JSON body that may be a Spicy Lane envelope or a bare payload.
 */
export function parseServerEnvelope<T>(
  body: unknown,
  httpStatus: number,
): { ok: true; data: T } | { ok: false; error: ApiError } {
  if (body === null || body === undefined) {
    if (httpStatus >= 200 && httpStatus < 300) {
      return { ok: true, data: null as T };
    }
    return {
      ok: false,
      error: mapServerCodeToApiError(undefined, undefined, httpStatus),
    };
  }

  if (typeof body !== 'object') {
    if (httpStatus >= 200 && httpStatus < 300) {
      return { ok: true, data: body as T };
    }
    return {
      ok: false,
      error: mapServerCodeToApiError(undefined, String(body), httpStatus),
    };
  }

  const envelope = body as ServerEnvelope<T>;

  if (envelope.success === false || (httpStatus >= 400 && envelope.error)) {
    return {
      ok: false,
      error: mapServerCodeToApiError(
        envelope.error?.code,
        envelope.error?.message ?? envelope.message,
        httpStatus,
        envelope.error?.details,
      ),
    };
  }

  if (httpStatus >= 400) {
    return {
      ok: false,
      error: mapServerCodeToApiError(
        envelope.error?.code,
        envelope.error?.message ?? envelope.message,
        httpStatus,
        envelope.error?.details,
      ),
    };
  }

  if ('success' in envelope && envelope.success === true) {
    return { ok: true, data: envelope.data as T };
  }

  // Non-envelope successful JSON body
  return { ok: true, data: body as T };
}
