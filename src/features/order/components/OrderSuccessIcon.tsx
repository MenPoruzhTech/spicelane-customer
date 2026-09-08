import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors } from '@/design-system';

export function OrderSuccessIcon() {
  return (
    <View style={styles.outer}>
      <View style={styles.inner}>
        <AppText variant="headingLarge" color={colors.textOnSecondary}>
          ✓
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
