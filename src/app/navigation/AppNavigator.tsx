import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabsScreen } from './MainTabsScreen';
import { MainTabsNavigationProvider } from './MainTabsNavigationContext';
import { useAndroidAppBackHandler } from './useAndroidAppBackHandler';
import { SearchResultsScreen } from '@/features/search/screens/SearchResultsScreen';
import { FoodDetailModal } from '@/features/menu/screens/FoodDetailModal';
import { OrderConfirmationScreen } from '@/features/order/screens/OrderConfirmationScreen';
import { OrderTrackingScreen } from '@/features/orders/screens/OrderTrackingScreen';
import { RateOrderScreen } from '@/features/orders/screens/RateOrderScreen';
import { PersonalInformationScreen } from '@/features/profile/screens/PersonalInformationScreen';
import { HelpSupportScreen } from '@/features/profile/screens/HelpSupportScreen';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { NotificationsScreen } from '@/features/notifications/screens/NotificationsScreen';
import { OffersScreen } from '@/features/offers/screens/OffersScreen';
import { SavedAddressesScreen } from '@/features/addresses/screens/SavedAddressesScreen';
import { AddAddressScreen } from '@/features/addresses/screens/AddAddressScreen';
import { EditAddressScreen } from '@/features/addresses/screens/EditAddressScreen';
import type { AppStackParamList } from '@/types';

const Stack = createNativeStackNavigator<AppStackParamList>();

function AppStack() {
  useAndroidAppBackHandler();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        freezeOnBlur: true,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabsScreen} />
      <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
      <Stack.Screen
        name="FoodDetail"
        component={FoodDetailModal}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="OrderConfirmation"
        component={OrderConfirmationScreen}
      />
      <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
      <Stack.Screen name="RateOrder" component={RateOrderScreen} />
      <Stack.Screen
        name="PersonalInformation"
        component={PersonalInformationScreen}
      />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
      <Stack.Screen name="Favourites" component={FavouritesScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Offers" component={OffersScreen} />
      <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
      <Stack.Screen name="AddAddress" component={AddAddressScreen} />
      <Stack.Screen name="EditAddress" component={EditAddressScreen} />
    </Stack.Navigator>
  );
}

export function AppNavigator() {
  return (
    <MainTabsNavigationProvider>
      <AppStack />
    </MainTabsNavigationProvider>
  );
}
