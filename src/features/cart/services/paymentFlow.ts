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
    typeof checkout.orderId === 'string' &&
    checkout.orderId.length > 0
  );
}

export function resolvePaymentCheckout(params: {
  createCheckout?: ApiPaymentCheckout | null;
  paymentCheckout?: ApiPaymentCheckout | null;
}): ApiPaymentCheckout | undefined {
  return params.createCheckout ?? params.paymentCheckout ?? undefined;
}

export function buildRazorpayCheckoutOptions(checkout: ApiPaymentCheckout): {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  theme: { color: string };
} {
  return {
    key: checkout.keyId,
    amount: checkout.amount,
    currency: checkout.currency || 'INR',
    order_id: checkout.orderId,
    name: checkout.name?.trim() || 'SpicyLane',
    description: 'SpicyLane order',
    theme: { color: colors.primary },
  };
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
