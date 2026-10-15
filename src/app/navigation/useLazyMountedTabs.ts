import { useEffect, useState } from 'react';
import type { MainTabName } from './MainTabBar';

/**
 * Mount a tab the first time it becomes active; keep it mounted afterward
 * so tab switches stay instant without remounting heavy trees.
 */
export function useLazyMountedTabs(activeTab: MainTabName): ReadonlySet<MainTabName> {
  const [mountedTabs, setMountedTabs] = useState<ReadonlySet<MainTabName>>(
    () => new Set<MainTabName>([activeTab]),
  );

  useEffect(() => {
    setMountedTabs(current => {
      if (current.has(activeTab)) {
        return current;
      }
      const next = new Set(current);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  return mountedTabs;
}
