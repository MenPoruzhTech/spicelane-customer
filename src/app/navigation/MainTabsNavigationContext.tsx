import React, {
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { MainTabName } from './MainTabBar';

interface MainTabsNavigationContextValue {
  activeTab: MainTabName;
  setActiveTab: (tab: MainTabName) => void;
  openCart: () => void;
  openOrders: () => void;
}

const MainTabsNavigationContext =
  createContext<MainTabsNavigationContextValue | null>(null);

export function MainTabsNavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<MainTabName>('Home');

  const value = useMemo(
    () => ({
      activeTab,
      setActiveTab,
      openCart: () => setActiveTab('Cart'),
      openOrders: () => setActiveTab('Orders'),
    }),
    [activeTab],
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
