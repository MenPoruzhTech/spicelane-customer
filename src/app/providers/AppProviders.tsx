import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthSessionProvider } from '@/features/auth/context/AuthSessionContext';
import { CartProvider } from '@/features/cart/context/CartContext';
import { RootNavigator } from '../navigation/RootNavigator';

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <AuthSessionProvider>
      <CartProvider>
        <NavigationContainer>{children ?? <RootNavigator />}</NavigationContainer>
      </CartProvider>
    </AuthSessionProvider>
  );
}
