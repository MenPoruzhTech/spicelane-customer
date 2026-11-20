import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, spacing } from '@/design-system';
import type { CuisineCategory } from '../types/home';

const VISIBLE_CUISINES = 4;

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
  const { width: windowWidth } = useWindowDimensions();
  const itemWidth = useMemo(() => {
    // Home content already pads left/right by spacing.lg.
    const contentWidth = windowWidth - spacing.lg * 2;
    const gaps = spacing.lg * (VISIBLE_CUISINES - 1);
    return Math.floor((contentWidth - gaps) / VISIBLE_CUISINES);
  }, [windowWidth]);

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
            style={[styles.item, { width: itemWidth }]}
          >
            <Image
              source={category.image}
              style={[
                styles.image,
                { width: itemWidth, height: itemWidth },
              ]}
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
    alignItems: 'center',
  },
  image: {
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
