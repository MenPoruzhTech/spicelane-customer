import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthSessionProvider } from '@/features/auth/context/AuthSessionContext';
import { CartProvider } from '@/features/cart/context/CartContext';
import { DeliveryAddressProvider } from '@/features/addresses/context/DeliveryAddressContext';
import { SavedAddressesProvider } from '@/features/addresses/context/SavedAddressesContext';
import { OfflineBanner } from '@/components/feedback/OfflineBanner';
import { BootstrapGate } from './BootstrapGate';
import { NetworkStatusProvider } from './NetworkStatusProvider';
import { RootNavigator } from '../navigation/RootNavigator';

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <NetworkStatusProvider>
      <AuthSessionProvider>
        <DeliveryAddressProvider>
          <SavedAddressesProvider>
            <CartProvider>
              <BootstrapGate>
                <NavigationContainer>
                  <OfflineBanner />
                  {children ?? <RootNavigator />}
                </NavigationContainer>
              </BootstrapGate>
            </CartProvider>
          </SavedAddressesProvider>
        </DeliveryAddressProvider>
      </AuthSessionProvider>
    </NetworkStatusProvider>
  );
}
