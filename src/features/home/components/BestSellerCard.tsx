import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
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
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress?.(dish)}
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
        <AppText variant="headingSmall" color={colors.primary}>
          {formatCurrency(dish.price)}
        </AppText>
      </View>
      <AppButton
        title="Add"
        size="sm"
        onPress={() => onAddPress?.(dish)}
        accessibilityLabel={`Add ${dish.name}, ${getDietaryLabel(dish.diet)}`}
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
});
