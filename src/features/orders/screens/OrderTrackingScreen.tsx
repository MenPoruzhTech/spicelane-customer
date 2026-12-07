import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppText } from '@/components/common/AppText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { CancelOrderReasonModal } from '../components/CancelOrderReasonModal';
import { OrderMapCard } from '../components/OrderMapCard';
import { OrderPriceSummaryCard } from '../components/OrderPriceSummaryCard';
import { OrderStatusTimeline } from '../components/OrderStatusTimeline';
import { useOrderTracking } from '../hooks/useOrderTracking';
import { useOrderLiveTracking } from '../hooks/useOrderLiveTracking';
import { useOrderRoutePolyline } from '../hooks/useOrderRoutePolyline';
import { retryOrderPayment } from '../services/retryOrderPayment';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

type OrderTrackingRoute = RouteProp<AppStackParamList, 'OrderTracking'>;

export function OrderTrackingScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute<OrderTrackingRoute>();
  const {
    order,
    status,
    error,
    isMutating,
    refresh,
    retry,
    cancelTrackedOrder,
  } = useOrderTracking(route.params.orderId);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [paying, setPaying] = useState(false);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const handlePayNow = useCallback(async () => {
    if (!order || paying) {
      return;
    }
    setPaying(true);
    try {
      await retryOrderPayment(order.internalId);
      await refresh({ silent: true });
    } finally {
      setPaying(false);
    }
  }, [order, paying, refresh]);
  const {
    partnerPoint,
    partnerHeading,
    dropPoint,
    pickupPoint: livePickupPoint,
  } = useOrderLiveTracking(order);

  const partnerCoords = useMemo(() => {
    if (partnerPoint) {
      return { latitude: partnerPoint.lat, longitude: partnerPoint.lng };
    }
    if (
      order?.partnerLatitude != null &&
      order.partnerLongitude != null &&
      Number.isFinite(order.partnerLatitude) &&
      Number.isFinite(order.partnerLongitude)
    ) {
      return {
        latitude: order.partnerLatitude,
        longitude: order.partnerLongitude,
      };
    }
    return null;
  }, [
    partnerPoint,
    order?.partnerLatitude,
    order?.partnerLongitude,
  ]);

  // Destination = order delivery address (selected at checkout / addressRaw).
  // Live tracking drop only when order has no coords.
  const drop =
    order?.destinationLatitude != null && order.destinationLongitude != null
      ? {
          lat: order.destinationLatitude,
          lng: order.destinationLongitude,
        }
      : dropPoint;

  const pickupPoint = useMemo(() => {
    const lat = order?.pickupLatitude ?? livePickupPoint?.lat ?? null;
    const lng = order?.pickupLongitude ?? livePickupPoint?.lng ?? null;
    return lat != null && lng != null
      ? {
          latitude: lat,
          longitude: lng,
        }
      : null;
  }, [
    order?.pickupLatitude,
    order?.pickupLongitude,
    livePickupPoint?.lat,
    livePickupPoint?.lng,
  ]);

  const dropPointCoords = useMemo(() => {
    const lat = drop?.lat ?? order?.destinationLatitude;
    const lng = drop?.lng ?? order?.destinationLongitude;
    return lat != null && lng != null ? { latitude: lat, longitude: lng } : null;
  }, [drop?.lat, drop?.lng, order?.destinationLatitude, order?.destinationLongitude]);

  // Same as partner ActiveTrip: live rider → drop while delivering; else restaurant → drop.
  const isLiveDelivery =
    order?.status === 'PICKED_UP' || order?.status === 'OUT_FOR_DELIVERY';
  const routeOrigin =
    isLiveDelivery && partnerCoords ? partnerCoords : pickupPoint;

  const roadPolyline = useOrderRoutePolyline(routeOrigin, dropPointCoords);
  const mapPolyline =
    roadPolyline.length > 1
      ? roadPolyline
      : order?.polyline && order.polyline.length > 1
        ? order.polyline
        : [];

  useFocusEffect(
    useCallback(() => {
      refresh({ silent: true }).catch(() => {});
    }, [refresh]),
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Track Order"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {status === 'loading' && !order ? (
        <LoadingState message="Loading order..." />
      ) : status === 'error' && !order ? (
        <ErrorState
          message={error?.message ?? 'Unable to load this order.'}
          onRetry={retry}
        />
      ) : !order ? (
        <EmptyState
          title="Order not found"
          description="We could not find tracking details for this order."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <AppText variant="headingLarge" color={colors.textPrimary}>
            Order {order.orderId}
          </AppText>

          {order.canPayNow ? (
            <View style={styles.payBanner}>
              <View style={styles.payBannerCopy}>
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  Payment Pending
                </AppText>
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  Complete online payment for this order.
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={paying}
                onPress={() => void handlePayNow()}
                style={[styles.payNowButton, paying && styles.payNowDisabled]}
              >
                <AppText variant="labelLarge" color={colors.textOnPrimary}>
                  {paying ? 'Paying...' : 'Pay Now'}
                </AppText>
              </Pressable>
            </View>
          ) : null}

          {order.showMap ? (
            <OrderMapCard
              destinationLabel={order.destinationLabel}
              latitude={
                dropPointCoords?.latitude ?? order.destinationLatitude
              }
              longitude={
                dropPointCoords?.longitude ?? order.destinationLongitude
              }
              pickup={pickupPoint}
              partner={partnerCoords}
              partnerHeading={partnerHeading}
              polyline={mapPolyline}
              restaurantName={order.restaurantName ?? 'Restaurant'}
            />
          ) : null}

          {order.showMap && order.partnerLabel ? (
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Partner: {order.partnerLabel}
            </AppText>
          ) : null}

          <OrderStatusTimeline steps={order.statusSteps} />

          {order.refundStatus ? (
            <View
              style={[
                styles.refundCard,
                order.refundStatus.tone === 'success' && styles.refundSuccess,
                order.refundStatus.tone === 'warning' && styles.refundWarning,
              ]}
            >
              <AppText variant="headingSmall" color={colors.textPrimary}>
                {order.refundStatus.title}
              </AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                {order.refundStatus.message}
              </AppText>
              {order.refundStatus.customerCancelReason ? (
                <AppText variant="bodySmall" color={colors.textTertiary}>
                  Cancel reason: {order.refundStatus.customerCancelReason}
                </AppText>
              ) : null}
            </View>
          ) : null}

          {order.specialInstructions ? (
            <View style={styles.instructionsCard}>
              <AppText variant="headingSmall" color={colors.textPrimary}>
                Special instructions
              </AppText>
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                {order.specialInstructions}
              </AppText>
            </View>
          ) : null}

          <OrderPriceSummaryCard
            pricing={order.pricing}
            invoiceNumber={order.invoiceNumber}
          />

          {order.canCancel ? (
            <Pressable
              accessibilityRole="button"
              disabled={isMutating}
              onPress={() => setCancelModalVisible(true)}
              style={styles.cancelButton}
            >
              <AppText variant="labelLarge" color={colors.primary}>
                {isMutating ? 'Cancelling…' : 'Cancel order'}
              </AppText>
            </Pressable>
          ) : null}
        </ScrollView>
      )}

      <CancelOrderReasonModal
        visible={cancelModalVisible}
        busy={isMutating}
        onClose={() => setCancelModalVisible(false)}
        onConfirm={reason => {
          void (async () => {
            const ok = await cancelTrackedOrder(reason);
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
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  payBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  payBannerCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  payNowButton: {
    height: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.round,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payNowDisabled: {
    opacity: 0.65,
  },
  refundCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  refundSuccess: {
    borderColor: colors.secondary,
    backgroundColor: colors.surfaceMuted,
  },
  refundWarning: {
    borderColor: colors.warning,
    backgroundColor: colors.surfaceMuted,
  },
  instructionsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cancelButton: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
