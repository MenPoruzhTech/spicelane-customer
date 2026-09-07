import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { SavedAddress } from '../constants/mockAddresses';

interface SavedAddressCardProps {
  address: SavedAddress;
  onEdit: () => void;
  onDelete: () => void;
}

export function SavedAddressCard({
  address,
  onEdit,
  onDelete,
}: SavedAddressCardProps) {
  const isHome = address.label === 'Home';

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: isHome
                ? colors.primaryLight
                : colors.surfaceMuted,
            },
          ]}
        >
          <AppIcon
            name={isHome ? 'home' : 'briefcase'}
            color={isHome ? colors.primary : colors.textSecondary}
            size={20}
          />
        </View>
        <View style={styles.copy}>
          <View style={styles.labelRow}>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {address.label}
            </AppText>
            {address.isDefault ? (
              <View style={styles.defaultBadge}>
                <AppText variant="labelSmall" color={colors.textOnPrimary}>
                  DEFAULT
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="bodyMedium" color={colors.textSecondary}>
            {address.addressLine}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onEdit}
          style={styles.actionButton}
        >
          <AppIcon name="pencil" color={colors.textPrimary} size={16} />
          <AppText variant="labelMedium" color={colors.textPrimary}>
            Edit
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onDelete}
          style={styles.actionButton}
        >
          <AppIcon name="trash" color={colors.primary} size={16} />
          <AppText variant="labelMedium" color={colors.primary}>
            Delete
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  defaultBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
  },
});
