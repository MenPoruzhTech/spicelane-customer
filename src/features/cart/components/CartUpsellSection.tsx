import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { UpsellItem } from '../constants/mockUpsell';

interface CartUpsellSectionProps {
  items: UpsellItem[];
  onAddItem: (item: UpsellItem) => void;
}

export function CartUpsellSection({ items, onAddItem }: CartUpsellSectionProps) {
  return (
    <View style={styles.container}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Complete Your Meal
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {items.map(item => (
          <View key={item.id} style={[styles.card, shadows.small]}>
            <Image
              source={item.image}
              style={styles.image}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {item.name}
            </AppText>
            <View style={styles.footer}>
              <AppText variant="labelLarge" color={colors.primary}>
                {formatCurrency(item.price)}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add ${item.name}`}
                onPress={() => onAddItem(item)}
                style={styles.addButton}
              >
                <AppText variant="labelLarge" color={colors.textOnPrimary}>
                  +
                </AppText>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  card: {
    width: 148,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  image: {
    width: '100%',
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
