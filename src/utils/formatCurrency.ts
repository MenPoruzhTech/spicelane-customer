import { SUPPORTED_CURRENCY } from '@/constants';

export function formatCurrency(
  amount: number,
  currency: string = SUPPORTED_CURRENCY,
): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
