import { useCallback, useEffect, useRef, useState } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import type { ApiError } from '@/types';
import { cancelOrder } from '../services/ordersApi';
import { fetchTrackedOrder } from '../services/ordersService';
import { formatCancelOutcomeMessage } from '../utils/cancelOutcome';
import { isActiveOrderStatus } from '../mappers/orderMappers';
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
  const isOrderActive = order ? isActiveOrderStatus(order.status) : false;
  useEffect(() => {
    if (!orderId || !isOrderActive) {
      return undefined;
    }
    const interval = setInterval(() => {
      refreshRef.current?.({ silent: true }).catch(() => {});
    }, ORDER_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [orderId, isOrderActive]);

  const retry = useCallback(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const cancelTrackedOrder = useCallback(
    async (customerCancelReason: string) => {
      if (!order?.canCancel) {
        showToast({
          title: 'Cannot cancel',
          message: 'This order can no longer be cancelled.',
          variant: 'warning',
        });
        return false;
      }

      const reason = customerCancelReason.trim();
      if (!reason) {
        showToast({
          title: 'Reason required',
          message: 'Please tell us why you are cancelling.',
          variant: 'warning',
        });
        return false;
      }

      setIsMutating(true);
      const result = await cancelOrder(order.internalId, reason);
      setIsMutating(false);

      if (!result.success) {
        showToast({
          title: 'Unable to cancel',
          message: result.error.message,
          variant: 'error',
        });
        return false;
      }

      showToast({
        title: 'Order cancelled',
        message: formatCancelOutcomeMessage(result.data.cancellation),
        variant: 'success',
      });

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
