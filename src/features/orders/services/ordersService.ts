import type { Result } from '@/types';
import {
  createTrackedOrder,
  MOCK_TRACKED_ORDER,
} from '../constants/mockTrackedOrder';
import type { TrackedOrder } from '../types/orderTracking';

export function getTrackedOrder(orderId?: string): Result<TrackedOrder> {
  if (orderId) {
    return { success: true, data: createTrackedOrder(orderId) };
  }

  return { success: true, data: MOCK_TRACKED_ORDER };
}
