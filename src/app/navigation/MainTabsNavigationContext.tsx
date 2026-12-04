import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/services/query';
import type { MainTabName } from './MainTabBar';

type TabListener = (tab: MainTabName) => void;

export interface MainTabsActionsValue {
  setActiveTab: (tab: MainTabName) => void;
  openCart: () => void;
  openOrders: () => void;
  requestTabRevalidate: () => void;
  getActiveTab: () => MainTabName;
  subscribeActiveTab: (listener: TabListener) => () => void;
}

interface MainTabsNavigationContextValue extends MainTabsActionsValue {
  activeTab: MainTabName;
  revalidateEpoch: number;
}

const MainTabsActionsContext = createContext<MainTabsActionsValue | null>(null);
const ActiveTabContext = createContext<MainTabName>('Home');
const RevalidateEpochContext = createContext<number>(0);

export function MainTabsNavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTabState] = useState<MainTabName>('Home');
  const [revalidateEpoch, setRevalidateEpoch] = useState(0);
  const activeTabRef = useRef<MainTabName>('Home');
  const listenersRef = useRef<Set<TabListener>>(new Set());

  const setActiveTab = useCallback((tab: MainTabName) => {
    if (activeTabRef.current === tab) {
      return;
    }
    activeTabRef.current = tab;
    setActiveTabState(tab);
    listenersRef.current.forEach(listener => {
      listener(tab);
    });
  }, []);

  const openCart = useCallback(() => setActiveTab('Cart'), [setActiveTab]);
  const openOrders = useCallback(() => setActiveTab('Orders'), [setActiveTab]);
  const getActiveTab = useCallback(() => activeTabRef.current, []);
  const subscribeActiveTab = useCallback((listener: TabListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const requestTabRevalidate = useCallback(() => {
    setRevalidateEpoch(value => value + 1);
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.home.feed });
  }, [queryClient]);

  const actions = useMemo<MainTabsActionsValue>(
    () => ({
      setActiveTab,
      openCart,
      openOrders,
      requestTabRevalidate,
      getActiveTab,
      subscribeActiveTab,
    }),
    [
      setActiveTab,
      openCart,
      openOrders,
      requestTabRevalidate,
      getActiveTab,
      subscribeActiveTab,
    ],
  );

  return (
    <MainTabsActionsContext.Provider value={actions}>
      <RevalidateEpochContext.Provider value={revalidateEpoch}>
        <ActiveTabContext.Provider value={activeTab}>
          {children}
        </ActiveTabContext.Provider>
      </RevalidateEpochContext.Provider>
    </MainTabsActionsContext.Provider>
  );
}

/** Stable tab navigation actions — NEVER triggers re-renders on tab switches. */
export function useMainTabsActions(): MainTabsActionsValue {
  const context = useContext(MainTabsActionsContext);
  if (!context) {
    throw new Error(
      'useMainTabsActions must be used within MainTabsNavigationProvider',
    );
  }
  return context;
}

export function useActiveTab(): MainTabName {
  return useContext(ActiveTabContext);
}

export function useRevalidateEpoch(): number {
  return useContext(RevalidateEpochContext);
}

/**
 * Legacy combined hook (subscribes to activeTab). Prefer `useMainTabsActions`
 * + `useTabStaleRefresh` in tab screens to avoid cross-tab re-renders.
 */
export function useMainTabsNavigation(): MainTabsNavigationContextValue {
  const actions = useMainTabsActions();
  const activeTab = useActiveTab();
  const revalidateEpoch = useRevalidateEpoch();
  return useMemo(
    () => ({
      ...actions,
      activeTab,
      revalidateEpoch,
    }),
    [actions, activeTab, revalidateEpoch],
  );
}
