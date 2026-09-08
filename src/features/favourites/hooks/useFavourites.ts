import { useCallback, useMemo, useState } from 'react';
import { getFavouriteDishes } from '../services/favouritesService';
import type { FavouriteDish } from '../constants/mockFavourites';

export function useFavourites() {
  const initial = getFavouriteDishes();
  const [items, setItems] = useState<FavouriteDish[]>(
    initial.success ? initial.data : [],
  );

  const removeFavourite = useCallback((id: string) => {
    setItems(current => current.filter(item => item.id !== id));
  }, []);

  const isEmpty = useMemo(() => items.length === 0, [items]);

  return { items, isEmpty, removeFavourite };
}
