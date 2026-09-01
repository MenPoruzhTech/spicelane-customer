import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors, spacing } from '@/design-system';

interface AppDividerProps extends ViewProps {
  vertical?: boolean;
}

export function AppDivider({
  vertical = false,
  style,
  ...props
}: AppDividerProps) {
  return (
    <View
      style={[vertical ? styles.vertical : styles.horizontal, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  horizontal: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  vertical: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.sm,
  },
});
