import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { BackButton } from '@/components/layout/BackButton';
import { images } from '@/assets';
import { colors, dimensions } from '@/design-system';

interface AppTopHeaderProps {
  onNotificationPress?: () => void;
  showNotification?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
}

export function AppTopHeader({
  onNotificationPress,
  showNotification,
  onBackPress,
  backAccessibilityLabel,
}: AppTopHeaderProps) {
  const shouldShowNotification =
    showNotification ?? Boolean(onNotificationPress);

  return (
    <View style={styles.container}>
      <View style={styles.leftSlot}>
        {onBackPress ? (
          <BackButton
            onPress={onBackPress}
            accessibilityLabel={backAccessibilityLabel}
            variant="header"
          />
        ) : null}
      </View>

      <Image
        source={images.logo}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="SpicyLane logo"
      />

      <View style={styles.rightSlot}>
        {shouldShowNotification ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            onPress={onNotificationPress}
            style={styles.notificationButton}
          >
            <AppIcon
              name="notification"
              color={colors.textPrimary}
              size={dimensions.iconSizeMedium}
            />
          </Pressable>
        ) : null}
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
  leftSlot: {
    width: dimensions.minTouchTarget,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightSlot: {
    width: dimensions.minTouchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  logo: {
    flex: 1,
    height: 36,
  },
  notificationButton: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    borderRadius: dimensions.minTouchTarget / 2,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
