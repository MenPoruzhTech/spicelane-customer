import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Plus, MapPinned, Crosshair } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppText } from '@/components/common/AppText';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { SavedAddressCard } from '../components/SavedAddressCard';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import { useDeliveryAddressSelection } from '../context/DeliveryAddressContext';
import { captureCurrentLocationAddress } from '../services/currentLocationAddressService';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

export function SavedAddressesScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute<RouteProp<AppStackParamList, 'SavedAddresses'>>();
  const selectMode = route.params?.selectMode === true;
  const { selectedAddressId, setSelectedAddressId } =
    useDeliveryAddressSelection();
  const {
    addresses,
    status,
    error,
    retry,
    refresh,
    removeAddress,
    makeDefault,
  } = useSavedAddresses();
  const [detecting, setDetecting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refresh({ silent: true });
    }, [refresh]),
  );

  const handleSelect = (id: string) => {
    setSelectedAddressId(id);
    if (selectMode) {
      navigation.goBack();
    }
  };

  const openAddAddress = () => navigation.navigate('AddAddress');

  const handleUseCurrentLocation = async () => {
    if (detecting) {
      return;
    }
    setDetecting(true);
    const result = await captureCurrentLocationAddress({
      requestPermission: true,
      persist: true,
      isDefault: addresses.length === 0,
    });
    setDetecting(false);

    if (!result.success) {
      Alert.alert('Current location', result.error.message);
      return;
    }

    if (result.data.savedAddress) {
      setSelectedAddressId(result.data.savedAddress.id);
      await refresh({ silent: true });
      if (selectMode) {
        navigation.goBack();
      }
      return;
    }

    Alert.alert(
      'Current location',
      'Location captured but could not be saved.',
    );
  };

  const currentLocationButton = (
    <Pressable
      accessibilityRole="button"
      disabled={detecting}
      onPress={() => {
        void handleUseCurrentLocation();
      }}
      style={[styles.secondaryAdd, detecting && styles.buttonDisabled]}
    >
      <Crosshair color={colors.primary} size={18} strokeWidth={2.5} />
      <AppText variant="labelLarge" color={colors.primary}>
        {detecting ? 'Detecting location…' : 'Use current location'}
      </AppText>
    </Pressable>
  );

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.sm,
          paddingBottom: Math.max(insets.bottom, spacing.lg),
        },
      ]}
    >
      <View style={styles.header}>
        <ScreenTitleHeader
          title={selectMode ? 'Choose delivery address' : 'Saved Addresses'}
          onBackPress={() => navigation.goBack()}
        />
        {selectMode ? (
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Tap an address to use it for this order.
          </AppText>
        ) : null}
      </View>

      {status === 'loading' && addresses.length === 0 ? (
        <LoadingState message="Loading addresses..." />
      ) : status === 'error' && addresses.length === 0 ? (
        <ErrorState
          message={error?.message ?? 'Unable to load addresses.'}
          onRetry={retry}
        />
      ) : addresses.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyContent}>
            <View style={styles.emptyIcon}>
              <MapPinned color={colors.primary} size={36} strokeWidth={2} />
            </View>
            <AppText
              variant="headingMedium"
              color={colors.textPrimary}
              style={styles.emptyTitle}
            >
              No saved addresses
            </AppText>
            <AppText
              variant="bodyMedium"
              color={colors.textSecondary}
              style={styles.emptyDescription}
            >
              Detect your location or add a delivery address to get started.
            </AppText>
          </View>

          <View style={styles.emptyActions}>
            {currentLocationButton}
            <Pressable
              accessibilityRole="button"
              onPress={openAddAddress}
              style={styles.primaryAdd}
            >
              <Plus color={colors.textOnPrimary} size={20} strokeWidth={2.5} />
              <AppText variant="labelLarge" color={colors.textOnPrimary}>
                Add New Address
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {addresses.map(address => (
            <SavedAddressCard
              key={address.id}
              address={address}
              selectMode={selectMode}
              selected={selectedAddressId === address.id}
              onPress={() => handleSelect(address.id)}
              onSetDefault={() => {
                if (!address.isDefault) {
                  void makeDefault(address.id);
                }
              }}
              onDelete={() => removeAddress(address.id)}
            />
          ))}

          {currentLocationButton}

          <Pressable
            accessibilityRole="button"
            onPress={openAddAddress}
            style={styles.secondaryAdd}
          >
            <Plus color={colors.primary} size={18} strokeWidth={2.5} />
            <AppText variant="labelLarge" color={colors.primary}>
              Add New Address
            </AppText>
          </Pressable>
        </ScrollView>
      )}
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
    gap: spacing.sm,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  emptyWrap: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  emptyContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    textAlign: 'center',
    includeFontPadding: false,
  },
  emptyDescription: {
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 22,
  },
  emptyActions: {
    gap: spacing.md,
    alignSelf: 'stretch',
  },
  primaryAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    alignSelf: 'stretch',
  },
  secondaryAdd: {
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
    marginTop: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
