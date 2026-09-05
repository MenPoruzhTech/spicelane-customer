import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { CartSummary } from '../types/cart';

interface CartBillDetailsProps {
  summary: CartSummary;
}

export function CartBillDetails({ summary }: CartBillDetailsProps) {
  return (
    <AppCard elevated style={styles.card}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Bill Details
      </AppText>
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Item Total
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(summary.itemTotal)}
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
      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Taxes & Charges
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(summary.taxes)}
        </AppText>
      </View>
      <View style={[styles.row, styles.totalRow]}>
        <AppText variant="labelLarge" color={colors.textPrimary}>
          Grand Total
        </AppText>
        <AppText variant="headingSmall" color={colors.primary}>
          {formatCurrency(summary.grandTotal)}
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
