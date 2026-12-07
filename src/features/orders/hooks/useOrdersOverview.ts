import { useCallback } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import { useCart } from '@/features/cart/context/CartContext';
import { cancelOrder, reorderOrder } from '../services/ordersApi';
import { fetchOrdersOverview } from '../services/orderHistoryService';
import { formatCancelOutcomeMessage } from '../utils/cancelOutcome';
import type { OrdersOverview } from '../types/orderHistory';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

function overviewStatus(overview: OrdersOverview | undefined): Status {
  if (!overview) {
    return 'loading';
  }
  const empty =
    overview.currentOrders.length === 0 &&
    overview.previousOrders.length === 0;
  return empty ? 'empty' : 'success';
}

export function useOrdersOverview() {
  const queryClient = useQueryClient();
  const { applyServerCart, refresh: refreshCart } = useCart();

  const query = useQuery({
    queryKey: queryKeys.orders.overview,
    queryFn: async () => unwrapResult(await fetchOrdersOverview()),
  });

  const overview = query.data ?? null;
  const error = query.error ? toApiError(query.error) : null;

  let status: Status;
  if (query.isPending && !overview) {
    status = 'loading';
  } else if (error && !overview) {
    status = 'error';
  } else {
    status = overviewStatus(overview ?? undefined);
  }

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      await queryClient.refetchQueries({ queryKey: queryKeys.orders.overview });
    },
    [queryClient],
  );

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  const cancelMutation = useMutation({
    mutationFn: async (input: { internalId: string; reason: string }) =>
      unwrapResult(await cancelOrder(input.internalId, input.reason)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (internalId: string) =>
      unwrapResult(await reorderOrder(internalId)),
  });

  const cancelActiveOrder = useCallback(
    async (internalId: string, customerCancelReason: string) => {
      const order =
        overview?.currentOrders.find(item => item.internalId === internalId) ??
        null;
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

      try {
        const cancelled = await cancelMutation.mutateAsync({
          internalId: order.internalId,
          reason,
        });
        showToast({
          title: 'Order cancelled',
          message: formatCancelOutcomeMessage(cancelled.cancellation),
          variant: 'success',
        });
        return true;
      } catch (err) {
        showToast({
          title: 'Unable to cancel',
          message: toApiError(err).message,
          variant: 'error',
        });
        return false;
      }
    },
    [cancelMutation, overview?.currentOrders],
  );

  const reorderPastOrder = useCallback(
    async (internalId: string): Promise<boolean> => {
      try {
        const cart = await reorderMutation.mutateAsync(internalId);
        applyServerCart(cart);
        await refreshCart();
        await queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
        return true;
      } catch (err) {
        showToast({
          title: 'Unable to reorder',
          message: toApiError(err).message,
          variant: 'error',
        });
        return false;
      }
    },
    [applyServerCart, queryClient, refreshCart, reorderMutation],
  );

  return {
    overview,
    status,
    error,
    isMutating: cancelMutation.isPending || reorderMutation.isPending,
    refresh,
    retry,
    cancelActiveOrder,
    reorderPastOrder,
  };
}
