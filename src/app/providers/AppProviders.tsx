import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthSessionProvider } from '@/features/auth/context/AuthSessionContext';
import { RealtimeProvider } from './RealtimeProvider';
import { CartProvider } from '@/features/cart/context/CartContext';
import { DeliveryAddressProvider } from '@/features/addresses/context/DeliveryAddressContext';
import { SavedAddressesProvider } from '@/features/addresses/context/SavedAddressesContext';
import { ServiceUnavailableScreen } from '@/components/feedback/ServiceUnavailableScreen';
import { FeedbackHost } from '@/components/feedback/FeedbackHost';
import { useServiceAvailability } from './ServiceAvailabilityProvider';
import { BootstrapGate } from './BootstrapGate';
import { NetworkStatusProvider } from './NetworkStatusProvider';
import { ServiceAvailabilityProvider } from './ServiceAvailabilityProvider';
import { AppQueryProvider } from './AppQueryProvider';
import { RootNavigator } from '../navigation/RootNavigator';

function AppShell({ children }: { children?: React.ReactNode }) {
  const { isUnavailable } = useServiceAvailability();

  return (
    <View style={styles.shell}>
      <NavigationContainer>
        {children ?? <RootNavigator />}
      </NavigationContainer>
      {isUnavailable ? <ServiceUnavailableScreen /> : null}
      <FeedbackHost />
    </View>
  );
}

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <AppQueryProvider>
      <NetworkStatusProvider>
        <ServiceAvailabilityProvider>
          <AuthSessionProvider>
            <RealtimeProvider>
              <DeliveryAddressProvider>
                <SavedAddressesProvider>
                  <CartProvider>
                    <BootstrapGate>
                      <AppShell>{children}</AppShell>
                    </BootstrapGate>
                  </CartProvider>
                </SavedAddressesProvider>
              </DeliveryAddressProvider>
            </RealtimeProvider>
          </AuthSessionProvider>
        </ServiceAvailabilityProvider>
      </NetworkStatusProvider>
    </AppQueryProvider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
});
