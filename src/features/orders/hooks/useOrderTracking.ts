import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import type { ApiError } from '@/types';
import { cancelOrder } from '../services/ordersApi';
import { fetchTrackedOrder } from '../services/ordersService';
import type { TrackedOrder } from '../types/orderTracking';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export function useOrderTracking(orderId?: string | null) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<ApiError | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const refresh = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!orderId) {
        setOrder(null);
        setStatus('empty');
        return;
      }

      setError(null);
      if (!options?.silent) {
        setStatus('loading');
      }

      const result = await fetchTrackedOrder(orderId);
      if (!result.success) {
        setStatus('error');
        setError(result.error);
        setOrder(null);
        return;
      }

      setOrder(result.data);
      setStatus('success');
    },
    [orderId],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  const cancelTrackedOrder = useCallback(async () => {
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
  }, [order, refresh]);

  return {
    order,
    status,
    error,
    isMutating,
    refresh,
    retry,
    cancelTrackedOrder,
  };
}
