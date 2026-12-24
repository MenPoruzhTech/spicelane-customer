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
  /** Server reasons for disabled methods (e.g. first-order COD block). */
  methodReasons?: Partial<Record<PaymentMethodId, string>>;
  onSelect: (methodId: PaymentMethodId) => void;
}

export function CartPaymentMethodSelector({
  selectedMethodId,
  enabledMethodIds,
  methodReasons,
  onSelect,
}: CartPaymentMethodSelectorProps) {
  return (
    <View style={styles.container}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Payment Method
      </AppText>
      {PAYMENT_METHODS.map(method => {
        const isEnabled =
          !enabledMethodIds || enabledMethodIds.includes(method.id);
        const isSelected = method.id === selectedMethodId;
        const reason = methodReasons?.[method.id];

        return (
          <Pressable
            key={method.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected, disabled: !isEnabled }}
            onPress={() => onSelect(method.id)}
            style={[
              styles.option,
              isSelected && styles.optionSelected,
              !isEnabled && styles.optionDisabled,
            ]}
          >
            <View
              style={[
                styles.radio,
                isSelected && styles.radioSelected,
                !isEnabled && styles.radioDisabled,
              ]}
            >
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>
            <View style={styles.copy}>
              <AppText
                variant="labelLarge"
                color={isEnabled ? colors.textPrimary : colors.textTertiary}
              >
                {method.label}
              </AppText>
              <AppText
                variant="bodySmall"
                color={isEnabled ? colors.textSecondary : colors.textTertiary}
              >
                {!isEnabled && reason ? reason : method.description}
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
  optionDisabled: {
    opacity: 0.85,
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
  radioDisabled: {
    borderColor: colors.border,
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
