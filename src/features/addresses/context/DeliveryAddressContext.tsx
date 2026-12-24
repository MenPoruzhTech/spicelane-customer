import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { LocalCurrentLocation } from '../types/localCurrentLocation';

function sameCoords(
  a: LocalCurrentLocation | null,
  b: LocalCurrentLocation | null,
): boolean {
  if (!a || !b) {
    return false;
  }
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

interface DeliveryAddressContextValue {
  selectedAddressId: string | null;
  setSelectedAddressId: (id: string | null) => void;
  /** Prefer GPS session location over a saved address for delivery. */
  preferLocalCurrent: boolean;
  localCurrentLocation: LocalCurrentLocation | null;
  setLocalCurrentLocation: (location: LocalCurrentLocation | null) => void;
  /** Use local GPS for this order (clears saved selection preference). */
  applyLocalCurrentForDelivery: (location: LocalCurrentLocation) => void;
  /** Server address id created from local GPS at checkout (cached). */
  localCheckoutAddressId: string | null;
  setLocalCheckoutAddressId: (id: string | null) => void;
}

const DeliveryAddressContext =
  createContext<DeliveryAddressContextValue | null>(null);

export function DeliveryAddressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedAddressId, setSelectedAddressIdState] = useState<string | null>(
    null,
  );
  const [preferLocalCurrent, setPreferLocalCurrent] = useState(false);
  const [localCurrentLocation, setLocalCurrentLocationState] =
    useState<LocalCurrentLocation | null>(null);
  const [localCheckoutAddressId, setLocalCheckoutAddressIdState] = useState<
    string | null
  >(null);
  const localCurrentRef = useRef(localCurrentLocation);
  localCurrentRef.current = localCurrentLocation;

  const setSelectedAddressId = useCallback((id: string | null) => {
    setSelectedAddressIdState(id);
    if (id) {
      setPreferLocalCurrent(false);
    }
  }, []);

  const setLocalCurrentLocation = useCallback(
    (location: LocalCurrentLocation | null) => {
      if (!sameCoords(localCurrentRef.current, location)) {
        setLocalCheckoutAddressIdState(null);
      }
      setLocalCurrentLocationState(location);
    },
    [],
  );

  const applyLocalCurrentForDelivery = useCallback(
    (location: LocalCurrentLocation) => {
      if (!sameCoords(localCurrentRef.current, location)) {
        setLocalCheckoutAddressIdState(null);
      }
      setLocalCurrentLocationState(location);
      setPreferLocalCurrent(true);
      setSelectedAddressIdState(null);
    },
    [],
  );

  const setLocalCheckoutAddressId = useCallback((id: string | null) => {
    setLocalCheckoutAddressIdState(id);
  }, []);

  const value = useMemo(
    () => ({
      selectedAddressId,
      setSelectedAddressId,
      preferLocalCurrent,
      localCurrentLocation,
      setLocalCurrentLocation,
      applyLocalCurrentForDelivery,
      localCheckoutAddressId,
      setLocalCheckoutAddressId,
    }),
    [
      selectedAddressId,
      setSelectedAddressId,
      preferLocalCurrent,
      localCurrentLocation,
      setLocalCurrentLocation,
      applyLocalCurrentForDelivery,
      localCheckoutAddressId,
      setLocalCheckoutAddressId,
    ],
  );

  return (
    <DeliveryAddressContext.Provider value={value}>
      {children}
    </DeliveryAddressContext.Provider>
  );
}

export function useDeliveryAddressSelection() {
  const context = useContext(DeliveryAddressContext);
  if (!context) {
    throw new Error(
      'useDeliveryAddressSelection must be used within DeliveryAddressProvider',
    );
  }
  return context;
}
