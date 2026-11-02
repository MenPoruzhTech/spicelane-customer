import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { AppIcon } from '@/components/icons';
import { DietaryIndicator } from '@/features/home/components/DietaryIndicator';
import { getDietaryLabel } from '@/features/home/utils/dietary';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import type { DishSummary } from '@/features/catalog/types/dish';

interface SearchResultCardProps {
  dish: DishSummary;
  onPress: (dish: DishSummary) => void;
  onAddPress: (dish: DishSummary) => void;
}

export function SearchResultCard({
  dish,
  onPress,
  onAddPress,
}: SearchResultCardProps) {
  const isOutOfStock = dish.available === false;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isOutOfStock }}
      onPress={() => onPress(dish)}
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
          <DietaryIndicator diet={dish.diet} />
          <AppText
            variant="labelLarge"
            color={colors.textPrimary}
            numberOfLines={1}
            style={styles.name}
          >
            {dish.name}
          </AppText>
        </View>
        <AppText
          variant="bodySmall"
          color={colors.textSecondary}
          numberOfLines={2}
        >
          {dish.description}
        </AppText>
        <View style={styles.footer}>
          <View style={styles.meta}>
            {dish.rating != null ? (
              <View style={styles.ratingRow}>
                <AppIcon
                  name="star"
                  color={colors.primary}
                  size={dimensions.iconSizeSmall}
                />
                <AppText variant="labelSmall" color={colors.textSecondary}>
                  {dish.rating.toFixed(1)}
                  {dish.reviewCount != null && dish.reviewCount > 0
                    ? ` (${dish.reviewCount})`
                    : ''}
                </AppText>
              </View>
            ) : null}
            <DishPrice price={dish.price} offerPrice={dish.offerPrice} />
          </View>
          <AppButton
            title="Add"
            size="sm"
            disabled={isOutOfStock}
            onPress={() => onAddPress(dish)}
            accessibilityLabel={
              isOutOfStock
                ? `${dish.name} is out of stock`
                : `Add ${dish.name}, ${getDietaryLabel(dish.diet)}`
            }
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: {
    width: dimensions.foodCardImageSize,
    height: dimensions.foodCardImageSize,
    backgroundColor: colors.surfaceMuted,
  },
  body: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  cardUnavailable: {
    opacity: 0.72,
  },
  imageUnavailable: {
    opacity: 0.55,
  },
  oosBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
