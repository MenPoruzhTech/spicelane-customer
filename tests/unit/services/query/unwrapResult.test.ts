import { toApiError, unwrapResult } from '@/services/query/unwrapResult';
import type { ApiError, Result } from '@/types';

describe('unwrapResult', () => {
  it('returns data on success', async () => {
    const result: Result<number> = { success: true, data: 42 };
    await expect(unwrapResult(result)).resolves.toBe(42);
  });

  it('throws QueryResultError on failure', async () => {
    const apiError: ApiError = {
      code: 'NOT_FOUND',
      message: 'Missing',
    };
    const result: Result<number> = { success: false, error: apiError };
    await expect(unwrapResult(result)).rejects.toMatchObject({
      apiError,
      message: 'Missing',
    });
  });
});

describe('toApiError', () => {
  it('maps unknown errors to UNKNOWN_ERROR', () => {
    expect(toApiError(new Error('boom'))).toEqual({
      code: 'UNKNOWN_ERROR',
      message: 'Something went wrong. Please try again.',
    });
  });
});
