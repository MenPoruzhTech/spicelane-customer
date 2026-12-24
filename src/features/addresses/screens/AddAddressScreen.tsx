import React, { useState } from 'react';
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
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import { useDeliveryAddressSelection } from '../context/DeliveryAddressContext';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import { resolveAddressCoordinates } from '../services/resolveAddressCoordinates';
import type { AddressLabel } from '../types/address';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

type Props = NativeStackScreenProps<AppStackParamList, 'AddAddress'>;

const LABELS: AddressLabel[] = ['Home', 'Work', 'Other'];

export function AddAddressScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { saveAddress } = useSavedAddresses();
  const { setSelectedAddressId } = useDeliveryAddressSelection();
  const [label, setLabel] = useState<AddressLabel>('Home');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [coords, setCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const handleUseCurrentLocation = async () => {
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

    const data = result.data;
    setAddressLine1(data.addressLine1);
    setAddressLine2(data.addressLine2 ?? '');
    setCity(data.city);
    setState(data.state);
    setPostalCode(data.postalCode);
    setCoords({ latitude: data.latitude, longitude: data.longitude });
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

    setSaving(true);
    setError('');

    const fields = {
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
    };

    // GPS pin if user tapped "Use current location"; else forward-geocode typed text.
    const resolved = await resolveAddressCoordinates({
      fields,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    });
    if (!resolved.success) {
      setSaving(false);
      setError(resolved.error.message);
      return;
    }

    const saved = await saveAddress({
      label,
      ...fields,
      latitude: resolved.data.latitude,
      longitude: resolved.data.longitude,
      isDefault: true,
    });
    setSaving(false);

    if (saved) {
      setSelectedAddressId(saved.id);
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
            title="Add Address"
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
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            disabled={detecting}
            onPress={() => {
              void handleUseCurrentLocation();
            }}
            style={[styles.currentLocation, detecting && styles.buttonDisabled]}
          >
            <Crosshair color={colors.primary} size={18} strokeWidth={2.5} />
            <AppText variant="labelLarge" color={colors.primary}>
              {detecting ? 'Detecting location…' : 'Use current location'}
            </AppText>
          </Pressable>
          <AppText variant="caption" color={colors.textTertiary}>
            {coords
              ? 'Map pin set from your current location. Delivery tracking uses this pin.'
              : 'Optional: stand at the delivery spot and tap above. Otherwise we pin from the address you type.'}
          </AppText>

          <AppText variant="labelMedium" color={colors.textSecondary}>
            Label
          </AppText>
          <View style={styles.labels}>
            {LABELS.map(option => (
              <AppButton
                key={option}
                title={option}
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
            title="Save address"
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
