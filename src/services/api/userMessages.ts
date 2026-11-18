const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

const SERVER_CODE_MESSAGES: Record<string, string> = {
  OTP_INVALID: 'That code is incorrect. Please try again.',
  OTP_EXPIRED: 'That code has expired. Request a new one.',
  SESSION_REVOKED: 'Your session has ended. Please sign in again.',
  UNAUTHORIZED: 'Please sign in again to continue.',
  FORBIDDEN: 'You do not have permission to do that.',
  NOT_FOUND: 'We could not find what you were looking for.',
  VALIDATION_ERROR: 'Please check your details and try again.',
  ADDRESS_IN_USE:
    'This address is linked to an order and cannot be deleted yet.',
  NETWORK_ERROR: 'No internet connection. Check your network and try again.',
  TIMEOUT: 'The request timed out. Please try again.',
  SERVER_ERROR: 'Something went wrong on our side. Please try again.',
  ITEM_UNAVAILABLE: 'This item is unavailable right now.',
  CART_RESTAURANT_MISMATCH:
    'Your cart can only have items from one restaurant. Clear the cart to continue.',
  INVENTORY_INSUFFICIENT: 'Not enough stock for this item.',
  CART_EMPTY: 'Your cart is empty.',
  OUTSIDE_DELIVERY_RADIUS:
    'This address is outside our delivery area. Choose another address.',
  PAYMENT_METHOD_NOT_ALLOWED:
    'This payment method is not available for your account right now.',
  CONFLICT: 'That action has already been completed.',
  IDEMPOTENCY_CONFLICT: 'Your order is already being processed. Please wait.',
};

export function toUserFacingMessage(
  serverCode?: string,
  serverMessage?: string,
): string {
  const code = (serverCode ?? '').toUpperCase();
  if (
    code === 'OUTSIDE_DELIVERY_RADIUS' &&
    serverMessage &&
    serverMessage.toLowerCase().includes('delivery radius')
  ) {
    return serverMessage;
  }

  if (code && SERVER_CODE_MESSAGES[code]) {
    return SERVER_CODE_MESSAGES[code];
  }

  if (serverMessage && !looksTechnical(serverMessage)) {
    return serverMessage;
  }

  return DEFAULT_MESSAGE;
}

function looksTechnical(message: string): boolean {
  return (
    /axios|fetch|ECONNREFUSED|ENOTFOUND|status code|TypeError|stack/i.test(
      message,
    ) || message.length > 180
  );
}
