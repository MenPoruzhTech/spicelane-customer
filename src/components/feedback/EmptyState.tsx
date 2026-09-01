import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, spacing } from '@/design-system';

interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        {title}
      </AppText>
      {description ? (
        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          style={styles.description}
        >
          {description}
        </AppText>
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
  description: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
