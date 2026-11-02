import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { PastOrderSummary } from '../types/orderHistory';

interface PastOrderCardProps {
  order: PastOrderSummary;
  onViewDetails?: () => void;
  onReorder?: () => void;
  onRateOrder?: () => void;
}

export function PastOrderCard({
  order,
  onViewDetails,
  onReorder,
  onRateOrder,
}: PastOrderCardProps) {
  const itemLabel =
    order.extraItemCount > 0
      ? `${order.primaryItemName} + ${order.extraItemCount} Item${
          order.extraItemCount > 1 ? 's' : ''
        }`
      : order.primaryItemName;

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.topRow}>
        <View style={styles.statusRow}>
          <View style={styles.check}>
            <AppIcon name="check" color={colors.textOnSecondary} size={12} />
          </View>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {order.completedLabel}
          </AppText>
        </View>
        <AppText variant="labelLarge" color={colors.textPrimary}>
          {formatCurrency(order.totalAmount)}
        </AppText>
      </View>

      <View style={styles.itemRow}>
        <Image source={order.image} style={styles.thumb} resizeMode="cover" />
        <View style={styles.itemCopy}>
          <AppText variant="labelLarge" color={colors.textPrimary}>
            {itemLabel}
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {order.restaurantName}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onViewDetails}
          style={styles.outlineButton}
        >
          <AppText variant="labelLarge" color={colors.primary}>
            View Details
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onReorder}
          style={styles.reorderButton}
        >
          <AppIcon name="refresh" color={colors.primary} size={16} />
          <AppText variant="labelLarge" color={colors.primary}>
            Reorder
          </AppText>
        </Pressable>
      </View>
      {order.canReview && onRateOrder ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Rate order"
          onPress={onRateOrder}
          style={styles.rateButton}
        >
          <AppIcon name="star" color={colors.warning} size={16} />
          <AppText variant="labelLarge" color={colors.textPrimary}>
            Rate order
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  check: {
    width: 18,
    height: 18,
    borderRadius: radius.round,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  itemCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  outlineButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  rateButton: {
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
