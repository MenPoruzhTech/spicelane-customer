import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandHeader } from '@/components/layout/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { OrderMapCard } from '../components/OrderMapCard';
import { OrderStatusTimeline } from '../components/OrderStatusTimeline';
import { useOrderTracking } from '../hooks/useOrderTracking';
import { colors, radius, spacing } from '@/design-system';

export function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { trackedOrderId, setActiveTab } = useMainTabsNavigation();
  const { order } = useOrderTracking(trackedOrderId);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <BrandHeader onAvatarPress={() => setActiveTab('Profile')} />
      </View>

      {!order ? (
        <EmptyState
          title="No orders yet"
          description="Your upcoming and past orders will show up here."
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
