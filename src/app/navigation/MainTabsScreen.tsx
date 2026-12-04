import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { MainTabBar, type MainTabName } from './MainTabBar';
import {
  useActiveTab,
  useMainTabsActions,
} from './MainTabsNavigationContext';
import { useLazyMountedTabs } from './useLazyMountedTabs';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { useCart } from '@/features/cart/context/CartContext';
import { OrdersScreen } from '@/features/orders/screens/OrdersScreen';
import { CartScreen } from '@/features/cart/screens/CartScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { colors } from '@/design-system';

const MemoHome = memo(HomeScreen);
const MemoOrders = memo(OrdersScreen);
const MemoCart = memo(CartScreen);
const MemoProfile = memo(ProfileScreen);

const ConnectedMainTabBar = memo(function ConnectedMainTabBar({
  activeTab,
  onChange,
}: {
  activeTab: MainTabName;
  onChange: (tab: MainTabName) => void;
}) {
  const { summary } = useCart();
  return (
    <MainTabBar
      activeTab={activeTab}
      cartItemCount={summary.itemCount}
      onChange={onChange}
    />
  );
});

export function MainTabsScreen() {
  const activeTab = useActiveTab();
  const { setActiveTab } = useMainTabsActions();
  const mountedTabs = useLazyMountedTabs(activeTab);

  return (
    <View style={styles.screen}>
      <View style={styles.pagesContainer}>
        {mountedTabs.has('Home') ? (
          <View
            style={[
              styles.page,
              activeTab === 'Home' ? styles.activePage : styles.inactivePage,
            ]}
            pointerEvents={activeTab === 'Home' ? 'auto' : 'none'}
            collapsable={false}
          >
            <MemoHome />
          </View>
        ) : null}
        {mountedTabs.has('Orders') ? (
          <View
            style={[
              styles.page,
              activeTab === 'Orders' ? styles.activePage : styles.inactivePage,
            ]}
            pointerEvents={activeTab === 'Orders' ? 'auto' : 'none'}
            collapsable={false}
          >
            <MemoOrders />
          </View>
        ) : null}
        {mountedTabs.has('Cart') ? (
          <View
            style={[
              styles.page,
              activeTab === 'Cart' ? styles.activePage : styles.inactivePage,
            ]}
            pointerEvents={activeTab === 'Cart' ? 'auto' : 'none'}
            collapsable={false}
          >
            <MemoCart />
          </View>
        ) : null}
        {mountedTabs.has('Profile') ? (
          <View
            style={[
              styles.page,
              activeTab === 'Profile' ? styles.activePage : styles.inactivePage,
            ]}
            pointerEvents={activeTab === 'Profile' ? 'auto' : 'none'}
            collapsable={false}
          >
            <MemoProfile />
          </View>
        ) : null}
      </View>
      <ConnectedMainTabBar activeTab={activeTab} onChange={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pagesContainer: {
    flex: 1,
  },
  page: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  activePage: {
    opacity: 1,
    zIndex: 1,
  },
  inactivePage: {
    opacity: 0,
    zIndex: 0,
  },
});
