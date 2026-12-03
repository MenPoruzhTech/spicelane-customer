import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BrandHeader } from '@/components/layout/BrandHeader';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { AppVersionText } from '@/components/common/AppVersionText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useStaleRefreshWhenActive } from '@/hooks/useStaleRefreshWhenActive';
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { images } from '@/assets';
import { PROFILE_MENU_ITEMS } from '../constants/mockProfile';
import { ProfileMenuList } from '../components/ProfileMenuList';
import { ProfileUserCard } from '../components/ProfileUserCard';
import { useProfile } from '../hooks/useProfile';
import type { ProfileMenuItem } from '../types/profile';
import type { AppStackParamList } from '@/types';
import { appConfig } from '@/config';
import { colors, radius, shadows, spacing } from '@/design-system';

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { signOut } = useAuthSession();
  const { activeTab, openOrders } = useMainTabsNavigation();
  const { profile, refresh } = useProfile();
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const menuItems = PROFILE_MENU_ITEMS.filter(item => {
    if (item.id === 'favourites') {
      return appConfig.featureFlags.ENABLE_FAVOURITES;
    }
    if (item.id === 'offers') {
      return appConfig.featureFlags.ENABLE_OFFERS;
    }
    return true;
  });

  useStaleRefreshWhenActive(activeTab === 'Profile', refresh);

  const handleMenuPress = (item: ProfileMenuItem) => {
    switch (item.id) {
      case 'orders':
        openOrders();
        break;
      case 'favourites':
        navigation.navigate('Favourites');
        break;
      case 'help':
        navigation.navigate('HelpSupport');
        break;
      case 'addresses':
        navigation.navigate('SavedAddresses');
        break;
      case 'offers':
        navigation.navigate('Offers');
        break;
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <BrandHeader
          avatarSource={
            profile?.avatarUri ? { uri: profile.avatarUri } : images.profile
          }
          onAvatarPress={() => navigation.navigate('PersonalInformation')}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {profile ? (
          <ProfileUserCard
            profile={profile}
            onPress={() => navigation.navigate('PersonalInformation')}
          />
        ) : null}

        <ProfileMenuList items={menuItems} onItemPress={handleMenuPress} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Logout"
          onPress={signOut}
          style={[styles.logoutCard, shadows.small]}
        >
          <AppIcon name="logout" color={colors.primary} size={20} />
          <AppText variant="labelLarge" color={colors.primary}>
            Logout
          </AppText>
        </Pressable>

        <AppVersionText style={styles.version} showEnvironment />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
  },
  version: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
});
