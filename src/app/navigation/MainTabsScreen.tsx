import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MainTabBar } from './MainTabBar';
import { useMainTabsNavigation } from './MainTabsNavigationContext';
import { useLazyMountedTabs } from './useLazyMountedTabs';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { useCart } from '@/features/cart/context/CartContext';
import { OrdersScreen } from '@/features/orders/screens/OrdersScreen';
import { CartScreen } from '@/features/cart/screens/CartScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { colors } from '@/design-system';

export function MainTabsScreen() {
  const { activeTab, setActiveTab } = useMainTabsNavigation();
  const mountedTabs = useLazyMountedTabs(activeTab);
  const { summary } = useCart();
  const cartItemCount = summary.itemCount;

  return (
    <View style={styles.screen}>
      {mountedTabs.has('Home') ? (
        <View
          style={[styles.page, activeTab !== 'Home' && styles.hidden]}
          pointerEvents={activeTab === 'Home' ? 'auto' : 'none'}
          collapsable={false}
        >
          <HomeScreen />
        </View>
      ) : null}
      {mountedTabs.has('Orders') ? (
        <View
          style={[styles.page, activeTab !== 'Orders' && styles.hidden]}
          pointerEvents={activeTab === 'Orders' ? 'auto' : 'none'}
          collapsable={false}
        >
          <OrdersScreen />
        </View>
      ) : null}
      {mountedTabs.has('Cart') ? (
        <View
          style={[styles.page, activeTab !== 'Cart' && styles.hidden]}
          pointerEvents={activeTab === 'Cart' ? 'auto' : 'none'}
          collapsable={false}
        >
          <CartScreen />
        </View>
      ) : null}
      {mountedTabs.has('Profile') ? (
        <View
          style={[styles.page, activeTab !== 'Profile' && styles.hidden]}
          pointerEvents={activeTab === 'Profile' ? 'auto' : 'none'}
          collapsable={false}
        >
          <ProfileScreen />
        </View>
      ) : null}
      <MainTabBar
        activeTab={activeTab}
        cartItemCount={cartItemCount}
        onChange={setActiveTab}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  page: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
});
