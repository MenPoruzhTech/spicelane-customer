import { useEffect, useState } from 'react';
import type { MainTabName } from './MainTabBar';

const PREMOUNT_ORDER: MainTabName[] = ['Orders', 'Cart', 'Profile'];

/**
 * Mount active tab immediately; stagger-premount remaining tabs during idle
 * time after initial render so even the first tap on any tab is instant.
 */
export function useLazyMountedTabs(
  activeTab: MainTabName,
): ReadonlySet<MainTabName> {
  const [mountedTabs, setMountedTabs] = useState<ReadonlySet<MainTabName>>(
    () => new Set<MainTabName>([activeTab]),
  );

  // Ensure any directly tapped tab is mounted immediately.
  useEffect(() => {
    setMountedTabs(prev => {
      if (prev.has(activeTab)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  // Gently pre-mount remaining tabs in the background after Home settles.
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    PREMOUNT_ORDER.forEach((tab, index) => {
      const timer = setTimeout(() => {
        setMountedTabs(prev => {
          if (prev.has(tab)) {
            return prev;
          }
          const next = new Set(prev);
          next.add(tab);
          return next;
        });
      }, 350 * (index + 1));
      timers.push(timer);
    });
    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  return mountedTabs;
}
