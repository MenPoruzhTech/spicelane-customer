import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import { DietaryIndicator } from './DietaryIndicator';
import { getDietaryLabel } from '../utils/dietary';
import type { HomeDish } from '../types/home';

interface BestSellerCardProps {
  dish: HomeDish;
  onPress?: (dish: HomeDish) => void;
  onAddPress?: (dish: HomeDish) => void;
}

export function BestSellerCard({
  dish,
  onPress,
  onAddPress,
}: BestSellerCardProps) {
  const isOutOfStock = dish.available === false;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isOutOfStock }}
      onPress={() => onPress?.(dish)}
      style={[styles.card, shadows.small, isOutOfStock && styles.cardUnavailable]}
    >
      <View>
        <Image
          source={dish.image}
          style={[styles.image, isOutOfStock && styles.imageUnavailable]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        {isOutOfStock ? (
          <View style={styles.oosBadge}>
            <AppText variant="labelSmall" color={colors.textInverse}>
              Out of stock
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText
            variant="labelLarge"
            color={colors.textPrimary}
            numberOfLines={1}
            style={styles.name}
          >
            {dish.name}
          </AppText>
          <DietaryIndicator diet={dish.diet} />
        </View>
        {dish.rating != null ? (
          <AppText variant="labelSmall" color={colors.textSecondary}>
            ★ {dish.rating.toFixed(1)}
            {dish.reviewCount != null && dish.reviewCount > 0
              ? ` · ${dish.reviewCount}`
              : ''}
          </AppText>
        ) : null}
        <DishPrice price={dish.price} offerPrice={dish.offerPrice} />
      </View>
      <AppButton
        title="Add"
        size="sm"
        disabled={isOutOfStock}
        onPress={() => onAddPress?.(dish)}
        accessibilityLabel={
          isOutOfStock
            ? `${dish.name} is out of stock`
            : `Add ${dish.name}, ${getDietaryLabel(dish.diet)}`
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.md,
  },
  image: {
    width: dimensions.cuisineImageSize,
    height: dimensions.cuisineImageSize,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flexShrink: 1,
  },
  cardUnavailable: {
    opacity: 0.72,
  },
  imageUnavailable: {
    opacity: 0.55,
  },
  oosBadge: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
