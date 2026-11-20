import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';

/** Full-width strip on dish image — text always readable, no clipped pill. */
export function OutOfStockOverlay() {
  return (
    <View style={styles.bar} pointerEvents="none" accessibilityElementsHidden>
      <AppText
        variant="labelSmall"
        color={colors.textInverse}
        numberOfLines={1}
        style={styles.label}
      >
        Out of stock
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  label: {
    textAlign: 'center',
  },
});
