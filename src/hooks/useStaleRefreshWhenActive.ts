import { useEffect, useRef } from 'react';
import {
  DEFAULT_STALE_TTL_MS,
  shouldStaleRefresh,
} from './staleRefresh';

type RefreshFn = (options?: { silent?: boolean }) => void | Promise<void>;

/**
 * When `isActive` becomes true, silently refresh if data is older than TTL.
 * Skips the first activation if `skipInitial` (hook already fetched on mount).
 */
export function useStaleRefreshWhenActive(
  isActive: boolean,
  refresh: RefreshFn,
  options?: {
    ttlMs?: number;
    skipInitial?: boolean;
    enabled?: boolean;
  },
): void {
  const ttlMs = options?.ttlMs ?? DEFAULT_STALE_TTL_MS;
  const skipInitial = options?.skipInitial ?? true;
  const enabled = options?.enabled ?? true;
  const lastRefreshAtRef = useRef(0);
  const sawActiveRef = useRef(false);

  useEffect(() => {
    const decision = shouldStaleRefresh({
      isActive,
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
      const rafId = requestAnimationFrame(() => {
        void refresh({ silent: true });
      });
      return () => cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [enabled, isActive, refresh, skipInitial, ttlMs]);
}
