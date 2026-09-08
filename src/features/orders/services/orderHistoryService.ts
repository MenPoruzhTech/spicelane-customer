import type { Result } from '@/types';
import { listOrders } from './ordersApi';
import { mapOrdersToOverview } from '../mappers/orderMappers';
import type { OrdersOverview } from '../types/orderHistory';

export async function fetchOrdersOverview(): Promise<Result<OrdersOverview>> {
  const result = await listOrders({ page: 1, limit: 50 });
  if (!result.success) {
    return result;
  }
  return {
    success: true,
    data: mapOrdersToOverview(result.data),
  };
}
