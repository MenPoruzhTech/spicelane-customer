import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { colors, radius, shadows, spacing } from '@/design-system';

interface CartDeliveryAddressProps {
  label: string;
  address: string;
  onChangePress?: () => void;
}

export function CartDeliveryAddress({
  label,
  address,
  onChangePress,
}: CartDeliveryAddressProps) {
  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.iconWrap}>
        <AppIcon name="pin" color={colors.primary} size={20} />
      </View>
      <View style={styles.copy}>
        <AppText variant="labelMedium" color={colors.textSecondary}>
          Deliver to {label}
        </AppText>
        <AppText variant="labelLarge" color={colors.textPrimary} numberOfLines={1}>
          {address}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onChangePress}
        style={styles.changeButton}
      >
        <AppText variant="labelLarge" color={colors.primary}>
          Change
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  changeButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
});
