import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { DietaryIndicator } from '@/features/home/components/DietaryIndicator';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { CartLineItem } from '../types/cart';

interface CartItemCardProps {
  item: CartLineItem;
  onIncrease: () => void;
  onDecrease: () => void;
}

export function CartItemCard({
  item,
  onIncrease,
  onDecrease,
}: CartItemCardProps) {
  const addonText =
    item.addonLabels.length > 0 ? item.addonLabels.join(', ') : null;
  const listTotal = item.unitPrice * item.quantity;
  const offerTotal =
    item.offerUnitPrice != null
      ? item.offerUnitPrice * item.quantity
      : undefined;

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.titleRow}>
        <DietaryIndicator diet={item.diet} />
        <AppText
          variant="labelLarge"
          color={colors.textPrimary}
          style={styles.name}
        >
          {item.name}
        </AppText>
        <DishPrice price={listTotal} offerPrice={offerTotal} />
      </View>
      {item.portionLabel ? (
        <AppText variant="bodySmall" color={colors.textSecondary}>
          {item.portionLabel}
        </AppText>
      ) : null}
      {addonText ? (
        <AppText variant="bodySmall" color={colors.textSecondary}>
          Add-ons: {addonText}
        </AppText>
      ) : null}
      {item.specialInstructions ? (
        <AppText variant="bodySmall" color={colors.textTertiary}>
          Note: {item.specialInstructions}
        </AppText>
      ) : null}
      <View style={styles.footer}>
        <View style={styles.spacer} />
        <QuantityStepper
          value={item.quantity}
          onDecrease={onDecrease}
          onIncrease={onIncrease}
          min={0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
});
