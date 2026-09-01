import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import { colors, dimensions, radius, spacing } from '@/design-system';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'inverted';

interface AppButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles: Record<
  ButtonVariant,
  { container: ViewStyle; textColor: string; pressedBg: string }
> = {
  primary: {
    container: { backgroundColor: colors.primary },
    textColor: colors.textOnPrimary,
    pressedBg: colors.primaryPressed,
  },
  secondary: {
    container: { backgroundColor: colors.surfaceMuted },
    textColor: colors.textPrimary,
    pressedBg: colors.border,
  },
  outline: {
    container: {
      backgroundColor: colors.transparent,
      borderWidth: 1,
      borderColor: colors.tertiary,
    },
    textColor: colors.textPrimary,
    pressedBg: colors.surfaceMuted,
  },
  ghost: {
    container: { backgroundColor: colors.transparent },
    textColor: colors.primary,
    pressedBg: colors.surfaceMuted,
  },
  danger: {
    container: { backgroundColor: colors.error },
    textColor: colors.textOnPrimary,
    pressedBg: colors.primaryPressed,
  },
  inverted: {
    container: { backgroundColor: colors.tertiary },
    textColor: colors.textInverse,
    pressedBg: '#2A2B28',
  },
};

export function AppButton({
  title,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  ...props
}: AppButtonProps) {
  const variantStyle = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.container,
        variantStyle.container,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && { backgroundColor: variantStyle.pressedBg },
        isDisabled && styles.disabled,
        style as ViewStyle,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.textColor} />
      ) : (
        <AppText variant="labelLarge" color={variantStyle.textColor}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: dimensions.buttonHeight,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    minWidth: dimensions.minTouchTarget,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
});
