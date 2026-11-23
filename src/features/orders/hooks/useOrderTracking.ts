import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import type { ApiError } from '@/types';
import { cancelOrder } from '../services/ordersApi';
import { fetchTrackedOrder } from '../services/ordersService';
import { formatCancelOutcomeMessage } from '../utils/cancelOutcome';
import type { TrackedOrder } from '../types/orderTracking';
import { onOrderStatusUpdated } from '@/services/realtime/realtimeClient';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

const ORDER_POLL_INTERVAL_MS = 10000;

export function useOrderTracking(orderId?: string | null) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<ApiError | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const refreshRef = useRef<((options?: { silent?: boolean }) => Promise<void>) | null>(null);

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

  refreshRef.current = refresh;

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  // Listen for real-time status transitions (e.g. food ready -> picked up -> delivered)
  useEffect(() => {
    if (!orderId) {
      return undefined;
    }
    const unsubscribe = onOrderStatusUpdated(payload => {
      if (!payload.orderId || payload.orderId === orderId) {
        refreshRef.current?.({ silent: true }).catch(() => {});
      }
    });
    return unsubscribe;
  }, [orderId]);

  // Periodic fallback polling while order is active (not yet delivered or cancelled)
  useEffect(() => {
    if (!orderId || !order?.showMap) {
      return undefined;
    }
    const interval = setInterval(() => {
      refreshRef.current?.({ silent: true }).catch(() => {});
    }, ORDER_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [orderId, order?.showMap]);

  const retry = useCallback(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const cancelTrackedOrder = useCallback(
    async (customerCancelReason: string) => {
      if (!order?.canCancel) {
        Alert.alert('Cannot cancel', 'This order can no longer be cancelled.');
        return false;
      }

      const reason = customerCancelReason.trim();
      if (!reason) {
        Alert.alert('Reason required', 'Please tell us why you are cancelling.');
        return false;
      }

      setIsMutating(true);
      const result = await cancelOrder(order.internalId, reason);
      setIsMutating(false);

      if (!result.success) {
        Alert.alert('Unable to cancel', result.error.message);
        return false;
      }

      Alert.alert(
        'Order cancelled',
        formatCancelOutcomeMessage(result.data.cancellation),
      );

      await refresh({ silent: true });
      return true;
    },
    [order, refresh],
  );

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
