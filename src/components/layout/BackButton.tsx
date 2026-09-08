import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { AppIcon } from '@/components/icons';
import { colors, dimensions, radius, shadows } from '@/design-system';

interface BackButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
  variant?: 'default' | 'header';
}

export function BackButton({
  onPress,
  accessibilityLabel = 'Go back',
  variant = 'default',
}: BackButtonProps) {
  const isHeader = variant === 'header';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.button, isHeader ? styles.headerButton : styles.defaultButton]}
    >
      <AppIcon
        name="chevronLeft"
        color={colors.textPrimary}
        size={dimensions.iconSizeLarge}
      />
    </Pressable>
  );
}

const baseButton: ViewStyle = {
  width: dimensions.avatarSizeMedium,
  height: dimensions.avatarSizeMedium,
  borderRadius: radius.round,
  backgroundColor: colors.surface,
  alignItems: 'center',
  justifyContent: 'center',
};

const styles = StyleSheet.create({
  button: baseButton,
  defaultButton: {
    ...shadows.small,
  },
  headerButton: {
    borderWidth: 1,
    borderColor: colors.border,
  },
});
