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
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const handlePayNow = useCallback(
    async (orderId: string) => {
      if (payingOrderId) {
        return;
      }
      setPayingOrderId(orderId);
      try {
        await retryOrderPayment(orderId);
        await refresh({ silent: true });
      } finally {
        setPayingOrderId(null);
      }
    },
    [payingOrderId, refresh],
  );

  useTabStaleRefresh('Orders', refresh);

  React.useEffect(() => {
    if (revalidateEpoch === 0) {
      return;
    }
    void refresh({ silent: true });
  }, [revalidateEpoch, refresh]);

  const hasOrders =
    Boolean(overview?.currentOrder) ||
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
          {overview.currentOrder ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  CURRENT ORDER
                </AppText>
                <View style={styles.activeBadge}>
                  <AppText variant="labelSmall" color={colors.primary}>
                    ACTIVE
                  </AppText>
                </View>
              </View>
              <CurrentOrderCard
                order={overview.currentOrder}
                onCancel={
                  overview.currentOrder.canCancel
                    ? () => setCancelModalVisible(true)
                    : undefined
                }
                onPayNow={
                  overview.currentOrder.canPayNow
                    ? () => void handlePayNow(overview.currentOrder!.internalId)
                    : undefined
                }
                paying={payingOrderId === overview.currentOrder.internalId}
                onTrack={() =>
                  navigation.navigate('OrderTracking', {
                    orderId: overview.currentOrder!.internalId,
                  })
                }
              />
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
                  onViewDetails={() =>
                    navigation.navigate('OrderTracking', {
                      orderId: order.internalId,
                    })
                  }
                  onReorder={() => {
                    if (isMutating) {
                      return;
                    }
                    void (async () => {
                      const ok = await reorderPastOrder(order.internalId);
                      if (!ok) {
                        return;
                      }
                      openCart();
                    })();
                  }}
                  onRateOrder={
                    appConfig.featureFlags.ENABLE_REVIEWS && order.canReview
                      ? () =>
                          navigation.navigate('RateOrder', {
                            orderId: order.internalId,
                          })
                      : undefined
                  }
                />
              ))
            )}
          </View>

          {isMutating ? (
            <AppText variant="caption" color={colors.textTertiary}>
              Updating…
            </AppText>
          ) : null}
        </ScrollView>
      )}

      <CancelOrderReasonModal
        visible={cancelModalVisible}
        busy={isMutating}
        onClose={() => setCancelModalVisible(false)}
        onConfirm={reason => {
          void (async () => {
            const ok = await cancelActiveOrder(reason);
            if (ok) {
              setCancelModalVisible(false);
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
