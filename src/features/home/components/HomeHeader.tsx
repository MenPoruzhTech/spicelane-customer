import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LocationSelector } from './LocationSelector';
import type { DeliveryLocation } from '../types/home';

interface HomeHeaderProps {
  location: DeliveryLocation;
  onLocationPress?: () => void;
}

export function HomeHeader({ location, onLocationPress }: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <LocationSelector location={location} onPress={onLocationPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
