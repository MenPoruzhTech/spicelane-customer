import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { colors, dimensions, spacing } from '@/design-system';
import type { DeliveryLocation } from '../types/home';

interface LocationSelectorProps {
  location: DeliveryLocation;
  onPress?: () => void;
}

export function LocationSelector({ location, onPress }: LocationSelectorProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Delivering to ${location.label}, ${location.address}`}
      onPress={onPress}
      style={styles.container}
    >
      <AppIcon name="pin" color={colors.primary} size={dimensions.iconSizeMedium} />
      <View style={styles.copy}>
        <AppText variant="labelSmall" color={colors.textSecondary}>
          DELIVERING TO
        </AppText>
        <View style={styles.addressRow}>
          <AppText
            variant="labelLarge"
            color={colors.textPrimary}
            numberOfLines={1}
            style={styles.address}
          >
            {location.label} - {location.address}
          </AppText>
          <AppIcon
            name="chevronDown"
            color={colors.textPrimary}
            size={dimensions.iconSizeSmall}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: dimensions.minTouchTarget,
    paddingRight: spacing.md,
  },
  copy: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  address: {
    flexShrink: 1,
  },
});
