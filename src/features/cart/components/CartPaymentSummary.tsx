import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { CartCheckoutSummary } from '../types/cart';

interface CartPaymentSummaryProps {
  summary: CartCheckoutSummary;
  isUnserviceable?: boolean;
}

function formatDistanceKm(km: number): string {
  const rounded = Math.round(km * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded} km` : `${rounded.toFixed(1)} km`;
}

export function CartPaymentSummary({
  summary,
  isUnserviceable,
}: CartPaymentSummaryProps) {
  const unserviceable = isUnserviceable || summary.isServiceable === false;
  const distanceKm =
    summary.distanceKm != null && Number.isFinite(summary.distanceKm)
      ? Number(summary.distanceKm)
      : null;
  const deliveryFeeLabel =
    distanceKm != null
      ? `Delivery Fee (${formatDistanceKm(distanceKm)})`
      : 'Delivery Fee';
  const gstRate =
    summary.gstRate != null && Number.isFinite(summary.gstRate)
      ? Number(summary.gstRate)
      : null;
  const taxLabel =
    gstRate != null ? `Tax (${Math.round(gstRate * 10) / 10}%)` : 'Tax';

  return (
    <AppCard elevated style={styles.card}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Payment Summary
      </AppText>
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Item Total
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(summary.itemTotal)}
        </AppText>
      </View>
      {summary.discount > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Discount
          </AppText>
          <AppText variant="bodyMedium" color={colors.secondary}>
            -{formatCurrency(summary.discount)}
          </AppText>
        </View>
      ) : null}
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          {deliveryFeeLabel}
        </AppText>
        <AppText
          variant="bodyMedium"
          color={
            unserviceable
              ? colors.error
              : summary.hasDeliveryAddress
              ? colors.textPrimary
              : colors.textTertiary
          }
        >
          {unserviceable
            ? 'Outside delivery radius'
            : summary.hasDeliveryAddress
            ? formatCurrency(summary.deliveryFee)
            : 'Calculated at address'}
        </AppText>
      </View>
      {summary.taxes > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            {taxLabel}
          </AppText>
          <AppText variant="bodyMedium" color={colors.textPrimary}>
            {formatCurrency(summary.taxes)}
          </AppText>
        </View>
      ) : null}
      {summary.tip > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Tip
          </AppText>
          <AppText variant="bodyMedium" color={colors.textPrimary}>
            {formatCurrency(summary.tip)}
          </AppText>
        </View>
      ) : null}
      <View style={[styles.row, styles.totalRow]}>
        <AppText variant="labelLarge" color={colors.textPrimary}>
          Final Total
        </AppText>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          {formatCurrency(summary.finalTotal)}
        </AppText>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
});
