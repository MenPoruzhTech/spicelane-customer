import RazorpayCheckout from 'react-native-razorpay';
import { logger } from '@/services/monitoring/logger';
import {
  buildRazorpayCheckoutOptions,
  isRazorpayCheckout,
} from './paymentFlow';
import type { ApiPaymentCheckout } from '../types/api';

export type RazorpayCheckoutOutcome =
  | { ok: true; paymentId?: string }
  | { ok: false; cancelled: boolean; message: string };

function isCancelledError(error: unknown): boolean {
  if (error == null || typeof error !== 'object') {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return code === 0 || code === '0' || code === 2 || code === '2';
}

function errorMessage(error: unknown): string {
  if (error == null) {
    return 'Payment failed. Please try again.';
  }
  if (typeof error === 'string') {
    return error;
  }
  if (typeof error === 'object') {
    const description = (error as { description?: unknown }).description;
    if (typeof description === 'string' && description.trim()) {
      return description;
    }
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return 'Payment failed. Please try again.';
}

/**
 * Opens Razorpay Standard Checkout. Never treats SDK success as paid —
 * caller must poll the backend.
 */
export async function openRazorpayCheckout(
  checkout: ApiPaymentCheckout,
): Promise<RazorpayCheckoutOutcome> {
  if (!isRazorpayCheckout(checkout)) {
    logger.warn('razorpay: open skipped — invalid checkout payload');
    return {
      ok: false,
      cancelled: false,
      message: 'Payment checkout is unavailable. Please try again.',
    };
  }

  try {
    logger.info('razorpay: RazorpayCheckout.open calling', {
      order_id: checkout.orderId,
      amount: checkout.amount,
      currency: checkout.currency,
    });
    const options = buildRazorpayCheckoutOptions(checkout);
    const data = await RazorpayCheckout.open(
      // TEST fallback may omit order_id; typings require string.
      options as Parameters<typeof RazorpayCheckout.open>[0],
    );
    const paymentId =
      data && typeof data === 'object'
        ? (data as { razorpay_payment_id?: string }).razorpay_payment_id
        : undefined;
    logger.info('razorpay: Checkout success', {
      hasPaymentId: Boolean(paymentId),
    });
    return { ok: true, paymentId };
  } catch (error) {
    if (isCancelledError(error)) {
      logger.info('razorpay: user cancelled Checkout');
      return {
        ok: false,
        cancelled: true,
        message: 'Payment cancelled.',
      };
    }
    logger.error('razorpay: Checkout error', {
      message: errorMessage(error),
    });
    return {
      ok: false,
      cancelled: false,
      message: errorMessage(error),
    };
  }
}
