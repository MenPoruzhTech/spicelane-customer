import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { AppText } from './AppText';
import {
  colors,
  dimensions,
  radius,
  spacing,
  typography,
} from '@/design-system';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export function AppInput({
  label,
  error,
  helperText,
  required = false,
  editable = true,
  style,
  ...props
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error);
  const isDisabled = editable === false;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <AppText
          variant="labelMedium"
          color={colors.textSecondary}
          style={styles.label}
        >
          {label}
          {required ? ' *' : ''}
        </AppText>
      ) : null}

      <TextInput
        editable={editable}
        placeholderTextColor={colors.textTertiary}
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          hasError && styles.inputError,
          isDisabled && styles.inputDisabled,
          style,
        ]}
        onFocus={e => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={e => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        {...props}
      />

      {hasError ? (
        <AppText variant="caption" color={colors.error} style={styles.helper}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          color={colors.textTertiary}
          style={styles.helper}
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.bodyMedium,
    height: dimensions.inputHeight,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.transparent,
  },
  inputFocused: {
    borderColor: colors.borderFocused,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  inputDisabled: {
    backgroundColor: colors.disabled,
    color: colors.disabledText,
  },
  helper: {
    marginTop: spacing.xs,
  },
});
