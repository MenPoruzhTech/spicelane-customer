import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabsScreen } from './MainTabsScreen';
import {
  MainTabsNavigationProvider,
} from './MainTabsNavigationContext';
import type { MainTabName } from './MainTabBar';
import { SearchResultsScreen } from '@/features/search/screens/SearchResultsScreen';
import { FoodDetailModal } from '@/features/menu/screens/FoodDetailModal';
import { OrderConfirmationScreen } from '@/features/order/screens/OrderConfirmationScreen';
import { PersonalInformationScreen } from '@/features/profile/screens/PersonalInformationScreen';
import { HelpSupportScreen } from '@/features/profile/screens/HelpSupportScreen';
import type { AppStackParamList } from '@/types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  const [activeTab, setActiveTab] = useState<MainTabName>('Home');

  return (
    <MainTabsNavigationProvider activeTab={activeTab} setActiveTab={setActiveTab}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs">
          {() => (
            <MainTabsScreen activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
        </Stack.Screen>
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
        <Stack.Screen
          name="PersonalInformation"
          component={PersonalInformationScreen}
        />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
      </Stack.Navigator>
    </MainTabsNavigationProvider>
  );
}
