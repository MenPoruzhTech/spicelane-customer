import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { AppIcon } from '@/components/icons';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import { DietaryIndicator } from './DietaryIndicator';
import { getDietaryLabel } from '../utils/dietary';
import type { HomeDish } from '../types/home';

interface RecommendedFoodCardProps {
  dish: HomeDish;
  onPress?: (dish: HomeDish) => void;
  onAddPress?: (dish: HomeDish) => void;
}

export function RecommendedFoodCard({
  dish,
  onPress,
  onAddPress,
}: RecommendedFoodCardProps) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width * 0.58, 240);
  const isOutOfStock = dish.available === false;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isOutOfStock }}
      onPress={() => onPress?.(dish)}
      style={[
        styles.card,
        shadows.small,
        { width: cardWidth },
        isOutOfStock && styles.cardUnavailable,
      ]}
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
        ) : dish.rating != null ? (
          <View style={styles.ratingBadge}>
            <AppIcon
              name="star"
              color={colors.warning}
              size={dimensions.iconSizeSmall}
            />
            <AppText variant="labelSmall" color={colors.textInverse}>
              {dish.rating.toFixed(1)}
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
        <AppText
          variant="bodySmall"
          color={colors.textSecondary}
          numberOfLines={1}
          style={styles.description}
        >
          {dish.description}
        </AppText>
        <View style={styles.footer}>
          <DishPrice price={dish.price} offerPrice={dish.offerPrice} />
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
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    height: dimensions.foodCardImageSize,
    backgroundColor: colors.surfaceMuted,
  },
  cardUnavailable: {
    opacity: 0.72,
  },
  imageUnavailable: {
    opacity: 0.55,
  },
  ratingBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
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
  body: {
    padding: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
  },
  description: {
    marginTop: spacing.xs,
  },
  footer: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
