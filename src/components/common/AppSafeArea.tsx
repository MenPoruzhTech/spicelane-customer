import React from 'react';
import { StyleSheet } from 'react-native';
import {
  SafeAreaView,
  SafeAreaViewProps,
} from 'react-native-safe-area-context';
import { colors } from '@/design-system';

interface AppSafeAreaProps extends SafeAreaViewProps {
  children: React.ReactNode;
}

export function AppSafeArea({ children, style, ...props }: AppSafeAreaProps) {
  return (
    <SafeAreaView style={[styles.container, style]} {...props}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
