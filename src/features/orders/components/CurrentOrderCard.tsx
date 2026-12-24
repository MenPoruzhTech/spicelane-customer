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
import type { ActiveOrderSummary } from '../types/orderHistory';

interface CurrentOrderCardProps {
  order: ActiveOrderSummary;
  onCancel?: () => void;
  onPayNow?: () => void;
  paying?: boolean;
  cancelling?: boolean;
  tracking?: boolean;
  onTrack: () => void;
}

export function CurrentOrderCard({
  order,
  onCancel,
  onPayNow,
  paying = false,
  cancelling = false,
  tracking = false,
  onTrack,
}: CurrentOrderCardProps) {
  const busy = paying || cancelling || tracking;

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.topRow}>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          Order {order.orderId}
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
          disabled={busy}
          onPress={onPayNow}
          style={[styles.payNowButton, busy && styles.btnDisabled]}
        >
          {paying ? (
            <ActivityIndicator color={colors.textOnPrimary} size="small" />
          ) : (
            <AppText variant="labelLarge" color={colors.textOnPrimary}>
              Pay Now
            </AppText>
          )}
        </Pressable>
      ) : null}

      <View style={styles.actions}>
        {onCancel ? (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onCancel}
            style={[styles.cancelButton, busy && styles.btnDisabled]}
          >
            {cancelling ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <>
                <AppIcon name="close" color={colors.primary} size={16} />
                <AppText variant="labelLarge" color={colors.primary}>
                  Cancel
                </AppText>
              </>
            )}
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={onTrack}
          style={[
            styles.trackButton,
            !onCancel && styles.trackButtonFull,
            busy && styles.btnDisabled,
          ]}
        >
          {tracking ? (
            <ActivityIndicator color={colors.textOnPrimary} size="small" />
          ) : (
            <>
              <AppIcon name="orders" color={colors.textOnPrimary} size={16} />
              <AppText variant="labelLarge" color={colors.textOnPrimary}>
                Track Order
              </AppText>
            </>
          )}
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
  btnDisabled: {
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
