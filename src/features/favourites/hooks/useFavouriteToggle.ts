import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  addFavourite,
  getFavouriteStatus,
  removeFavourite,
} from '../services/favouritesService';

export function useFavouriteToggle(menuItemId: string) {
  const [isFavourite, setIsFavourite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void getFavouriteStatus(menuItemId).then(result => {
      if (!active) {
        return;
      }
      setLoading(false);
      if (result.success) {
        setIsFavourite(result.data.isFavourite);
      }
    });
    return () => {
      active = false;
    };
  }, [menuItemId]);

  const toggle = useCallback(async () => {
    if (updating) {
      return;
    }
    setUpdating(true);
    const next = !isFavourite;
    setIsFavourite(next);
    const result = next
      ? await addFavourite(menuItemId)
      : await removeFavourite(menuItemId);
    setUpdating(false);
    if (!result.success) {
      setIsFavourite(!next);
      Alert.alert('Favourites', result.error.message);
    }
  }, [isFavourite, menuItemId, updating]);

  return { isFavourite, loading, updating, toggle };
}
