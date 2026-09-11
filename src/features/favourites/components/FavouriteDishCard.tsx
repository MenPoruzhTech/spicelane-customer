import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { DietaryIndicator } from '@/features/home/components/DietaryIndicator';
import { colors, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { FavouriteDish } from '../types/favourite';

interface FavouriteDishCardProps {
  dish: FavouriteDish;
  onToggleFavourite: () => void;
  onAdd: () => void;
  onPress?: () => void;
}

export function FavouriteDishCard({
  dish,
  onToggleFavourite,
  onAdd,
  onPress,
}: FavouriteDishCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, shadows.small]}
    >
      <Image source={dish.image} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.dietRow}>
            <DietaryIndicator diet={dish.diet} />
            <AppText variant="labelSmall" color={colors.textSecondary}>
              {dish.diet === 'veg' ? 'Veg' : 'Non-Veg'}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove from favourites"
            onPress={event => {
              event.stopPropagation?.();
              onToggleFavourite();
            }}
          >
            <AppIcon name="heart" color={colors.primary} size={20} />
          </Pressable>
        </View>

        <AppText variant="labelLarge" color={colors.textPrimary}>
          {dish.name}
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary} numberOfLines={1}>
          {dish.description}
        </AppText>

        <View style={styles.metaRow}>
          <AppIcon name="star" color={colors.warning} size={14} />
          <AppText variant="labelMedium" color={colors.textPrimary}>
            {dish.rating.toFixed(1)}
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {dish.reviewCountLabel}
          </AppText>
          <AppIcon name="clock" color={colors.textTertiary} size={14} />
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {dish.prepTimeMinutes} min
          </AppText>
        </View>

        <View style={styles.footer}>
          <AppText variant="headingSmall" color={colors.primary}>
            {formatCurrency(dish.price)}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${dish.name}`}
            onPress={event => {
              event.stopPropagation?.();
              onAdd();
            }}
            style={styles.addButton}
          >
            <AppText variant="headingSmall" color={colors.textOnPrimary}>
              +
            </AppText>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dietRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
