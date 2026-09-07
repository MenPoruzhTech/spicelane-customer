import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CurrentOrderCard } from '../components/CurrentOrderCard';
import { PastOrderCard } from '../components/PastOrderCard';
import { useOrdersOverview } from '../hooks/useOrdersOverview';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

export function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { overview } = useOrdersOverview();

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

      {!hasOrders || !overview ? (
        <EmptyState
          title="No orders yet"
          description="Your upcoming and past orders will show up here."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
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
                onCancel={() =>
                  Alert.alert(
                    'Cancel Order',
                    'Cancel requests will be available once order APIs are connected.',
                  )
                }
                onTrack={() =>
                  navigation.navigate('OrderTracking', {
                    orderId: overview.currentOrder!.orderId,
                  })
                }
              />
            </View>
          ) : null}

          <View style={styles.section}>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              PREVIOUS ORDERS
            </AppText>
            {overview.previousOrders.map(order => (
              <PastOrderCard
                key={order.orderId}
                order={order}
                onViewDetails={() =>
                  Alert.alert(
                    'Order Details',
                    `Details for ${order.orderId} will open here.`,
                  )
                }
                onReorder={() =>
                  Alert.alert(
                    'Reorder',
                    `${order.primaryItemName} will be added to cart soon.`,
                  )
                }
              />
            ))}
          </View>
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
