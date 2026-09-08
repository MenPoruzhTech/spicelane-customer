import { parseServerEnvelope } from '@/services/api/envelope';
import { toUserFacingMessage } from '@/services/api/userMessages';

describe('parseServerEnvelope', () => {
  it('returns data from a success envelope', () => {
    const result = parseServerEnvelope<{ id: string }>(
      { success: true, data: { id: '1' }, message: 'Success' },
      200,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ id: '1' });
    }
  });

  it('maps success:false with OTP_INVALID', () => {
    const result = parseServerEnvelope(
      {
        success: false,
        error: { code: 'OTP_INVALID', message: 'Bad otp' },
      },
      400,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('VALIDATION_ERROR');
      expect(result.error.message).toBe(
        'That code is incorrect. Please try again.',
      );
      expect(result.error.details?.serverCode).toBe('OTP_INVALID');
    }
  });

  it('maps HTTP 401 without envelope error code', () => {
    const result = parseServerEnvelope({ message: 'nope' }, 401);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('UNAUTHORIZED');
    }
  });
});

describe('toUserFacingMessage', () => {
  it('hides technical messages', () => {
    expect(
      toUserFacingMessage(undefined, 'AxiosError: Request failed with status code 500'),
    ).toBe('Something went wrong. Please try again.');
  });

  it('uses OTP_EXPIRED copy', () => {
    expect(toUserFacingMessage('OTP_EXPIRED')).toBe(
      'That code has expired. Request a new one.',
    );
  });
});
