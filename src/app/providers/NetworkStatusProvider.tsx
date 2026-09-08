import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

interface NetworkStatusContextValue {
  isOffline: boolean;
  isConnected: boolean | null;
}

const NetworkStatusContext = createContext<NetworkStatusContextValue | null>(
  null,
);

function deriveOffline(state: NetInfoState): boolean {
  if (state.isConnected === false) {
    return true;
  }
  if (state.isInternetReachable === false) {
    return true;
  }
  return false;
}

export function NetworkStatusProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
      setIsOffline(deriveOffline(state));
    });

    NetInfo.fetch().then(state => {
      setIsConnected(state.isConnected);
      setIsOffline(deriveOffline(state));
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      isOffline,
      isConnected,
    }),
    [isOffline, isConnected],
  );

  return (
    <NetworkStatusContext.Provider value={value}>
      {children}
    </NetworkStatusContext.Provider>
  );
}

export function useNetworkStatus() {
  const context = useContext(NetworkStatusContext);
  if (!context) {
    throw new Error(
      'useNetworkStatus must be used within NetworkStatusProvider',
    );
  }
  return context;
}
