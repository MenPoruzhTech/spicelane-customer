import type { Result } from '@/types';
import { MOCK_FAVOURITES, type FavouriteDish } from '../constants/mockFavourites';

export function getFavouriteDishes(): Result<FavouriteDish[]> {
  return { success: true, data: MOCK_FAVOURITES };
}
