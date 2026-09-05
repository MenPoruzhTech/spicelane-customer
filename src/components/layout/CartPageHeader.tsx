import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BackButton } from '@/components/layout/BackButton';
import { AppIcon } from '@/components/icons';
import { colors, dimensions } from '@/design-system';

interface CartPageHeaderProps {
  title: string;
  onBackPress?: () => void;
  onMenuPress?: () => void;
}

export function CartPageHeader({
  title,
  onBackPress,
  onMenuPress,
}: CartPageHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.sideSlot}>
        {onBackPress ? (
          <BackButton onPress={onBackPress} variant="header" />
        ) : null}
      </View>
      <AppText variant="headingMedium" color={colors.textPrimary} style={styles.title}>
        {title}
      </AppText>
      <View style={styles.sideSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More options"
          onPress={onMenuPress}
          style={styles.menuButton}
        >
          <AppIcon
            name="moreVertical"
            color={colors.textPrimary}
            size={dimensions.iconSizeMedium}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: dimensions.headerHeight,
  },
  sideSlot: {
    width: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  menuButton: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
