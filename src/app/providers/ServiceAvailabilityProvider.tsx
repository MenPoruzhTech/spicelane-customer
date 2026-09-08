import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { subscribeApiAvailability } from '@/services/api/apiAvailability';
import { probeServerHealth } from '@/services/health/healthService';
import { useNetworkStatus } from './NetworkStatusProvider';

export type ServiceUnavailableReason = 'offline' | 'server';

interface ServiceAvailabilityContextValue {
  isUnavailable: boolean;
  reason: ServiceUnavailableReason | null;
  isRetrying: boolean;
  retry: () => Promise<boolean>;
}

const ServiceAvailabilityContext =
  createContext<ServiceAvailabilityContextValue | null>(null);

export function ServiceAvailabilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOffline } = useNetworkStatus();
  const [serverReachable, setServerReachable] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const wasOfflineRef = React.useRef(isOffline);

  useEffect(() => {
    return subscribeApiAvailability(reachable => {
      setServerReachable(reachable);
    });
  }, []);

  // When device comes back online, probe the API automatically.
  useEffect(() => {
    const wasOffline = wasOfflineRef.current;
    wasOfflineRef.current = isOffline;
    if (wasOffline && !isOffline) {
      void probeServerHealth();
    }
  }, [isOffline]);

  useEffect(() => {
    if (isOffline) {
      return;
    }

    const onAppState = (next: AppStateStatus) => {
      if (next === 'active' && !serverReachable) {
        void probeServerHealth();
      }
    };

    const sub = AppState.addEventListener('change', onAppState);
    return () => sub.remove();
  }, [isOffline, serverReachable]);

  const retry = useCallback(async () => {
    setIsRetrying(true);
    try {
      const net = await NetInfo.fetch();
      const stillOffline =
        net.isConnected === false || net.isInternetReachable === false;
      if (stillOffline) {
        return false;
      }
      return await probeServerHealth();
    } finally {
      setIsRetrying(false);
    }
  }, []);

  const reason: ServiceUnavailableReason | null = isOffline
    ? 'offline'
    : !serverReachable
      ? 'server'
      : null;

  const value = useMemo(
    () => ({
      isUnavailable: reason !== null,
      reason,
      isRetrying,
      retry,
    }),
    [reason, isRetrying, retry],
  );

  return (
    <ServiceAvailabilityContext.Provider value={value}>
      {children}
    </ServiceAvailabilityContext.Provider>
  );
}

export function useServiceAvailability() {
  const context = useContext(ServiceAvailabilityContext);
  if (!context) {
    throw new Error(
      'useServiceAvailability must be used within ServiceAvailabilityProvider',
    );
  }
  return context;
}
