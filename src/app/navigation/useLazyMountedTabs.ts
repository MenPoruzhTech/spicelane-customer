import { useState } from 'react';
import type { MainTabName } from './MainTabBar';

/**
 * Mount a tab the first time it becomes active; keep it mounted afterward
 * so tab switches stay instant without remounting heavy trees.
 */
export function useLazyMountedTabs(activeTab: MainTabName): ReadonlySet<MainTabName> {
  const [mountedTabs, setMountedTabs] = useState<ReadonlySet<MainTabName>>(
    () => new Set<MainTabName>([activeTab]),
  );

  if (!mountedTabs.has(activeTab)) {
    const next = new Set(mountedTabs);
    next.add(activeTab);
    setMountedTabs(next);
    return next;
  }

  return mountedTabs;
}
