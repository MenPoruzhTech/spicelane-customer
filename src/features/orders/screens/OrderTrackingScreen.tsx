import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { OrderMapCard } from '../components/OrderMapCard';
import { OrderStatusTimeline } from '../components/OrderStatusTimeline';
import { useOrderTracking } from '../hooks/useOrderTracking';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

type OrderTrackingRoute = RouteProp<AppStackParamList, 'OrderTracking'>;

export function OrderTrackingScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute<OrderTrackingRoute>();
  const { order } = useOrderTracking(route.params.orderId);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Track Order"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {!order ? (
        <EmptyState
          title="Order not found"
          description="We could not find tracking details for this order."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <AppText variant="headingLarge" color={colors.textPrimary}>
            Order {order.orderId}
          </AppText>

          <View style={styles.badge}>
            <AppText variant="labelMedium" color={colors.textSecondary}>
              ARRIVING IN {order.arrivingInMinutes} MINS
            </AppText>
          </View>

          <OrderMapCard
            destinationLabel={order.destinationLabel}
            estimatedArrival={order.estimatedArrival}
          />

          <OrderStatusTimeline steps={order.statusSteps} />
        </ScrollView>
      )}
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
});
