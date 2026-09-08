import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import type { ApiError } from '@/types';
import {
  createAddress,
  deleteAddress,
  listAddresses,
  setDefaultAddress,
  updateAddress,
} from '../services/addressesService';
import type { CreateAddressInput, SavedAddress } from '../types/address';
import { useDeliveryAddressSelection } from './DeliveryAddressContext';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

interface SavedAddressesContextValue {
  addresses: SavedAddress[];
  status: Status;
  error: ApiError | null;
  retry: () => void;
  refresh: (options?: { silent?: boolean }) => Promise<void>;
  removeAddress: (id: string) => void;
  makeDefault: (id: string) => Promise<void>;
  saveAddress: (input: CreateAddressInput) => Promise<SavedAddress | null>;
  editAddress: (
    id: string,
    input: CreateAddressInput,
  ) => Promise<SavedAddress | null>;
}

const SavedAddressesContext =
  createContext<SavedAddressesContextValue | null>(null);

export function SavedAddressesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuthSession();
  const { setSelectedAddressId } = useDeliveryAddressSelection();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<ApiError | null>(null);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    const requestId = ++requestIdRef.current;
    setError(null);
    if (!options?.silent) {
      setStatus('loading');
    }

    const result = await listAddresses();
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.success) {
      setStatus('error');
      setError(result.error);
      return;
    }

    setAddresses(result.data);
    setStatus(result.data.length === 0 ? 'empty' : 'success');
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      requestIdRef.current += 1;
      setAddresses([]);
      setStatus('idle');
      setError(null);
      setSelectedAddressId(null);
      return;
    }

    void refresh();
  }, [isAuthenticated, refresh, setSelectedAddressId]);

  const retry = useCallback(() => {
    void refresh();
  }, [refresh]);

  const removeAddress = useCallback(
    (id: string) => {
      Alert.alert('Delete Address', 'Remove this saved address?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteAddress(id);
            if (!result.success) {
              const serverCode =
                typeof result.error.details?.serverCode === 'string'
                  ? result.error.details.serverCode
                  : undefined;
              const linkedToOrder =
                serverCode === 'ADDRESS_IN_USE' ||
                result.error.code === 'CONFLICT' ||
                result.error.code === 'SERVER_ERROR';
              Alert.alert(
                'Unable to delete',
                linkedToOrder
                  ? 'This address was used for a past order, so it cannot be removed yet. Pick another address for new orders, or ask support if you need it cleared.'
                  : result.error.message,
              );
              return;
            }
            await refresh({ silent: true });
          },
        },
      ]);
    },
    [refresh],
  );

  const makeDefault = useCallback(
    async (id: string) => {
      const result = await setDefaultAddress(id);
      if (!result.success) {
        Alert.alert('Unable to update', result.error.message);
        return;
      }
      await refresh({ silent: true });
    },
    [refresh],
  );

  const saveAddress = useCallback(
    async (input: CreateAddressInput): Promise<SavedAddress | null> => {
      try {
        const result = await createAddress(input);
        if (!result.success) {
          Alert.alert('Unable to save', result.error.message);
          return null;
        }

        const saved = result.data;
        setAddresses(current => {
          const without = current.filter(item => item.id !== saved.id);
          const next = saved.isDefault
            ? [
                saved,
                ...without.map(item => ({ ...item, isDefault: false })),
              ]
            : [saved, ...without];
          return next;
        });
        setStatus('success');
        setSelectedAddressId(saved.id);
        void refresh({ silent: true });
        return saved;
      } catch (err) {
        Alert.alert(
          'Unable to save',
          err instanceof Error ? err.message : 'Something went wrong.',
        );
        return null;
      }
    },
    [refresh, setSelectedAddressId],
  );

  const editAddress = useCallback(
    async (
      id: string,
      input: CreateAddressInput,
    ): Promise<SavedAddress | null> => {
      try {
        const result = await updateAddress(id, input);
        if (!result.success) {
          Alert.alert('Unable to update', result.error.message);
          return null;
        }
        await refresh({ silent: true });
        return result.data;
      } catch (err) {
        Alert.alert(
          'Unable to update',
          err instanceof Error ? err.message : 'Something went wrong.',
        );
        return null;
      }
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      addresses,
      status,
      error,
      retry,
      refresh,
      removeAddress,
      makeDefault,
      saveAddress,
      editAddress,
    }),
    [
      addresses,
      status,
      error,
      retry,
      refresh,
      removeAddress,
      makeDefault,
      saveAddress,
      editAddress,
    ],
  );

  return (
    <SavedAddressesContext.Provider value={value}>
      {children}
    </SavedAddressesContext.Provider>
  );
}

export function useSavedAddresses() {
  const context = useContext(SavedAddressesContext);
  if (!context) {
    throw new Error(
      'useSavedAddresses must be used within SavedAddressesProvider',
    );
  }
  return context;
}
