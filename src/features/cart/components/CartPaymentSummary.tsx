import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { CartCheckoutSummary } from '../types/cart';

interface CartPaymentSummaryProps {
  summary: CartCheckoutSummary;
}

export function CartPaymentSummary({ summary }: CartPaymentSummaryProps) {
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
      {summary.couponDiscount > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Coupon Discount
          </AppText>
          <AppText variant="bodyMedium" color={colors.secondary}>
            -{formatCurrency(summary.couponDiscount)}
          </AppText>
        </View>
      ) : null}
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Handling Fee
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(summary.handlingFee)}
        </AppText>
      </View>
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Delivery Fee
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(summary.deliveryFee)}
        </AppText>
      </View>
      {summary.taxes > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Tax
          </AppText>
          <AppText variant="bodyMedium" color={colors.textPrimary}>
            {formatCurrency(summary.taxes)}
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
