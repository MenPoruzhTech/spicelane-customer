import {
  formatCancelOutcomeMessage,
  parseCancelOrderResult,
} from '@/features/orders/utils/cancelOutcome';

describe('parseCancelOrderResult', () => {
  it('reads cancellationFee and refundAmount from server payload', () => {
    const parsed = parseCancelOrderResult({
      order: { id: 'o1', status: 'CUSTOMER_CANCELLED' },
      cancellation: {
        afterPickup: true,
        cancellationFee: 60,
        refundAmount: 140,
        customerCancelReason: 'Changed mind',
      },
    });

    expect(parsed.cancellation).toEqual({
      afterPickup: true,
      cancellationFee: 60,
      refundAmount: 140,
      customerCancelReason: 'Changed mind',
    });
  });

  it('defaults missing fee fields to zero', () => {
    const parsed = parseCancelOrderResult({
      cancellation: { afterPickup: false },
    });
    expect(parsed.cancellation?.cancellationFee).toBe(0);
    expect(parsed.cancellation?.refundAmount).toBe(0);
  });

  it('handles empty payload', () => {
    expect(parseCancelOrderResult(null)).toEqual({});
  });
});

describe('formatCancelOutcomeMessage', () => {
  it('shows fee and refund when fee > 0', () => {
    const msg = formatCancelOutcomeMessage({
      afterPickup: true,
      cancellationFee: 60,
      refundAmount: 140,
    });
    expect(msg).toContain('60');
    expect(msg).toContain('140');
    expect(msg.toLowerCase()).toContain('fee');
    expect(msg.toLowerCase()).toContain('refund');
  });

  it('shows refund only when fee is 0', () => {
    const msg = formatCancelOutcomeMessage({
      afterPickup: false,
      cancellationFee: 0,
      refundAmount: 200,
    });
    expect(msg.toLowerCase()).toContain('refund');
    expect(msg).toContain('200');
  });

  it('falls back when no cancellation', () => {
    expect(formatCancelOutcomeMessage(undefined)).toBe(
      'Your order has been cancelled.',
    );
  });
});
