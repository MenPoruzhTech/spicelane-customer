import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SavedAddressCard } from '../components/SavedAddressCard';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import type { AppStackParamList } from '@/types';
import { colors, radius, shadows, spacing } from '@/design-system';

export function SavedAddressesScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    addresses,
    removeAddress,
    useCurrentLocation,
    addNewAddress,
    editAddress,
  } = useSavedAddresses();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Saved Addresses"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {addresses.length === 0 ? (
        <EmptyState
          title="No saved addresses"
          description="Add a delivery address to get started."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {addresses.map(address => (
            <SavedAddressCard
              key={address.id}
              address={address}
              onEdit={() => editAddress(address)}
              onDelete={() => removeAddress(address.id)}
            />
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={addNewAddress}
            style={styles.addButton}
          >
            <AppText variant="headingSmall" color={colors.primary}>
              +
            </AppText>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              Add New Address
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={useCurrentLocation}
            style={[styles.locationButton, shadows.small]}
          >
            <AppIcon name="crosshair" color={colors.primary} size={18} />
            <AppText variant="labelLarge" color={colors.primary}>
              Use Current Location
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
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    backgroundColor: colors.surface,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
});
