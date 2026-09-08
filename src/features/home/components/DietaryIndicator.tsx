import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, dimensions, radius, spacing } from '@/design-system';
import { getDietaryLabel } from '../utils/dietary';
import type { DietaryType } from '../types/home';

interface DietaryIndicatorProps {
  diet: DietaryType;
}

export function DietaryIndicator({ diet }: DietaryIndicatorProps) {
  const isVeg = diet === 'veg';
  const accent = isVeg ? colors.secondary : colors.primary;

  return (
    <View
      accessibilityLabel={getDietaryLabel(diet)}
      style={[styles.box, { borderColor: accent }]}
    >
      <View style={[styles.dot, { backgroundColor: accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: dimensions.iconSizeSmall,
    height: dimensions.iconSizeSmall,
    borderWidth: 1,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radius.round,
  },
});
