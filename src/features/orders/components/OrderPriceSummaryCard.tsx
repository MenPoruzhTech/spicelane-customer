import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { OrderPriceSummary as OrderPriceSummaryModel } from '../types/orderTracking';

interface OrderPriceSummaryProps {
  pricing: OrderPriceSummaryModel;
  invoiceNumber?: string | null;
}

export function OrderPriceSummaryCard({
  pricing,
  invoiceNumber,
}: OrderPriceSummaryProps) {
  return (
    <AppCard elevated style={styles.card}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Bill Details
      </AppText>

      {pricing.items.length > 0 ? (
        <View style={styles.items}>
          {pricing.items.map(item => (
            <View key={item.id} style={styles.row}>
              <AppText
                variant="bodyMedium"
                color={colors.textSecondary}
                style={styles.itemLabel}
                numberOfLines={2}
              >
                {item.quantity}× {item.name}
              </AppText>
              <AppText variant="bodyMedium" color={colors.textPrimary}>
                {formatCurrency(item.lineTotal)}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Item Total
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(pricing.subtotal)}
        </AppText>
      </View>

      {pricing.discount > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Discount
          </AppText>
          <AppText variant="bodyMedium" color={colors.secondary}>
            -{formatCurrency(pricing.discount)}
          </AppText>
        </View>
      ) : null}

      <View style={styles.row}>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Delivery Fee
        </AppText>
        <AppText variant="bodyMedium" color={colors.textPrimary}>
          {formatCurrency(pricing.deliveryFee)}
        </AppText>
      </View>

      {pricing.tax > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Taxes & Charges
          </AppText>
          <AppText variant="bodyMedium" color={colors.textPrimary}>
            {formatCurrency(pricing.tax)}
          </AppText>
        </View>
      ) : null}

      {pricing.tip > 0 ? (
        <View style={styles.row}>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            Tip
          </AppText>
          <AppText variant="bodyMedium" color={colors.textPrimary}>
            {formatCurrency(pricing.tip)}
          </AppText>
        </View>
      ) : null}

      <View style={[styles.row, styles.totalRow]}>
        <AppText variant="labelLarge" color={colors.textPrimary}>
          Grand Total
        </AppText>
        <AppText variant="headingSmall" color={colors.primary}>
          {formatCurrency(pricing.total)}
        </AppText>
      </View>

      {invoiceNumber ? (
        <AppText variant="bodySmall" color={colors.textTertiary}>
          Invoice {invoiceNumber}
        </AppText>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  items: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  itemLabel: {
    flex: 1,
    paddingRight: spacing.md,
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
