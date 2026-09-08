import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { DietaryIndicator } from '@/features/home/components/DietaryIndicator';
import { getDietaryLabel } from '@/features/home/utils/dietary';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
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
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(dish)}
      style={[styles.card, shadows.small]}
    >
      <Image
        source={dish.image}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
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
                </AppText>
              </View>
            ) : null}
            <AppText variant="headingSmall" color={colors.primary}>
              {formatCurrency(dish.price)}
            </AppText>
          </View>
          <AppButton
            title="Add"
            size="sm"
            onPress={() => onAddPress(dish)}
            accessibilityLabel={`Add ${dish.name}, ${getDietaryLabel(dish.diet)}`}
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
});
