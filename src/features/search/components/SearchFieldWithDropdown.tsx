import React, { useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { SearchBar } from '@/features/home/components/SearchBar';
import { useSearchResults } from '@/features/search/hooks/useSearchResults';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { DishSummary } from '@/features/catalog/types/dish';

const MAX_SUGGESTIONS = 5;

interface SearchFieldWithDropdownProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit?: () => void;
  onSelectDish: (dish: DishSummary) => void;
  /** When provided, reuse parent search results (avoids duplicate API). */
  sharedResults?: {
    status: string;
    data: DishSummary[];
  };
}

export function SearchFieldWithDropdown({
  value,
  onChangeText,
  onSubmit,
  onSelectDish,
  sharedResults,
}: SearchFieldWithDropdownProps) {
  const owned = useSearchResults({
    query: sharedResults ? '' : value,
  });
  const status = sharedResults?.status ?? owned.status;
  const data = sharedResults?.data ?? owned.data;
  const suggestions = useMemo(
    () => (status === 'success' ? data.slice(0, MAX_SUGGESTIONS) : []),
    [data, status],
  );
  const showDropdown = value.trim().length >= 2 && suggestions.length > 0;

  return (
    <View style={styles.wrapper}>
      <SearchBar value={value} onChangeText={onChangeText} onSubmit={onSubmit} />
      {showDropdown ? (
        <View style={[styles.dropdown, shadows.medium]}>
          {suggestions.map(dish => (
            <Pressable
              key={dish.id}
              accessibilityRole="button"
              onPress={() => onSelectDish(dish)}
              style={styles.suggestionRow}
            >
              <View style={styles.suggestionCopy}>
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  {dish.name}
                </AppText>
                <AppText
                  variant="bodySmall"
                  color={colors.textSecondary}
                  numberOfLines={1}
                >
                  {dish.categories.join(' • ')}
                </AppText>
              </View>
              <DishPrice
                price={dish.price}
                offerPrice={dish.offerPrice}
                variant="labelMedium"
                strikeVariant="labelSmall"
              />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 20,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  suggestionCopy: {
    flex: 1,
    gap: spacing.xs,
  },
});
