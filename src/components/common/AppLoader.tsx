import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewProps } from 'react-native';
import { colors } from '@/design-system';

interface AppLoaderProps extends ViewProps {
  size?: 'small' | 'large';
  color?: string;
}

export function AppLoader({
  size = 'large',
  color = colors.primary,
  style,
  ...props
}: AppLoaderProps) {
  return (
    <View style={[styles.container, style]} {...props}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});
