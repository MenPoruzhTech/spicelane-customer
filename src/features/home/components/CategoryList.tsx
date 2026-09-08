import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, radius, spacing } from '@/design-system';
import type { CuisineCategory } from '../types/home';

interface CategoryListProps {
  title: string;
  categories: CuisineCategory[];
  onCategoryPress?: (category: CuisineCategory) => void;
}

export function CategoryList({
  title,
  categories,
  onCategoryPress,
}: CategoryListProps) {
  return (
    <View>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        {title}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {categories.map(category => (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityLabel={category.name}
            onPress={() => onCategoryPress?.(category)}
            style={styles.item}
          >
            <Image
              source={category.image}
              style={styles.image}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <AppText
              variant="labelMedium"
              color={colors.textPrimary}
              style={styles.label}
              numberOfLines={1}
            >
              {category.name}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingTop: spacing.lg,
    paddingRight: spacing.lg,
    gap: spacing.lg,
  },
  item: {
    width: dimensions.cuisineImageSize,
    alignItems: 'center',
  },
  image: {
    width: dimensions.cuisineImageSize,
    height: dimensions.cuisineImageSize,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  label: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
