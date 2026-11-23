import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { colors, radius, spacing } from '@/design-system';

interface CartTtlBannerProps {
  /** From server `cart_ttl_hours`. Omit / null → hide. */
  cartTtlHours: number | null | undefined;
}

export function CartTtlBanner({ cartTtlHours }: CartTtlBannerProps) {
  if (cartTtlHours == null || !Number.isFinite(cartTtlHours) || cartTtlHours <= 0) {
    return null;
  }

  const hoursLabel =
    cartTtlHours === 1 ? '1 hour' : `${Math.round(cartTtlHours)} hours`;

  return (
    <View
      style={styles.banner}
      accessibilityRole="text"
      accessibilityLabel={`Cart items expire after ${hoursLabel} of inactivity`}
    >
      <AppIcon name="clock" color={colors.textSecondary} size={18} />
      <AppText variant="bodySmall" color={colors.textSecondary} style={styles.copy}>
        Items older than {hoursLabel} are removed automatically.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  copy: {
    flex: 1,
  },
});
