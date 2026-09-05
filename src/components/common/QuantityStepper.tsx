import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, radius, spacing } from '@/design-system';

interface QuantityStepperProps {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
}

export function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  min = 1,
}: QuantityStepperProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        onPress={onDecrease}
        disabled={value <= min}
        style={[styles.button, value <= min && styles.buttonDisabled]}
      >
        <AppText variant="labelLarge" color={colors.textPrimary}>
          −
        </AppText>
      </Pressable>
      <AppText variant="labelLarge" color={colors.textPrimary}>
        {value}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        onPress={onIncrease}
        style={styles.button}
      >
        <AppText variant="labelLarge" color={colors.textPrimary}>
          +
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: dimensions.minTouchTarget,
  },
  button: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
