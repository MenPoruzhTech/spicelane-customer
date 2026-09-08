import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthSessionProvider } from '@/features/auth/context/AuthSessionContext';
import { CartProvider } from '@/features/cart/context/CartContext';
import { DeliveryAddressProvider } from '@/features/addresses/context/DeliveryAddressContext';
import { SavedAddressesProvider } from '@/features/addresses/context/SavedAddressesContext';
import { ServiceUnavailableScreen } from '@/components/feedback/ServiceUnavailableScreen';
import { useServiceAvailability } from './ServiceAvailabilityProvider';
import { BootstrapGate } from './BootstrapGate';
import { NetworkStatusProvider } from './NetworkStatusProvider';
import { ServiceAvailabilityProvider } from './ServiceAvailabilityProvider';
import { RootNavigator } from '../navigation/RootNavigator';

function AppShell({ children }: { children?: React.ReactNode }) {
  const { isUnavailable } = useServiceAvailability();

  return (
    <View style={styles.shell}>
      <NavigationContainer>
        {children ?? <RootNavigator />}
      </NavigationContainer>
      {isUnavailable ? <ServiceUnavailableScreen /> : null}
    </View>
  );
}

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <NetworkStatusProvider>
      <ServiceAvailabilityProvider>
        <AuthSessionProvider>
          <DeliveryAddressProvider>
            <SavedAddressesProvider>
              <CartProvider>
                <BootstrapGate>
                  <AppShell>{children}</AppShell>
                </BootstrapGate>
              </CartProvider>
            </SavedAddressesProvider>
          </DeliveryAddressProvider>
        </AuthSessionProvider>
      </ServiceAvailabilityProvider>
    </NetworkStatusProvider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
});
