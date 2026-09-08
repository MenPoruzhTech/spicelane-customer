import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BackButton } from '@/components/layout/BackButton';
import { colors, dimensions } from '@/design-system';

interface ScreenTitleHeaderProps {
  title: string;
  onBackPress?: () => void;
  align?: 'center' | 'left';
}

export function ScreenTitleHeader({
  title,
  onBackPress,
  align = 'center',
}: ScreenTitleHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.sideSlot}>
        {onBackPress ? (
          <BackButton onPress={onBackPress} variant="header" />
        ) : null}
      </View>
      <AppText
        variant="headingMedium"
        color={colors.textPrimary}
        style={[styles.title, align === 'left' && styles.titleLeft]}
      >
        {title}
      </AppText>
      <View style={styles.sideSlot} />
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
  titleLeft: {
    textAlign: 'left',
  },
});
