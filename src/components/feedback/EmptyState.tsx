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
      <AppText
        variant="headingMedium"
        color={colors.textPrimary}
        style={styles.title}
      >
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
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  title: {
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 32,
    paddingVertical: spacing.sm,
  },
  description: {
    marginTop: spacing.sm,
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 22,
  },
});
