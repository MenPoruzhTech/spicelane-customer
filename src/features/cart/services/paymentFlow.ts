import { colors } from '@/design-system/colors';
import type { Result } from '@/types';
import type { ApiPaymentCheckout } from '../types/api';

export type PaymentSettleStatus = 'PAID' | 'FAILED' | 'TIMEOUT' | 'ERROR';

export interface PaymentSettleResult {
  status: PaymentSettleStatus;
  paymentStatus?: string;
}

export function isRazorpayCheckout(
  checkout: ApiPaymentCheckout | null | undefined,
): checkout is ApiPaymentCheckout {
  return (
    checkout != null &&
    checkout.provider === 'razorpay' &&
    typeof checkout.keyId === 'string' &&
    checkout.keyId.length > 0 &&
    typeof checkout.amount === 'number' &&
    Number.isFinite(checkout.amount) &&
    checkout.amount >= 100
  );
}

export function resolvePaymentCheckout(params: {
  createCheckout?: ApiPaymentCheckout | null;
  paymentCheckout?: ApiPaymentCheckout | null;
}): ApiPaymentCheckout | undefined {
  return params.createCheckout ?? params.paymentCheckout ?? undefined;
}

/**
 * TEST PURPOSE ONLY — builds Checkout from public RAZORPAY_KEY_ID in app .env
 * when the API does not return paymentCheckout (e.g. server still on dummy).
 * Never add RAZORPAY_KEY_SECRET to the app. Prefer server paymentCheckout in prod.
 */
export function buildTestEnvPaymentCheckout(params: {
  keyId: string;
  amountInr: number;
  name?: string;
}): ApiPaymentCheckout | undefined {
  const keyId = params.keyId.trim();
  if (!keyId) {
    return undefined;
  }
  const amountPaise = Math.round(Number(params.amountInr) * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    return undefined;
  }
  return {
    provider: 'razorpay',
    keyId,
    amount: amountPaise,
    currency: 'INR',
    name: params.name ?? 'Spicy Lane',
    testFallback: true,
  };
}

export function buildRazorpayCheckoutOptions(checkout: ApiPaymentCheckout): {
  key: string;
  amount: number;
  currency: string;
  order_id?: string;
  name: string;
  description: string;
  theme: { color: string };
} {
  const options: {
    key: string;
    amount: number;
    currency: string;
    order_id?: string;
    name: string;
    description: string;
    theme: { color: string };
  } = {
    key: checkout.keyId,
    amount: checkout.amount,
    currency: checkout.currency || 'INR',
    name: checkout.name?.trim() || 'SpicyLane',
    description: checkout.testFallback
      ? 'SpicyLane order (TEST fallback)'
      : 'SpicyLane order',
    theme: { color: colors.primary },
  };
  if (checkout.orderId) {
    options.order_id = checkout.orderId;
  }
  return options;
}

function paymentRecordStatus(
  payment: unknown,
): string | undefined {
  if (payment == null || typeof payment !== 'object') {
    return undefined;
  }
  const status = (payment as { status?: unknown }).status;
  return typeof status === 'string' ? status : undefined;
}

export async function pollOrderPaymentUntilSettled(params: {
  orderId: string;
  startPayment: (orderId: string) => Promise<
    Result<{
      alreadyPaid?: boolean;
      failed?: boolean;
      payment?: unknown;
      order?: { id: string; orderNumber?: string };
    }>
  >;
  getOrder: (
    orderId: string,
  ) => Promise<Result<{ paymentStatus?: string | null }>>;
  sleep?: (ms: number) => Promise<void>;
  maxAttempts?: number;
  intervalMs?: number;
}): Promise<PaymentSettleResult> {
  const sleep = params.sleep ?? ((ms: number) => new Promise(r => setTimeout(r, ms)));
  const maxAttempts = params.maxAttempts ?? 30;
  const intervalMs = params.intervalMs ?? 1500;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const payResult = await params.startPayment(params.orderId);
    if (payResult.success) {
      if (payResult.data.alreadyPaid) {
        return { status: 'PAID', paymentStatus: 'PAID' };
      }
      if (payResult.data.failed) {
        return { status: 'FAILED', paymentStatus: 'FAILED' };
      }
      const payStatus = paymentRecordStatus(payResult.data.payment);
      if (payStatus === 'PAID') {
        return { status: 'PAID', paymentStatus: 'PAID' };
      }
      if (payStatus === 'FAILED') {
        return { status: 'FAILED', paymentStatus: 'FAILED' };
      }
    }

    const orderResult = await params.getOrder(params.orderId);
    if (orderResult.success) {
      const status = orderResult.data.paymentStatus ?? undefined;
      if (status === 'PAID') {
        return { status: 'PAID', paymentStatus: status };
      }
      if (status === 'FAILED') {
        return { status: 'FAILED', paymentStatus: status };
      }
    } else if (!payResult.success) {
      return { status: 'ERROR' };
    }

    if (attempt < maxAttempts - 1) {
      await sleep(intervalMs);
    }
  }

  return { status: 'TIMEOUT' };
}
