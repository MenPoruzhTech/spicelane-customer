import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import {
  colors,
  dimensions,
  radius,
  spacing,
  typography,
} from '@/design-system';

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit?: () => void;
}

export function SearchBar({ value, onChangeText, onSubmit }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <AppIcon
        name="search"
        color={colors.textTertiary}
        size={dimensions.iconSizeMedium}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        placeholder="Search for dishes, meals or cuisines"
        placeholderTextColor={colors.textTertiary}
        accessibilityLabel="Search for dishes, meals or cuisines"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: dimensions.inputHeight,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  input: {
    ...typography.bodyMedium,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
});
