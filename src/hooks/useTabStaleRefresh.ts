import { useEffect, useRef } from 'react';
import type { MainTabName } from '@/app/navigation/MainTabBar';
import { useMainTabsActions } from '@/app/navigation/MainTabsNavigationContext';
import { DEFAULT_STALE_TTL_MS, shouldStaleRefresh } from './staleRefresh';

type RefreshFn = (options?: { silent?: boolean }) => void | Promise<void>;

/**
 * Runs stale-TTL refresh when `tab` becomes active WITHOUT subscribing the
 * calling component to `activeTab` React state (zero re-renders on tab switch).
 */
export function useTabStaleRefresh(
  tab: MainTabName,
  refresh: RefreshFn,
  options?: {
    ttlMs?: number;
    skipInitial?: boolean;
    enabled?: boolean;
  },
): void {
  const { getActiveTab, subscribeActiveTab } = useMainTabsActions();
  const ttlMs = options?.ttlMs ?? DEFAULT_STALE_TTL_MS;
  const skipInitial = options?.skipInitial ?? true;
  const enabled = options?.enabled ?? true;
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const lastRefreshAtRef = useRef(0);
  const sawActiveRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;

    const evaluate = (currentTab: MainTabName) => {
      const decision = shouldStaleRefresh({
        isActive: currentTab === tab,
        now: Date.now(),
        lastRefreshAt: lastRefreshAtRef.current,
        sawActive: sawActiveRef.current,
        skipInitial,
        ttlMs,
        enabled,
      });

      if (decision.markActive) {
        sawActiveRef.current = true;
        lastRefreshAtRef.current = decision.nextLastRefreshAt;
      }

      if (decision.refresh) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        rafId = requestAnimationFrame(() => {
          rafId = null;
          void refreshRef.current({ silent: true });
        });
      }
    };

    evaluate(getActiveTab());
    const unsubscribe = subscribeActiveTab(evaluate);

    return () => {
      unsubscribe();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [enabled, getActiveTab, skipInitial, subscribeActiveTab, tab, ttlMs]);
}
