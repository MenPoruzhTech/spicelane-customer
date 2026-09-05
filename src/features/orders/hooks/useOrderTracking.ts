import { useMemo } from 'react';
import { getTrackedOrder } from '../services/ordersService';
import type { TrackedOrder } from '../types/orderTracking';

export function useOrderTracking(orderId?: string | null) {
  const order: TrackedOrder | null = useMemo(() => {
    const result = getTrackedOrder(orderId ?? undefined);
    return result.success ? result.data : null;
  }, [orderId]);

  return { order };
}
