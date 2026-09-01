import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from '../navigation/RootNavigator';

export function AppProviders({ children }: { children?: React.ReactNode }) {
  return (
    <NavigationContainer>{children ?? <RootNavigator />}</NavigationContainer>
  );
}
