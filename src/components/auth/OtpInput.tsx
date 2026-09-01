import React, { useRef, type ComponentRef } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, spacing, typography } from '@/design-system';

const OTP_LENGTH = 6;

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function OtpInput({ value, onChange, error }: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { width } = useWindowDimensions();
  const boxSize = Math.min(
    (width - spacing.lg * 2 - spacing.sm * 5) / OTP_LENGTH,
    52,
  );

  const digits = value.padEnd(OTP_LENGTH, ' ').split('').slice(0, OTP_LENGTH);
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);

  const handleChange = (text: string) => {
    onChange(text.replace(/\D/g, '').slice(0, OTP_LENGTH));
  };

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Enter verification code"
        onPress={() => inputRef.current?.focus()}
        style={styles.row}
      >
        {digits.map((digit, index) => {
          const isFocused = index === activeIndex && value.length < OTP_LENGTH;
          return (
            <View
              key={index}
              style={[
                styles.box,
                { width: boxSize, height: boxSize },
                isFocused && styles.boxFocused,
                error ? styles.boxError : null,
              ]}
            >
              <AppText variant="headingSmall" color={colors.textPrimary}>
                {digit.trim()}
              </AppText>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={OTP_LENGTH}
        style={styles.hiddenInput}
        autoFocus
      />

      {error ? (
        <AppText variant="caption" color={colors.error} style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  box: {
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFocused: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  boxError: {
    borderColor: colors.error,
  },
  hiddenInput: {
    ...typography.bodyMedium,
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  error: {
    marginTop: spacing.sm,
  },
});
