import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { colors, radius, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { PortionOption } from '@/features/catalog/types/dish';

interface PortionSelectorProps {
  portions: PortionOption[];
  selectedPortionId: string;
  onSelect: (portionId: string) => void;
}

export function PortionSelector({
  portions,
  selectedPortionId,
  onSelect,
}: PortionSelectorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          Serving size
        </AppText>
        <AppText variant="labelMedium" color={colors.primary}>
          *Required
        </AppText>
      </View>

      {portions.map(portion => {
        const isSelected = portion.id === selectedPortionId;

        return (
          <Pressable
            key={portion.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(portion.id)}
            style={[styles.option, isSelected && styles.optionSelected]}
          >
            <View style={[styles.radio, isSelected && styles.radioSelected]}>
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>
            <AppText
              variant="labelLarge"
              color={colors.textPrimary}
              style={styles.label}
            >
              {portion.label}
            </AppText>
            {portion.price != null ? (
              <DishPrice
                price={portion.price}
                offerPrice={portion.offerPrice}
                variant="labelMedium"
              />
            ) : (
              <AppText variant="labelMedium" color={colors.textSecondary}>
                {formatCurrency(portion.priceModifier)}
              </AppText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceMuted,
  },
  radio: {
    width: spacing.lg,
    height: spacing.lg,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
  },
  label: {
    flex: 1,
  },
});
