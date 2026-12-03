import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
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

  const isFirstRender = useRef(true);
  const transitionOpacity = useRef(new Animated.Value(1)).current;
  const transitionTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    transitionOpacity.setValue(0.86);
    transitionTranslateY.setValue(6);

    Animated.parallel([
      Animated.timing(transitionOpacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(transitionTranslateY, {
        toValue: 0,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeTab, transitionOpacity, transitionTranslateY]);

  return (
    <View style={styles.screen}>
      <Animated.View
        style={[
          styles.pagesContainer,
          {
            opacity: transitionOpacity,
            transform: [{ translateY: transitionTranslateY }],
          },
        ]}
      >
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
      </Animated.View>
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
  pagesContainer: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
});
