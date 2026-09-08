import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { ProfileMenuItem } from '../types/profile';

interface ProfileMenuListProps {
  items: ProfileMenuItem[];
  onItemPress: (item: ProfileMenuItem) => void;
}

export function ProfileMenuList({ items, onItemPress }: ProfileMenuListProps) {
  return (
    <View style={[styles.card, shadows.small]}>
      {items.map((item, index) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          onPress={() => onItemPress(item)}
          style={[
            styles.row,
            index < items.length - 1 && styles.rowBorder,
          ]}
        >
          <View style={styles.iconWrap}>
            <AppIcon
              name={item.icon as AppIconName}
              color={colors.primary}
              size={20}
            />
          </View>
          <AppText variant="labelLarge" color={colors.textPrimary} style={styles.label}>
            {item.label}
          </AppText>
          <AppIcon name="chevronRight" color={colors.textTertiary} size={18} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    minHeight: 56,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
  },
});
