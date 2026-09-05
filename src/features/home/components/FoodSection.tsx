import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, dimensions, spacing } from '@/design-system';

interface FoodSectionProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  children: React.ReactNode;
}

export function FoodSection({
  title,
  actionLabel,
  onActionPress,
  children,
}: FoodSectionProps) {
  return (
    <View>
      <View style={styles.header}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          {title}
        </AppText>
        {actionLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            onPress={onActionPress}
            hitSlop={spacing.sm}
            style={styles.action}
          >
            <AppText variant="labelLarge" color={colors.primary}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: dimensions.minTouchTarget,
  },
  action: {
    minHeight: dimensions.minTouchTarget,
    justifyContent: 'center',
  },
});
