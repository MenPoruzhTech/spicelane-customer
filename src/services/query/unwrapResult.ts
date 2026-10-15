import type { ApiError, Result } from '@/types';

export class QueryResultError extends Error {
  readonly apiError: ApiError;

  constructor(apiError: ApiError) {
    super(apiError.message);
    this.name = 'QueryResultError';
    this.apiError = apiError;
  }
}

export async function unwrapResult<T>(result: Result<T>): Promise<T> {
  if (!result.success) {
    throw new QueryResultError(result.error);
  }
  return result.data;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof QueryResultError) {
    return error.apiError;
  }
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    'message' in error
  ) {
    return error as ApiError;
  }
  return {
    code: 'UNKNOWN_ERROR',
    message: 'Something went wrong. Please try again.',
  };
}
