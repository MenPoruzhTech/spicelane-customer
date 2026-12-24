import { canCancelOrderStatus } from '@/features/orders/mappers/orderMappers';
import {
  cancelOrder,
  DEFAULT_CUSTOMER_CANCEL_REASON,
} from '@/features/orders/services/ordersApi';
import { apiClient } from '@/services/api';

jest.mock('@/services/api', () => ({
  apiClient: {
    post: jest.fn(),
  },
}));

const postMock = apiClient.post as jest.MockedFunction<typeof apiClient.post>;

describe('canCancelOrderStatus', () => {
  it('allows pre-pickup and post-pickup statuses (server CUSTOMER_CANCEL_ALLOWED)', () => {
    expect(canCancelOrderStatus('PLACED')).toBe(true);
    expect(canCancelOrderStatus('PARTNER_ASSIGNED')).toBe(true);
    expect(canCancelOrderStatus('PICKED_UP')).toBe(true);
    expect(canCancelOrderStatus('OUT_FOR_DELIVERY')).toBe(true);
  });

  it('blocks terminal statuses', () => {
    expect(canCancelOrderStatus('DELIVERED')).toBe(false);
    expect(canCancelOrderStatus('CUSTOMER_CANCELLED')).toBe(false);
  });
});

describe('cancelOrder', () => {
  beforeEach(() => {
    postMock.mockReset();
    postMock.mockResolvedValue({ success: true, data: {} });
  });

  it('posts customerCancelReason (not legacy reason)', async () => {
    await cancelOrder('order-uuid-1');

    expect(postMock).toHaveBeenCalledWith(
      '/customer/v1/orders/order-uuid-1/cancel',
      { customerCancelReason: DEFAULT_CUSTOMER_CANCEL_REASON },
    );
  });

  it('uses provided reason trimmed', async () => {
    await cancelOrder('order-uuid-2', '  Changed mind  ');

    expect(postMock).toHaveBeenCalledWith(
      '/customer/v1/orders/order-uuid-2/cancel',
      { customerCancelReason: 'Changed mind' },
    );
  });
});
