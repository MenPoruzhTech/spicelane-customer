import { formatCurrency } from '@/utils/formatCurrency';

export interface CancelOrderCancellation {
  afterPickup: boolean;
  cancellationFee: number;
  refundAmount: number;
  customerCancelReason?: string;
}

export interface CancelOrderResult {
  order?: unknown;
  cancellation?: CancelOrderCancellation | null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function asMoney(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Parse cancel API `data` — never invent fees; missing → zeros. */
export function parseCancelOrderResult(data: unknown): CancelOrderResult {
  const row = asRecord(data);
  if (!row) {
    return {};
  }
  const cancellation = asRecord(row.cancellation);
  if (!cancellation) {
    return { order: row.order };
  }
  return {
    order: row.order,
    cancellation: {
      afterPickup: Boolean(cancellation.afterPickup),
      cancellationFee: asMoney(cancellation.cancellationFee),
      refundAmount: asMoney(cancellation.refundAmount),
      customerCancelReason:
        typeof cancellation.customerCancelReason === 'string'
          ? cancellation.customerCancelReason
          : undefined,
    },
  };
}

/** User-facing copy from server cancellation fields only. */
export function formatCancelOutcomeMessage(
  cancellation: CancelOrderCancellation | null | undefined,
): string {
  if (!cancellation) {
    return 'Your order has been cancelled.';
  }
  const fee = cancellation.cancellationFee;
  const refund = cancellation.refundAmount;
  if (fee > 0) {
    return `Cancellation fee ${formatCurrency(fee)}. Refund ${formatCurrency(refund)}.`;
  }
  if (refund > 0) {
    return `Refund ${formatCurrency(refund)}.`;
  }
  return 'Your order has been cancelled.';
}
