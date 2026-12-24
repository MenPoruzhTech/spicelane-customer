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

  it('maps OUTSIDE_DELIVERY_RADIUS with distanceKm and maxDeliveryDistanceKm details', () => {
    const result = parseServerEnvelope(
      {
        success: false,
        error: {
          code: 'OUTSIDE_DELIVERY_RADIUS',
          message:
            'Sorry for the inconvenience. Your location is not within the delivery radius (50 km). Please choose an address within the radius or contact admin.',
          details: { distanceKm: 200, maxDeliveryDistanceKm: 50 },
        },
      },
      400,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('VALIDATION_ERROR');
      expect(result.error.message).toContain('delivery radius (50 km)');
      expect(result.error.details?.serverCode).toBe('OUTSIDE_DELIVERY_RADIUS');
      expect(result.error.details?.distanceKm).toBe(200);
      expect(result.error.details?.maxDeliveryDistanceKm).toBe(50);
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

  it('preserves friendly radius server message for OUTSIDE_DELIVERY_RADIUS', () => {
    const serverMsg =
      'Sorry for the inconvenience. Your location is not within the delivery radius (50 km). Please choose an address within the radius or contact admin.';
    expect(toUserFacingMessage('OUTSIDE_DELIVERY_RADIUS', serverMsg)).toBe(
      serverMsg,
    );
  });
});
