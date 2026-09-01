import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <AppText variant="headingSmall" color={colors.error}>
        {title}
      </AppText>
      <AppText
        variant="bodyMedium"
        color={colors.textSecondary}
        style={styles.message}
      >
        {message}
      </AppText>
      {onRetry ? (
        <AppButton
          title="Try Again"
          variant="outline"
          onPress={onRetry}
          style={styles.button}
        />
      ) : null}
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
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.lg,
  },
});
