import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { ActiveOrderSummary } from '../types/orderHistory';

interface CurrentOrderCardProps {
  order: ActiveOrderSummary;
  onCancel?: () => void;
  onPayNow?: () => void;
  paying?: boolean;
  onTrack: () => void;
}

export function CurrentOrderCard({
  order,
  onCancel,
  onPayNow,
  paying = false,
  onTrack,
}: CurrentOrderCardProps) {
  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.topRow}>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          Order {order.orderId}
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          ETA{' '}
          <AppText variant="labelLarge" color={colors.primary}>
            {order.etaMinutes} mins
          </AppText>
        </AppText>
      </View>

      <AppText variant="headingSmall" color={colors.textPrimary}>
        {order.statusLabel}
      </AppText>

      <View style={styles.itemRow}>
        <Image source={order.image} style={styles.thumb} resizeMode="cover" />
        <View style={styles.itemCopy}>
          <AppText variant="labelLarge" color={colors.textPrimary}>
            {order.primaryItemName}
          </AppText>
          {order.extraItemCount > 0 ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              +{order.extraItemCount} item
              {order.extraItemCount > 1 ? 's' : ''}
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[styles.progressFill, { width: `${order.progress * 100}%` }]}
        />
      </View>

      {onPayNow ? (
        <Pressable
          accessibilityRole="button"
          disabled={paying}
          onPress={onPayNow}
          style={[styles.payNowButton, paying && styles.payNowDisabled]}
        >
          <AppText variant="labelLarge" color={colors.textOnPrimary}>
            {paying ? 'Processing payment...' : 'Pay Now'}
          </AppText>
        </Pressable>
      ) : null}

      <View style={styles.actions}>
        {onCancel ? (
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            style={styles.cancelButton}
          >
            <AppIcon name="close" color={colors.primary} size={16} />
            <AppText variant="labelLarge" color={colors.primary}>
              Cancel
            </AppText>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={onTrack}
          style={[styles.trackButton, !onCancel && styles.trackButtonFull]}
        >
          <AppIcon name="orders" color={colors.textOnPrimary} size={16} />
          <AppText variant="labelLarge" color={colors.textOnPrimary}>
            Track Order
          </AppText>
        </Pressable>
      </View>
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
  payNowButton: {
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payNowDisabled: {
    opacity: 0.65,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  trackButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  trackButtonFull: {
    flex: 1,
  },
});
