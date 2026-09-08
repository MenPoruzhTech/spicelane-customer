import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { images } from '@/assets';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { UserProfile } from '../types/profile';

interface ProfileUserCardProps {
  profile: UserProfile;
  onPress?: () => void;
}

export function ProfileUserCard({ profile, onPress }: ProfileUserCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, shadows.small]}
    >
      <Image
        source={
          profile.avatarUri
            ? { uri: profile.avatarUri }
            : profile.avatarSource ?? images.onboardingHero2
        }
        style={styles.avatar}
        resizeMode="cover"
      />
      <View style={styles.copy}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          {profile.fullName}
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          {profile.email}
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          {profile.phoneNumber}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.round,
    backgroundColor: colors.surfaceMuted,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
