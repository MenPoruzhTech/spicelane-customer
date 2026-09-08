import type { Result } from '@/types';
import { getOrder, getOrderTimeline } from './ordersApi';
import { mapApiOrderToTracked } from '../mappers/orderMappers';
import type { TrackedOrder } from '../types/orderTracking';

export async function fetchTrackedOrder(
  orderId: string,
): Promise<Result<TrackedOrder>> {
  const [orderResult, timelineResult] = await Promise.all([
    getOrder(orderId),
    getOrderTimeline(orderId),
  ]);

  if (!orderResult.success) {
    return orderResult;
  }

  const detail = {
    ...orderResult.data,
    statusHistory:
      timelineResult.success
        ? timelineResult.data.timeline
        : orderResult.data.statusHistory,
  };

  return {
    success: true,
    data: mapApiOrderToTracked(detail),
  };
}
