import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { images } from '@/assets';
import { colors, dimensions, radius } from '@/design-system';

interface BrandHeaderProps {
  avatarSource?: number;
  avatarUri?: string;
  onAvatarPress?: () => void;
}

export function BrandHeader({
  avatarSource,
  avatarUri,
  onAvatarPress,
}: BrandHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <AppIcon name="pin" color={colors.primary} size={dimensions.iconSizeMedium} />
        <Image
          source={images.logo}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="SpicyLane logo"
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={onAvatarPress}
        style={styles.avatarButton}
      >
        <Image
          source={
            avatarUri
              ? { uri: avatarUri }
              : avatarSource ?? images.onboardingHero2
          }
          style={styles.avatar}
          resizeMode="cover"
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: dimensions.headerHeight,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  logo: {
    height: 32,
    width: 140,
  },
  avatarButton: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
});
