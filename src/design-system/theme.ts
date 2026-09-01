import { colors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';
import { dimensions } from './dimensions';

export const lightTheme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  dimensions,
} as const;

export type Theme = typeof lightTheme;

export const theme = lightTheme;
