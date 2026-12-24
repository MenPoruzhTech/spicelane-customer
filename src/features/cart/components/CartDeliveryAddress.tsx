import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { colors, radius, shadows, spacing } from '@/design-system';

interface CartDeliveryAddressProps {
  label: string;
  address: string;
  isUnserviceable?: boolean;
  unserviceableReason?: string;
  onChangePress?: () => void;
}

export function CartDeliveryAddress({
  label,
  address,
  isUnserviceable,
  unserviceableReason,
  onChangePress,
}: CartDeliveryAddressProps) {
  return (
    <View
      style={[
        styles.card,
        shadows.small,
        isUnserviceable && styles.cardUnserviceable,
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          isUnserviceable && styles.iconWrapUnserviceable,
        ]}
      >
        <AppIcon
          name={isUnserviceable ? 'alertTriangle' : 'pin'}
          color={isUnserviceable ? colors.error : colors.primary}
          size={20}
        />
      </View>
      <View style={styles.copy}>
        <View style={styles.headerRow}>
          <AppText variant="labelMedium" color={colors.textSecondary}>
            Deliver to {label}
          </AppText>
          {isUnserviceable ? (
            <View style={styles.badge}>
              <AppText variant="labelSmall" color={colors.error}>
                Not Serviceable
              </AppText>
            </View>
          ) : null}
        </View>
        <AppText
          variant="labelLarge"
          color={colors.textPrimary}
          numberOfLines={1}
        >
          {address}
        </AppText>
        {isUnserviceable ? (
          <AppText variant="bodySmall" color={colors.error} numberOfLines={2}>
            {unserviceableReason ?? 'Outside delivery radius'}
          </AppText>
        ) : null}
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
  cardUnserviceable: {
    borderColor: colors.error,
    borderWidth: 1.5,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapUnserviceable: {
    backgroundColor: '#FDE8E8',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  badge: {
    backgroundColor: '#FDE8E8',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  changeButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
});
