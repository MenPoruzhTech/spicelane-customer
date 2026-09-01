import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/design-system';

interface OnboardingPaginationProps {
  total: number;
  activeIndex: number;
}

export function OnboardingPagination({
  total,
  activeIndex,
}: OnboardingPaginationProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, index) => {
        const isActive = index === activeIndex;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              isActive ? styles.dotActive : styles.dotInactive,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    height: spacing.sm,
    borderRadius: radius.pill,
  },
  dotActive: {
    width: spacing.xxl,
    backgroundColor: colors.primary,
  },
  dotInactive: {
    width: spacing.sm,
    backgroundColor: colors.border,
  },
});
