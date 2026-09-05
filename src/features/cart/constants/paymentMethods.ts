export type PaymentMethodId = 'cod' | 'upi';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  description: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay at your doorstep',
  },
  {
    id: 'upi',
    label: 'UPI',
    description: 'Pay using UPI',
  },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethodId = 'cod';

export function getPaymentMethod(id: PaymentMethodId): PaymentMethodOption {
  return PAYMENT_METHODS.find(method => method.id === id) ?? PAYMENT_METHODS[0];
}
