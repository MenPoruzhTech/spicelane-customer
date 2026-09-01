import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppLoader } from '@/components/common/AppLoader';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <View style={styles.container}>
      <AppLoader />
      <AppText
        variant="bodyMedium"
        color={colors.textSecondary}
        style={styles.message}
      >
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  message: {
    marginTop: spacing.md,
  },
});
