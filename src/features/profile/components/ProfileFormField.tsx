import React from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, radius, spacing, typography } from '@/design-system';

interface ProfileFormFieldProps extends TextInputProps {
  label: string;
  icon: AppIconName;
}

export function ProfileFormField({
  label,
  icon,
  style,
  ...props
}: ProfileFormFieldProps) {
  return (
    <View style={styles.wrapper}>
      <AppText variant="labelMedium" color={colors.textSecondary}>
        {label}
      </AppText>
      <View style={styles.inputRow}>
        <AppIcon name={icon} color={colors.textSecondary} size={18} />
        <TextInput
          placeholderTextColor={colors.textTertiary}
          style={[styles.input, style]}
          {...props}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: dimensions.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  input: {
    ...typography.bodyMedium,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
});
