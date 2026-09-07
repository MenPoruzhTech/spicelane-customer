import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthSessionProvider } from '@/features/auth/context/AuthSessionContext';
import { CartProvider } from '@/features/cart/context/CartContext';
import { OfflineBanner } from '@/components/feedback/OfflineBanner';
import { BootstrapGate } from './BootstrapGate';
import { NetworkStatusProvider } from './NetworkStatusProvider';
import { RootNavigator } from '../navigation/RootNavigator';

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <NetworkStatusProvider>
      <AuthSessionProvider>
        <CartProvider>
          <BootstrapGate>
            <NavigationContainer>
              <OfflineBanner />
              {children ?? <RootNavigator />}
            </NavigationContainer>
          </BootstrapGate>
        </CartProvider>
      </AuthSessionProvider>
    </NetworkStatusProvider>
  );
}
