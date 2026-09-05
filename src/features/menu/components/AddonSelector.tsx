import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { AddonOption } from '@/features/catalog/types/dish';

interface AddonSelectorProps {
  addons: AddonOption[];
  selectedAddonIds: string[];
  onToggle: (addonId: string) => void;
}

export function AddonSelector({
  addons,
  selectedAddonIds,
  onToggle,
}: AddonSelectorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          Add-ons
        </AppText>
        <AppText variant="labelMedium" color={colors.textSecondary}>
          Optional
        </AppText>
      </View>

      {addons.map(addon => {
        const isSelected = selectedAddonIds.includes(addon.id);

        return (
          <Pressable
            key={addon.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onToggle(addon.id)}
            style={[styles.option, isSelected && styles.optionSelected]}
          >
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
              {isSelected ? (
                <AppText variant="labelSmall" color={colors.textOnPrimary}>
                  ✓
                </AppText>
              ) : null}
            </View>
            <AppText
              variant="labelLarge"
              color={colors.textPrimary}
              style={styles.label}
            >
              {addon.label}
            </AppText>
            <AppText variant="labelMedium" color={colors.textSecondary}>
              +{formatCurrency(addon.price)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceMuted,
  },
  checkbox: {
    width: spacing.lg,
    height: spacing.lg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  label: {
    flex: 1,
  },
});
