import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors, radius, shadows, spacing } from '@/design-system';

interface AppCardProps extends ViewProps {
  children: React.ReactNode;
  elevated?: boolean;
}

export function AppCard({
  children,
  elevated = false,
  style,
  ...props
}: AppCardProps) {
  return (
    <View style={[styles.card, elevated && shadows.small, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
