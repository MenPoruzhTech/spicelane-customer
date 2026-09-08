import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppButton } from '@/components/common/AppButton';
import { AppInput } from '@/components/common/AppInput';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { getCurrentCoordinates } from '@/services/location/locationService';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import type { AddressLabel } from '../types/address';
import type { AppStackParamList } from '@/types';
import { colors, spacing } from '@/design-system';

type Props = NativeStackScreenProps<AppStackParamList, 'EditAddress'>;

const LABELS: AddressLabel[] = ['Home', 'Work', 'Other', 'Current'];

export function EditAddressScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { addresses, editAddress } = useSavedAddresses();
  const existing = useMemo(
    () => addresses.find(item => item.id === route.params.addressId),
    [addresses, route.params.addressId],
  );

  const [label, setLabel] = useState<AddressLabel>(existing?.label ?? 'Home');
  const [addressLine1, setAddressLine1] = useState(
    existing?.addressLine1 ?? '',
  );
  const [addressLine2, setAddressLine2] = useState(
    existing?.addressLine2 ?? '',
  );
  const [city, setCity] = useState(existing?.city ?? '');
  const [state, setState] = useState(existing?.state ?? '');
  const [postalCode, setPostalCode] = useState(existing?.postalCode ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!existing) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.header}>
          <ScreenTitleHeader
            title="Edit Address"
            onBackPress={() => navigation.goBack()}
          />
        </View>
        <EmptyState
          title="Address not found"
          description="This address may have been removed."
        />
      </View>
    );
  }

  const handleSave = async () => {
    if (!addressLine1.trim()) {
      setError('Enter address line 1');
      return;
    }
    if (!city.trim() || !state.trim() || !postalCode.trim()) {
      setError('City, state and postal code are required');
      return;
    }

    setSaving(true);
    setError('');

    let latitude = existing.latitude;
    let longitude = existing.longitude;
    const location = await getCurrentCoordinates();
    if (location.success) {
      latitude = location.coords.latitude;
      longitude = location.coords.longitude;
    }

    if (
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      setSaving(false);
      setError('Location coordinates are required to update this address.');
      return;
    }

    const saved = await editAddress(existing.id, {
      label,
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      latitude,
      longitude,
      isDefault: existing.isDefault,
    });
    setSaving(false);

    if (saved) {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.header}>
          <ScreenTitleHeader
            title="Edit Address"
            onBackPress={() => navigation.goBack()}
          />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.xxxl },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <AppText variant="labelMedium" color={colors.textSecondary}>
            Label
          </AppText>
          <View style={styles.labels}>
            {LABELS.map(option => (
              <AppButton
                key={option}
                title={option === 'Current' ? 'Current' : option}
                variant={label === option ? 'primary' : 'outline'}
                size="sm"
                onPress={() => setLabel(option)}
              />
            ))}
          </View>

          <AppInput
            label="Address line 1"
            value={addressLine1}
            onChangeText={setAddressLine1}
            placeholder="House / street"
          />
          <AppInput
            label="Address line 2"
            value={addressLine2}
            onChangeText={setAddressLine2}
            placeholder="Landmark (optional)"
          />
          <AppInput
            label="City"
            value={city}
            onChangeText={setCity}
            placeholder="City"
          />
          <AppInput
            label="State"
            value={state}
            onChangeText={setState}
            placeholder="State"
          />
          <AppInput
            label="Postal code"
            value={postalCode}
            onChangeText={setPostalCode}
            placeholder="Postal code"
            keyboardType="number-pad"
          />

          {!!error && (
            <AppText variant="bodySmall" color={colors.error}>
              {error}
            </AppText>
          )}

          <AppButton
            title="Update address"
            fullWidth
            loading={saving}
            disabled={saving}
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
  flex: { flex: 1 },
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
  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
