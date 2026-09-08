import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Briefcase,
  Check,
  Home,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { SavedAddress } from '../types/address';

interface SavedAddressCardProps {
  address: SavedAddress;
  selected?: boolean;
  selectMode?: boolean;
  onPress?: () => void;
  onSetDefault: () => void;
  onEdit?: () => void;
  onDelete: () => void;
}

function LabelIcon({
  label,
  color,
}: {
  label: SavedAddress['label'];
  color: string;
}) {
  if (label === 'Home') {
    return <Home color={color} size={20} strokeWidth={2.2} />;
  }
  if (label === 'Work') {
    return <Briefcase color={color} size={20} strokeWidth={2.2} />;
  }
  if (label === 'Current') {
    return <MapPin color={color} size={20} strokeWidth={2.2} />;
  }
  return <MapPin color={color} size={20} strokeWidth={2.2} />;
}

export function SavedAddressCard({
  address,
  selected,
  selectMode,
  onPress,
  onSetDefault,
  onEdit,
  onDelete,
}: SavedAddressCardProps) {
  const accent =
    address.label === 'Home'
      ? colors.primary
      : address.label === 'Work'
        ? colors.secondary
        : address.label === 'Current'
          ? colors.primary
          : colors.textSecondary;

  const title =
    address.label === 'Current' ? 'Current location' : address.label;

  return (
    <Pressable
      accessibilityRole={selectMode ? 'button' : undefined}
      accessibilityState={selectMode ? { selected: !!selected } : undefined}
      onPress={onPress}
      style={[
        styles.card,
        shadows.small,
        selected && styles.cardSelected,
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
          <LabelIcon label={address.label} color={accent} />
        </View>

        <View style={styles.copy}>
          <View style={styles.labelRow}>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {title}
            </AppText>
            {address.isDefault ? (
              <View style={styles.defaultBadge}>
                <AppText variant="labelSmall" color={colors.textOnPrimary}>
                  DEFAULT
                </AppText>
              </View>
            ) : null}
            {selected ? (
              <View style={styles.selectedBadge}>
                <Check color={colors.secondary} size={14} strokeWidth={2.5} />
                <AppText variant="labelSmall" color={colors.secondary}>
                  SELECTED
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            numberOfLines={3}
          >
            {address.addressLine}
          </AppText>
        </View>
      </View>

      {!selectMode ? (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onSetDefault}
            disabled={address.isDefault}
            style={[
              styles.actionButton,
              address.isDefault && styles.actionDisabled,
            ]}
          >
            <Check
              color={
                address.isDefault ? colors.textTertiary : colors.textPrimary
              }
              size={16}
              strokeWidth={2.2}
            />
            <AppText
              variant="labelMedium"
              color={
                address.isDefault ? colors.textTertiary : colors.textPrimary
              }
            >
              {address.isDefault ? 'Default' : 'Set default'}
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onEdit}
            style={styles.actionButton}
          >
            <Pencil color={colors.textPrimary} size={16} strokeWidth={2.2} />
            <AppText variant="labelMedium" color={colors.textPrimary}>
              Edit
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onDelete}
            style={styles.actionButton}
          >
            <Trash2 color={colors.primary} size={16} strokeWidth={2.2} />
            <AppText variant="labelMedium" color={colors.primary}>
              Delete
            </AppText>
          </Pressable>
        </View>
      ) : (
        <AppText variant="labelMedium" color={colors.primary} style={styles.tapHint}>
          Tap to deliver here
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardSelected: {
    borderColor: colors.secondary,
    backgroundColor: '#F3FBF6',
  },
  topRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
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
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  defaultBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
    backgroundColor: colors.surfaceMuted,
  },
  actionDisabled: {
    opacity: 0.7,
  },
  tapHint: {
    textAlign: 'right',
  },
});
