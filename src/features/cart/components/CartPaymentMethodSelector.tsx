import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, spacing } from '@/design-system';
import {
  PAYMENT_METHODS,
  type PaymentMethodId,
} from '../constants/paymentMethods';

interface CartPaymentMethodSelectorProps {
  selectedMethodId: PaymentMethodId;
  enabledMethodIds?: PaymentMethodId[];
  onSelect: (methodId: PaymentMethodId) => void;
}

export function CartPaymentMethodSelector({
  selectedMethodId,
  enabledMethodIds,
  onSelect,
}: CartPaymentMethodSelectorProps) {
  const methods = PAYMENT_METHODS.filter(
    method => !enabledMethodIds || enabledMethodIds.includes(method.id),
  );

  return (
    <View style={styles.container}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Payment Method
      </AppText>
      {methods.map(method => {
        const isSelected = method.id === selectedMethodId;

        return (
          <Pressable
            key={method.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(method.id)}
            style={[styles.option, isSelected && styles.optionSelected]}
          >
            <View style={[styles.radio, isSelected && styles.radioSelected]}>
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>
            <View style={styles.copy}>
              <AppText variant="labelLarge" color={colors.textPrimary}>
                {method.label}
              </AppText>
              <AppText variant="bodySmall" color={colors.textSecondary}>
                {method.description}
              </AppText>
            </View>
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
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
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
