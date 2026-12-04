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
import { partnerToDropPolyline } from '../utils/partnerToDropPolyline';
import { isActiveOrderStatus } from '../mappers/orderMappers';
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
  const { polyline, partnerPoint, dropPoint, pickupPoint: livePickupPoint } =
    useOrderLiveTracking(order);

  const rider = partnerPoint
    ? { lat: partnerPoint.lat, lng: partnerPoint.lng }
    : order
      ? {
          lat: order.partnerLatitude,
          lng: order.partnerLongitude,
        }
      : null;
  // Destination = order delivery address (selected at checkout / addressRaw).
  // Live tracking drop only when order has no coords.
  const drop =
    order?.destinationLatitude != null && order.destinationLongitude != null
      ? {
          lat: order.destinationLatitude,
          lng: order.destinationLongitude,
        }
      : dropPoint;
  const routeLine = partnerToDropPolyline(
    polyline,
    rider && rider.lat != null && rider.lng != null
      ? {
          lat: rider.lat,
          lng: rider.lng,
          ts: partnerPoint?.ts ?? new Date().toISOString(),
        }
      : null,
    drop,
  );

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

  // Generate real road driving polyline from pickup location to customer address
  const roadPolyline = useOrderRoutePolyline(pickupPoint, dropPointCoords);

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

          <AppText variant="bodyMedium" color={colors.textSecondary}>
            {order.statusLabel}
          </AppText>

          {isActiveOrderStatus(order.status) ? (
            <View style={styles.badge}>
              <AppText variant="labelMedium" color={colors.textSecondary}>
                {order.arrivingInMinutes > 0
                  ? `ARRIVING IN ~${order.arrivingInMinutes} MINS`
                  : order.estimatedArrival.toUpperCase()}
              </AppText>
            </View>
          ) : (
            <View
              style={[
                styles.badge,
                order.statusSteps.some(s => s.id === 'cancelled') &&
                  styles.badgeCancelled,
              ]}
            >
              <AppText
                variant="labelMedium"
                color={
                  order.statusSteps.some(s => s.id === 'cancelled')
                    ? colors.error
                    : colors.textSecondary
                }
              >
                {order.estimatedArrival.toUpperCase()}
              </AppText>
            </View>
          )}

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
              estimatedArrival={order.estimatedArrival}
              latitude={
                dropPointCoords?.latitude ?? order.destinationLatitude
              }
              longitude={
                dropPointCoords?.longitude ?? order.destinationLongitude
              }
              pickup={pickupPoint}
              partner={
                partnerPoint
                  ? { latitude: partnerPoint.lat, longitude: partnerPoint.lng }
                  : order.partnerLatitude != null &&
                      order.partnerLongitude != null
                    ? {
                        latitude: order.partnerLatitude,
                        longitude: order.partnerLongitude,
                      }
                    : null
              }
              polyline={
                (order.status === 'PICKED_UP' ||
                  order.status === 'OUT_FOR_DELIVERY') &&
                routeLine.length > 1
                  ? routeLine
                  : roadPolyline.length > 1
                    ? roadPolyline
                    : routeLine.length > 1
                      ? routeLine
                      : order.polyline
              }
              restaurantName={order.restaurantName ?? 'Restaurant'}
            />
          ) : null}

          {order.showMap && order.partnerLabel ? (
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Partner: {order.partnerLabel}
            </AppText>
          ) : null}

          <OrderStatusTimeline steps={order.statusSteps} />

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
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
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
  badgeCancelled: {
    backgroundColor: '#FDECEC',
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
