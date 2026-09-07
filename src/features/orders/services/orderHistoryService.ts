import type { Result } from '@/types';
import { MOCK_ORDERS_OVERVIEW } from '../constants/mockOrderHistory';
import type { OrdersOverview } from '../types/orderHistory';

export function getOrdersOverview(): Result<OrdersOverview> {
  return { success: true, data: MOCK_ORDERS_OVERVIEW };
}
