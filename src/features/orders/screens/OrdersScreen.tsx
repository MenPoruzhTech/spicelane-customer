import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useTabStaleRefresh } from '@/hooks/useTabStaleRefresh';
import {
  useMainTabsActions,
  useRevalidateEpoch,
} from '@/app/navigation/MainTabsNavigationContext';
import { CancelOrderReasonModal } from '../components/CancelOrderReasonModal';
import { CurrentOrderCard } from '../components/CurrentOrderCard';
import { PastOrderCard } from '../components/PastOrderCard';
import { useOrdersOverview } from '../hooks/useOrdersOverview';
import { retryOrderPayment } from '../services/retryOrderPayment';
import type { AppStackParamList } from '@/types';
import { appConfig } from '@/config';
import { colors, radius, spacing } from '@/design-system';

export function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { openCart } = useMainTabsActions();
  const revalidateEpoch = useRevalidateEpoch();
  const {
    overview,
    status,
    error,
    isMutating,
    refresh,
    retry,
    cancelActiveOrder,
    reorderPastOrder,
  } = useOrdersOverview();
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const isBusy = useCallback(
    (orderId: string, action: string) => busyAction === `${orderId}:${action}`,
    [busyAction],
  );

  const runAction = useCallback(
    async (orderId: string, action: string, work: () => void | Promise<void>) => {
      if (busyAction || isMutating) {
        return;
      }
      const key = `${orderId}:${action}`;
      setBusyAction(key);
      try {
        await work();
      } finally {
        setBusyAction(null);
      }
    },
    [busyAction, isMutating],
  );

  const handlePayNow = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'pay', async () => {
        await retryOrderPayment(orderId);
        await refresh({ silent: true });
      });
    },
    [refresh, runAction],
  );

  const handleTrack = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'track', async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 250));
        navigation.navigate('OrderTracking', { orderId });
      });
    },
    [navigation, runAction],
  );

  const handleViewDetails = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'view', async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 250));
        navigation.navigate('OrderTracking', { orderId });
      });
    },
    [navigation, runAction],
  );

  const handleReorder = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'reorder', async () => {
        const ok = await reorderPastOrder(orderId);
        if (ok) {
          openCart();
        }
      });
    },
    [openCart, reorderPastOrder, runAction],
  );

  const handleRateOrder = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'rate', async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 250));
        navigation.navigate('RateOrder', { orderId });
      });
    },
    [navigation, runAction],
  );

  const handleOpenCancel = useCallback(
    (orderId: string) => {
      void runAction(orderId, 'cancel', async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 180));
        setCancelOrderId(orderId);
      });
    },
    [runAction],
  );

  useTabStaleRefresh('Orders', refresh);

  React.useEffect(() => {
    if (revalidateEpoch === 0) {
      return;
    }
    void refresh({ silent: true });
  }, [revalidateEpoch, refresh]);

  const hasOrders =
    Boolean(overview?.currentOrders.length) ||
    Boolean(overview?.previousOrders.length);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader title="My Orders" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Help"
          onPress={() => navigation.navigate('HelpSupport')}
          style={styles.helpButton}
        >
          <AppIcon name="question" color={colors.textOnPrimary} size={18} />
        </Pressable>
      </View>

      {status === 'loading' && !overview ? (
        <LoadingState message="Loading orders..." />
      ) : status === 'error' && !overview ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <ErrorState
            message={error?.message ?? 'Unable to load orders.'}
            onRetry={retry}
          />
        </ScrollView>
      ) : !hasOrders || !overview ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <EmptyState
            title="No orders yet"
            description="Your upcoming and past orders will show up here."
          />
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {overview.currentOrders.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  {overview.currentOrders.length === 1
                    ? 'CURRENT ORDER'
                    : 'CURRENT ORDERS'}
                </AppText>
                <View style={styles.activeBadge}>
                  <AppText variant="labelSmall" color={colors.primary}>
                    {overview.currentOrders.length === 1
                      ? 'ACTIVE'
                      : `${overview.currentOrders.length} ACTIVE`}
                  </AppText>
                </View>
              </View>
              {overview.currentOrders.map(order => (
                <CurrentOrderCard
                  key={order.internalId}
                  order={order}
                  onCancel={
                    order.canCancel
                      ? () => handleOpenCancel(order.internalId)
                      : undefined
                  }
                  onPayNow={
                    order.canPayNow
                      ? () => handlePayNow(order.internalId)
                      : undefined
                  }
                  paying={isBusy(order.internalId, 'pay')}
                  cancelling={
                    isBusy(order.internalId, 'cancel') ||
                    (isMutating && cancelOrderId === order.internalId)
                  }
                  tracking={isBusy(order.internalId, 'track')}
                  onTrack={() => handleTrack(order.internalId)}
                />
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              PREVIOUS ORDERS
            </AppText>
            {overview.previousOrders.length === 0 ? (
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                No previous orders yet.
              </AppText>
            ) : (
              overview.previousOrders.map(order => (
                <PastOrderCard
                  key={order.internalId}
                  order={order}
                  viewingDetails={isBusy(order.internalId, 'view')}
                  reordering={isBusy(order.internalId, 'reorder')}
                  rating={isBusy(order.internalId, 'rate')}
                  onViewDetails={() => handleViewDetails(order.internalId)}
                  onReorder={() => handleReorder(order.internalId)}
                  onRateOrder={
                    appConfig.featureFlags.ENABLE_REVIEWS && order.canReview
                      ? () => handleRateOrder(order.internalId)
                      : undefined
                  }
                />
              ))
            )}
          </View>
        </ScrollView>
      )}

      <CancelOrderReasonModal
        visible={Boolean(cancelOrderId)}
        busy={isMutating}
        onClose={() => setCancelOrderId(null)}
        onConfirm={reason => {
          if (!cancelOrderId) {
            return;
          }
          void (async () => {
            const ok = await cancelActiveOrder(cancelOrderId, reason);
            if (ok) {
              setCancelOrderId(null);
            }
          })();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    position: 'relative',
    justifyContent: 'center',
  },
  helpButton: {
    position: 'absolute',
    right: spacing.lg,
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexGrow: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
