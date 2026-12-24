import {
  buildRazorpayCheckoutOptions,
  buildTestEnvPaymentCheckout,
  isRazorpayCheckout,
  pollOrderPaymentUntilSettled,
  resolvePaymentCheckout,
} from '@/features/cart/services/paymentFlow';
import type { ApiPaymentCheckout } from '@/features/cart/types/api';
import type { Result } from '@/types';

const razorpayCheckout: ApiPaymentCheckout = {
  provider: 'razorpay',
  keyId: 'rzp_test_abc',
  orderId: 'order_XYZ',
  amount: 49900,
  currency: 'INR',
  transactionId: 'order_XYZ',
  name: 'Spicy Lane',
};

describe('isRazorpayCheckout', () => {
  it('accepts razorpay checkout with key and amount', () => {
    expect(isRazorpayCheckout(razorpayCheckout)).toBe(true);
  });

  it('accepts test fallback without order id', () => {
    expect(
      isRazorpayCheckout({
        provider: 'razorpay',
        keyId: 'rzp_test_abc',
        amount: 49900,
        currency: 'INR',
        testFallback: true,
      }),
    ).toBe(true);
  });

  it('rejects missing or non-razorpay payload', () => {
    expect(isRazorpayCheckout(undefined)).toBe(false);
    expect(
      isRazorpayCheckout({
        ...razorpayCheckout,
        provider: 'dummy',
      }),
    ).toBe(false);
    expect(
      isRazorpayCheckout({
        ...razorpayCheckout,
        keyId: '',
      }),
    ).toBe(false);
    expect(
      isRazorpayCheckout({
        ...razorpayCheckout,
        amount: 50,
      }),
    ).toBe(false);
  });
});

describe('resolvePaymentCheckout', () => {
  it('prefers create-order paymentCheckout', () => {
    expect(
      resolvePaymentCheckout({
        createCheckout: razorpayCheckout,
        paymentCheckout: undefined,
      }),
    ).toEqual(razorpayCheckout);
  });

  it('falls back to start-payment paymentCheckout', () => {
    expect(
      resolvePaymentCheckout({
        createCheckout: undefined,
        paymentCheckout: razorpayCheckout,
      }),
    ).toEqual(razorpayCheckout);
  });
});

describe('buildTestEnvPaymentCheckout', () => {
  it('builds paise checkout from public key and INR amount', () => {
    expect(
      buildTestEnvPaymentCheckout({
        keyId: 'rzp_test_abc',
        amountInr: 499,
      }),
    ).toEqual({
      provider: 'razorpay',
      keyId: 'rzp_test_abc',
      amount: 49900,
      currency: 'INR',
      name: 'Spicy Lane',
      testFallback: true,
    });
  });

  it('returns undefined when key missing', () => {
    expect(
      buildTestEnvPaymentCheckout({ keyId: '  ', amountInr: 100 }),
    ).toBeUndefined();
  });
});

describe('buildRazorpayCheckoutOptions', () => {
  it('maps server checkout to SDK options (amount in paise)', () => {
    expect(buildRazorpayCheckoutOptions(razorpayCheckout)).toEqual({
      key: 'rzp_test_abc',
      amount: 49900,
      currency: 'INR',
      order_id: 'order_XYZ',
      name: 'Spicy Lane',
      description: 'SpicyLane order',
      theme: { color: '#E31E24' },
    });
  });

  it('omits order_id for test fallback', () => {
    const options = buildRazorpayCheckoutOptions({
      provider: 'razorpay',
      keyId: 'rzp_test_abc',
      amount: 10000,
      currency: 'INR',
      testFallback: true,
    });
    expect(options.order_id).toBeUndefined();
    expect(options.description).toContain('TEST');
  });
});

describe('pollOrderPaymentUntilSettled', () => {
  it('returns PAID when start-payment reports alreadyPaid', async () => {
    const startPayment = jest.fn(async () => ({
      success: true as const,
      data: { order: { id: 'o1' }, alreadyPaid: true },
    }));
    const getOrder = jest.fn();

    const result = await pollOrderPaymentUntilSettled({
      orderId: 'o1',
      startPayment,
      getOrder,
      sleep: async () => undefined,
      maxAttempts: 3,
      intervalMs: 0,
    });

    expect(result.status).toBe('PAID');
    expect(getOrder).not.toHaveBeenCalled();
  });

  it('returns PAID when GET order shows paymentStatus PAID', async () => {
    const startPayment = jest.fn(async (): Promise<
      Result<{ order: { id: string }; alreadyPaid?: boolean; failed?: boolean }>
    > => ({
      success: true,
      data: { order: { id: 'o1' } },
    }));
    const getOrder = jest
      .fn()
      .mockResolvedValueOnce({
        success: true,
        data: { id: 'o1', paymentStatus: 'PENDING' },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { id: 'o1', paymentStatus: 'PAID' },
      });

    const result = await pollOrderPaymentUntilSettled({
      orderId: 'o1',
      startPayment,
      getOrder,
      sleep: async () => undefined,
      maxAttempts: 5,
      intervalMs: 0,
    });

    expect(result.status).toBe('PAID');
    expect(getOrder).toHaveBeenCalledTimes(2);
  });

  it('returns FAILED when payment reports failed', async () => {
    const startPayment = jest.fn(async () => ({
      success: true as const,
      data: { order: { id: 'o1' }, failed: true },
    }));

    const result = await pollOrderPaymentUntilSettled({
      orderId: 'o1',
      startPayment,
      getOrder: jest.fn(),
      sleep: async () => undefined,
      maxAttempts: 3,
      intervalMs: 0,
    });

    expect(result.status).toBe('FAILED');
  });

  it('returns TIMEOUT when never settles', async () => {
    const startPayment = jest.fn(async () => ({
      success: true as const,
      data: { order: { id: 'o1' } },
    }));
    const getOrder = jest.fn(async () => ({
      success: true as const,
      data: { id: 'o1', paymentStatus: 'PENDING' },
    }));

    const result = await pollOrderPaymentUntilSettled({
      orderId: 'o1',
      startPayment,
      getOrder,
      sleep: async () => undefined,
      maxAttempts: 2,
      intervalMs: 0,
    });

    expect(result.status).toBe('TIMEOUT');
    expect(startPayment).toHaveBeenCalledTimes(2);
  });
});
