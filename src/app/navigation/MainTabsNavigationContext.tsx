import React, { createContext, useContext, useMemo, useState } from 'react';
import type { MainTabName } from './MainTabBar';

interface MainTabsNavigationContextValue {
  activeTab: MainTabName;
  setActiveTab: (tab: MainTabName) => void;
  trackedOrderId: string | null;
  openCart: () => void;
  openOrders: (orderId?: string) => void;
}

const MainTabsNavigationContext =
  createContext<MainTabsNavigationContextValue | null>(null);

export function MainTabsNavigationProvider({
  activeTab,
  setActiveTab,
  children,
}: {
  activeTab: MainTabName;
  setActiveTab: (tab: MainTabName) => void;
  children: React.ReactNode;
}) {
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);

  const value = useMemo(
    () => ({
      activeTab,
      setActiveTab,
      trackedOrderId,
      openCart: () => setActiveTab('Cart'),
      openOrders: (orderId?: string) => {
        if (orderId) {
          setTrackedOrderId(orderId);
        }
        setActiveTab('Orders');
      },
    }),
    [activeTab, setActiveTab, trackedOrderId],
  );

  return (
    <MainTabsNavigationContext.Provider value={value}>
      {children}
    </MainTabsNavigationContext.Provider>
  );
}

export function useMainTabsNavigation() {
  const context = useContext(MainTabsNavigationContext);

  if (!context) {
    throw new Error(
      'useMainTabsNavigation must be used within MainTabsNavigationProvider',
    );
  }

  return context;
}
