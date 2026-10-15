import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/services/query';
import type { MainTabName } from './MainTabBar';

interface MainTabsNavigationContextValue {
  activeTab: MainTabName;
  setActiveTab: (tab: MainTabName) => void;
  openCart: () => void;
  openOrders: () => void;
  /** Bumps when mutations need tab data revalidated (orders/cart/profile). */
  revalidateEpoch: number;
  requestTabRevalidate: () => void;
}

const MainTabsNavigationContext =
  createContext<MainTabsNavigationContextValue | null>(null);

export function MainTabsNavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<MainTabName>('Home');
  const [revalidateEpoch, setRevalidateEpoch] = useState(0);

  const requestTabRevalidate = useCallback(() => {
    setRevalidateEpoch(value => value + 1);
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.home.feed });
  }, [queryClient]);

  const value = useMemo(
    () => ({
      activeTab,
      setActiveTab,
      openCart: () => setActiveTab('Cart'),
      openOrders: () => setActiveTab('Orders'),
      revalidateEpoch,
      requestTabRevalidate,
    }),
    [activeTab, revalidateEpoch, requestTabRevalidate],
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
