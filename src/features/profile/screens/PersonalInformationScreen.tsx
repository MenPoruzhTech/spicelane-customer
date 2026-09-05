import React from 'react';
import {
  Image,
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
import { images } from '@/assets';
import { ProfileFormField } from '../components/ProfileFormField';
import { usePersonalInfoForm } from '../hooks/useProfile';
import type { AppStackParamList } from '@/types';
import { colors, radius, shadows, spacing } from '@/design-system';

export function PersonalInformationScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { form, isSaving, isValid, updateField, saveChanges } =
    usePersonalInfoForm();

  const handleSave = () => {
    const ok = saveChanges();
    if (ok) {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Personal Information"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.body}>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Image
                source={form.avatarSource ?? images.onboardingHero2}
                style={styles.avatar}
                resizeMode="cover"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change photo"
                style={styles.editBadge}
              >
                <AppIcon name="pencil" color={colors.textOnPrimary} size={14} />
              </Pressable>
            </View>
            <AppText variant="bodySmall" color={colors.textTertiary}>
              Tap to change photo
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
            />
            <ProfileFormField
              label="Place"
              icon="pin"
              value={form.place}
              onChangeText={value => updateField('place', value)}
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
              onChangeText={value => updateField('phoneNumber', value)}
            />
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, spacing.md) },
          ]}
        >
          <AppButton
            title="Save Changes"
            fullWidth
            loading={isSaving}
            disabled={!isValid}
            onPress={handleSave}
          />
        </View>
      </View>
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
  body: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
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
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
