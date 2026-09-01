import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppScreen } from '@/components/common/AppScreen';
import { colors, spacing } from '@/design-system';

export function AuthPlaceholderScreen() {
  return (
    <AppScreen>
      <View style={styles.container}>
        <AppText variant="headingMedium" color={colors.textPrimary}>
          Auth Flow
        </AppText>
        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          style={styles.subtitle}
        >
          Authentication screens will be implemented here.
        </AppText>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  subtitle: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
