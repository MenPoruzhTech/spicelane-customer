import React from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native';
import { colors, dimensions, radius } from '@/design-system';

interface AppIconButtonProps extends PressableProps {
  icon: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'tertiary';
  size?: number;
}

const variantColors = {
  primary: colors.primary,
  secondary: colors.secondary,
  tertiary: colors.tertiary,
} as const;

export function AppIconButton({
  icon,
  variant = 'primary',
  size = dimensions.minTouchTarget,
  disabled,
  style,
  ...props
}: AppIconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius.round,
          backgroundColor: variantColors[variant],
          opacity: pressed ? 0.85 : disabled ? 0.5 : 1,
        },
        style as ViewStyle,
      ]}
      {...props}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
