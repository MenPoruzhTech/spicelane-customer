import { startOrderPayment } from '@/features/cart/services/checkoutApi';
import {
  isRazorpayCheckout,
  pollOrderPaymentUntilSettled,
} from '@/features/cart/services/paymentFlow';
import { openRazorpayCheckout } from '@/features/cart/services/razorpayCheckout';
import { getOrder } from './ordersApi';
import { showToast } from '@/services/feedback/feedbackBus';

export async function retryOrderPayment(orderId: string): Promise<boolean> {
  const startResult = await startOrderPayment(orderId);
  if (!startResult.success) {
    showToast({
      title: 'Payment',
      message: startResult.error.message,
      variant: 'error',
    });
    return false;
  }

  if (startResult.data.alreadyPaid) {
    showToast({
      title: 'Payment',
      message: 'Payment is already completed for this order.',
      variant: 'success',
    });
    return true;
  }

  if (startResult.data.failed) {
    showToast({
      title: 'Payment failed',
      message: 'Payment failed for this order.',
      variant: 'error',
    });
    return false;
  }

  const checkout = startResult.data.paymentCheckout;
  if (!isRazorpayCheckout(checkout)) {
    showToast({
      title: 'Payment',
      message: 'Unable to start online payment. Please try again.',
      variant: 'error',
    });
    return false;
  }

  const sdkResult = await openRazorpayCheckout(checkout);
  if (!sdkResult.ok) {
    showToast({
      title: 'Payment',
      message: sdkResult.cancelled
        ? 'Payment cancelled. You can pay anytime before delivery.'
        : sdkResult.message || 'Payment could not be completed.',
      variant: sdkResult.cancelled ? 'warning' : 'error',
    });
    return false;
  }

  const settled = await pollOrderPaymentUntilSettled({
    orderId,
    startPayment: startOrderPayment,
    getOrder,
  });

  if (settled.status === 'PAID') {
    showToast({
      title: 'Payment successful',
      message: 'Your payment has been confirmed.',
      variant: 'success',
    });
    return true;
  }

  if (settled.status === 'FAILED') {
    showToast({
      title: 'Payment failed',
      message: 'Payment failed. Please try again.',
      variant: 'error',
    });
    return false;
  }

  showToast({
    title: 'Payment pending',
    message: 'Payment is being verified. Pull to refresh in a moment.',
    variant: 'warning',
  });
  return false;
}
