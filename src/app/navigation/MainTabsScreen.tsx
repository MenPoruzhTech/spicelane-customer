import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MainTabBar, type MainTabName } from './MainTabBar';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { useCart } from '@/features/cart/context/CartContext';
import { OrdersScreen } from '@/features/orders/screens/OrdersScreen';
import { CartScreen } from '@/features/cart/screens/CartScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { colors } from '@/design-system';

interface MainTabsScreenProps {
  activeTab: MainTabName;
  setActiveTab: (tab: MainTabName) => void;
}

export function MainTabsScreen({
  activeTab,
  setActiveTab,
}: MainTabsScreenProps) {
  const { summary } = useCart();
  const cartItemCount = summary.itemCount;

  return (
    <View style={styles.screen}>
      <View style={[styles.page, activeTab !== 'Home' && styles.hidden]}>
        <HomeScreen />
      </View>
      <View style={[styles.page, activeTab !== 'Orders' && styles.hidden]}>
        <OrdersScreen />
      </View>
      <View style={[styles.page, activeTab !== 'Cart' && styles.hidden]}>
        <CartScreen />
      </View>
      <View style={[styles.page, activeTab !== 'Profile' && styles.hidden]}>
        <ProfileScreen />
      </View>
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
