import React, { useCallback } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { images } from '@/assets';
import { ProfileFormField } from '../components/ProfileFormField';
import { usePersonalInfoForm } from '../hooks/useProfile';
import type { AppStackParamList } from '@/types';
import { colors, radius, shadows, spacing } from '@/design-system';

export function PersonalInformationScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    form,
    isSaving,
    isLoading,
    isValid,
    error,
    updateField,
    saveChanges,
    refresh,
  } = usePersonalInfoForm();
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const handleSave = async () => {
    const ok = await saveChanges();
    if (ok) {
      navigation.goBack();
      return;
    }
    if (error) {
      Alert.alert('Unable to save', error);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading profile..." />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.header}>
          <ScreenTitleHeader
            title="Personal Information"
            onBackPress={() => navigation.goBack()}
          />
        </View>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom:
                Math.max(insets.bottom, spacing.md) + spacing.xxxl + 72,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Image
                source={
                  form.avatarUri
                    ? { uri: form.avatarUri }
                    : form.avatarSource ?? images.onboardingHero2
                }
                style={styles.avatar}
                resizeMode="cover"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change photo"
                style={styles.editBadge}
                onPress={() =>
                  Alert.alert(
                    'Photo',
                    'Profile photo upload will be available in a later update.',
                  )
                }
              >
                <AppIcon name="pencil" color={colors.textOnPrimary} size={14} />
              </Pressable>
            </View>
            <AppText variant="bodySmall" color={colors.textTertiary}>
              Photo upload coming soon
            </AppText>
          </View>

          <View style={[styles.formCard, shadows.small]}>
            <ProfileFormField
              label="Full Name"
              icon="profile"
              value={form.fullName}
              onChangeText={value => updateField('fullName', value)}
            />
            <ProfileFormField
              label="Date of Birth"
              icon="calendar"
              value={form.dateOfBirth}
              onChangeText={value => updateField('dateOfBirth', value)}
              placeholder="YYYY-MM-DD"
            />
            <ProfileFormField
              label="Email"
              icon="mail"
              value={form.email}
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={value => updateField('email', value)}
            />
            <ProfileFormField
              label="Phone Number"
              icon="phone"
              value={form.phoneNumber}
              keyboardType="phone-pad"
              editable={false}
            />
            <AppText variant="bodySmall" color={colors.textTertiary}>
              Phone number is managed via login and cannot be edited here.
            </AppText>
          </View>

          {error ? (
            <AppText variant="bodySmall" color={colors.error}>
              {error}
            </AppText>
          ) : null}

          <AppButton
            title="Save Changes"
            fullWidth
            loading={isSaving}
            disabled={!isValid || isSaving}
            onPress={() => {
              void handleSave();
            }}
          />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  avatarSection: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarWrap: {
    width: 112,
    height: 112,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: radius.round,
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: colors.surfaceMuted,
  },
  editBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
  },
});
