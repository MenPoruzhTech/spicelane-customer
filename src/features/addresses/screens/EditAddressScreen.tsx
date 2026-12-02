import React, { useMemo, useState } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Crosshair } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppButton } from '@/components/common/AppButton';
import { AppInput } from '@/components/common/AppInput';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import { resolveAddressCoordinates } from '../services/resolveAddressCoordinates';
import type { AddressLabel } from '../types/address';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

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
  const [coords, setCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(() => {
    if (
      existing &&
      typeof existing.latitude === 'number' &&
      typeof existing.longitude === 'number' &&
      Number.isFinite(existing.latitude) &&
      Number.isFinite(existing.longitude)
    ) {
      return { latitude: existing.latitude, longitude: existing.longitude };
    }
    return null;
  });
  const [pinUpdated, setPinUpdated] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);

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

  const handleUpdateMapPin = async () => {
    if (detecting) {
      return;
    }
    setDetecting(true);
    setError('');
    const result = await captureCurrentLocationAddress({
      requestPermission: true,
    });
    setDetecting(false);

    if (!result.success) {
      showToast({
        title: 'Current location',
        message: result.error.message,
        variant: 'error',
      });
      return;
    }

    setCoords({
      latitude: result.data.latitude,
      longitude: result.data.longitude,
    });
    setPinUpdated(true);
  };

  const handleSave = async () => {
    if (!addressLine1.trim()) {
      setError('Enter address line 1');
      return;
    }
    if (!city.trim() || !state.trim() || !postalCode.trim()) {
      setError('City, state and postal code are required');
      return;
    }

    const latitude = coords?.latitude;
    const longitude = coords?.longitude;

    setSaving(true);
    setError('');

    const fields = {
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
    };

    // Keep stored / refreshed GPS pin; otherwise forward-geocode typed fields.
    const resolved = await resolveAddressCoordinates({
      fields,
      latitude,
      longitude,
    });
    if (!resolved.success) {
      setSaving(false);
      setError(resolved.error.message);
      return;
    }

    const saved = await editAddress(existing.id, {
      label,
      ...fields,
      latitude: resolved.data.latitude,
      longitude: resolved.data.longitude,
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
          <Pressable
            accessibilityRole="button"
            disabled={detecting}
            onPress={() => {
              void handleUpdateMapPin();
            }}
            style={[styles.currentLocation, detecting && styles.buttonDisabled]}
          >
            <Crosshair color={colors.primary} size={18} strokeWidth={2.5} />
            <AppText variant="labelLarge" color={colors.primary}>
              {detecting
                ? 'Detecting location…'
                : 'Update map pin to current location'}
            </AppText>
          </Pressable>
          <AppText variant="caption" color={colors.textTertiary}>
            {pinUpdated
              ? 'Map pin updated to your current location.'
              : coords
                ? 'Text edits keep the existing map pin. Tap above only to move the pin.'
                : 'No map pin yet. We will pin from the address text on save, or tap above to use GPS.'}
          </AppText>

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
  currentLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
