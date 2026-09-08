import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface DeliveryAddressContextValue {
  selectedAddressId: string | null;
  setSelectedAddressId: (id: string | null) => void;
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

  const setSelectedAddressId = useCallback((id: string | null) => {
    setSelectedAddressIdState(id);
  }, []);

  const value = useMemo(
    () => ({
      selectedAddressId,
      setSelectedAddressId,
    }),
    [selectedAddressId, setSelectedAddressId],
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
