import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, spacing } from '@/design-system';

interface StarRatingInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({
  label,
  value,
  onChange,
}: StarRatingInputProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="labelLarge" color={colors.textPrimary}>
        {label}
      </AppText>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map(star => {
          const selected = star <= value;
          return (
            <Pressable
              key={star}
              accessibilityRole="button"
              accessibilityLabel={`${label} ${star} star${star === 1 ? '' : 's'}`}
              accessibilityState={{ selected }}
              onPress={() => onChange(star)}
              style={styles.starButton}
            >
              <AppIcon
                name="star"
                color={selected ? colors.warning : colors.disabled}
                fill={selected ? colors.warning : 'none'}
                size={dimensions.iconSizeMedium}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  starButton: {
    minWidth: dimensions.minTouchTarget,
    minHeight: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
