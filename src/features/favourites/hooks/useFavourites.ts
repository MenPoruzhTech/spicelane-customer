import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  fetchFavouriteDishes,
  removeFavourite as removeFavouriteApi,
} from '../services/favouritesService';
import type { FavouriteDish } from '../types/favourite';

export function useFavourites() {
  const [items, setItems] = useState<FavouriteDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const result = await fetchFavouriteDishes();
    setLoading(false);
    setRefreshing(false);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    setError('');
    setItems(result.data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const removeFavourite = useCallback(async (menuItemId: string) => {
    const previous = items;
    setItems(current => current.filter(item => item.menuItemId !== menuItemId));
    const result = await removeFavouriteApi(menuItemId);
    if (!result.success) {
      setItems(previous);
      Alert.alert('Favourites', result.error.message);
    }
  }, [items]);

  const isEmpty = useMemo(
    () => !loading && items.length === 0 && !error,
    [error, items.length, loading],
  );

  return {
    items,
    isEmpty,
    loading,
    refreshing,
    error,
    refresh: () => load(true),
    removeFavourite,
  };
}
