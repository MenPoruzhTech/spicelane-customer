import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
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
  viewingDetails?: boolean;
  reordering?: boolean;
  rating?: boolean;
}

export function PastOrderCard({
  order,
  onViewDetails,
  onReorder,
  onRateOrder,
  viewingDetails = false,
  reordering = false,
  rating = false,
}: PastOrderCardProps) {
  const busy = viewingDetails || reordering || rating;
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
          disabled={busy}
          onPress={onViewDetails}
          style={[
            styles.outlineButton,
            !order.canReorder && styles.fullButton,
            busy && styles.btnDisabled,
          ]}
        >
          {viewingDetails ? (
            <ActivityIndicator color={colors.primary} size="small" />
          ) : (
            <AppText variant="labelLarge" color={colors.primary}>
              View Details
            </AppText>
          )}
        </Pressable>
        {order.canReorder && onReorder ? (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onReorder}
            style={[styles.reorderButton, busy && styles.btnDisabled]}
          >
            {reordering ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <>
                <AppIcon name="refresh" color={colors.primary} size={16} />
                <AppText variant="labelLarge" color={colors.primary}>
                  Reorder
                </AppText>
              </>
            )}
          </Pressable>
        ) : null}
      </View>
      {order.canReview && onRateOrder ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Rate order"
          disabled={busy}
          onPress={onRateOrder}
          style={[styles.rateButton, busy && styles.btnDisabled]}
        >
          {rating ? (
            <ActivityIndicator color={colors.warning} size="small" />
          ) : (
            <>
              <AppIcon name="star" color={colors.warning} size={16} />
              <AppText variant="labelLarge" color={colors.textPrimary}>
                Rate order
              </AppText>
            </>
          )}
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
  fullButton: {
    flex: 1,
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
  btnDisabled: {
    opacity: 0.65,
  },
});
