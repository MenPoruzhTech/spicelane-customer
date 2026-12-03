import React, { useCallback } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import {
  ActivityIndicator,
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

function formatDateOfBirthInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) {
    return digits;
  }
  if (digits.length <= 6) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

export function PersonalInformationScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    form,
    isSaving,
    isUploadingAvatar,
    isLoading,
    isValid,
    error,
    updateField,
    saveChanges,
    uploadAvatar,
    refresh,
  } = usePersonalInfoForm();
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const handleAvatarPress = async () => {
    const result = await uploadAvatar();
    if (result.cancelled) {
      return;
    }
    if (result.error) {
      showToast({
        title: 'Photo upload failed',
        message: result.error,
        variant: 'error',
      });
      return;
    }
    showToast({
      title: 'Photo updated',
      message: 'Your profile picture has been updated.',
      variant: 'success',
    });
  };

  const handleSave = async () => {
    const saveError = await saveChanges();
    if (!saveError) {
      showToast({
        title: 'Profile updated',
        message: 'Your personal information has been saved.',
        variant: 'success',
      });
      navigation.goBack();
      return;
    }
    showToast({
      title: 'Unable to save',
      message: saveError,
      variant: 'error',
    });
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              disabled={isUploadingAvatar}
              onPress={() => {
                void handleAvatarPress();
              }}
              style={styles.avatarPressable}
            >
              <Image
                source={
                  form.avatarUri ? { uri: form.avatarUri } : images.profile
                }
                style={styles.avatar}
                resizeMode="cover"
                accessibilityLabel="Profile photo"
              />
              {isUploadingAvatar ? (
                <View style={styles.avatarOverlay}>
                  <ActivityIndicator color={colors.textOnPrimary} />
                </View>
              ) : (
                <View style={styles.avatarEditBadge}>
                  <AppIcon
                    name="pencil"
                    color={colors.textOnPrimary}
                    size={16}
                  />
                </View>
              )}
            </Pressable>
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
              onChangeText={value =>
                updateField('dateOfBirth', formatDateOfBirthInput(value))
              }
              keyboardType="number-pad"
              maxLength={10}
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
  },
  avatarPressable: {
    position: 'relative',
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: radius.round,
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: colors.surfaceMuted,
  },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.round,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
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
