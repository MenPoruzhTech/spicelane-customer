import type { DietaryType } from '../types/home';

export function getDietaryLabel(diet: DietaryType): string {
  return diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian';
}
