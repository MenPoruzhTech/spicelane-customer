import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, spacing, type TypographyVariant } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';

interface DishPriceProps {
  price: number;
  offerPrice?: number;
  variant?: TypographyVariant;
  strikeVariant?: TypographyVariant;
  style?: StyleProp<ViewStyle>;
}

export function DishPrice({
  price,
  offerPrice,
  variant = 'headingSmall',
  strikeVariant = 'bodySmall',
  style,
}: DishPriceProps) {
  const hasOffer =
    offerPrice != null && Number.isFinite(offerPrice) && offerPrice < price;

  if (!hasOffer) {
    return (
      <AppText variant={variant} color={colors.primary} style={style}>
        {formatCurrency(price)}
      </AppText>
    );
  }

  return (
    <View style={[styles.row, style]}>
      <AppText
        variant={strikeVariant}
        color={colors.textTertiary}
        style={styles.strike}
      >
        {formatCurrency(price)}
      </AppText>
      <AppText variant={variant} color={colors.primary}>
        {formatCurrency(offerPrice)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  strike: {
    textDecorationLine: 'line-through',
  },
});
