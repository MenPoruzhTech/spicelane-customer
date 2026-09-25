import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import type { ApiError } from '@/types';
import { useCart } from '@/features/cart/context/CartContext';
import { cancelOrder, reorderOrder } from '../services/ordersApi';
import { fetchOrdersOverview } from '../services/orderHistoryService';
import type { OrdersOverview } from '../types/orderHistory';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export function useOrdersOverview() {
  const { applyServerCart, refresh: refreshCart } = useCart();
  const [overview, setOverview] = useState<OrdersOverview | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<ApiError | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    setError(null);
    if (!options?.silent) {
      setStatus('loading');
    }

    const result = await fetchOrdersOverview();
    if (!result.success) {
      setStatus('error');
      setError(result.error);
      return;
    }

    setOverview(result.data);
    const empty =
      !result.data.currentOrder && result.data.previousOrders.length === 0;
    setStatus(empty ? 'empty' : 'success');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  const cancelActiveOrder = useCallback(async () => {
    const order = overview?.currentOrder;
    if (!order?.canCancel) {
      Alert.alert('Cannot cancel', 'This order can no longer be cancelled.');
      return false;
    }

    setIsMutating(true);
    const result = await cancelOrder(order.internalId);
    setIsMutating(false);

    if (!result.success) {
      Alert.alert('Unable to cancel', result.error.message);
      return false;
    }

    await refresh({ silent: true });
    return true;
  }, [overview?.currentOrder, refresh]);

  const reorderPastOrder = useCallback(
    async (internalId: string): Promise<boolean> => {
      setIsMutating(true);
      const result = await reorderOrder(internalId);

      if (!result.success) {
        setIsMutating(false);
        Alert.alert('Unable to reorder', result.error.message);
        return false;
      }

      applyServerCart(result.data);
      // Refresh from server so Cart tab matches persisted lines / pricing.
      await refreshCart();
      setIsMutating(false);
      return true;
    },
    [applyServerCart, refreshCart],
  );

  return {
    overview,
    status,
    error,
    isMutating,
    refresh,
    retry,
    cancelActiveOrder,
    reorderPastOrder,
  };
}
