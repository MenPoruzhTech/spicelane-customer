/**
 * SpicyLane brand color system.
 * Brand palette: Primary #E31E24, Secondary #008A3E, Tertiary #1B1C19, Neutral #8C716E
 */

const brand = {
  primary: '#E31E24',
  primaryDark: '#B8181D',
  primaryLight: '#F5A0A3',
  secondary: '#008A3E',
  secondaryDark: '#006B30',
  secondaryLight: '#80C49E',
  tertiary: '#1B1C19',
  neutral: '#8C716E',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const palette = brand;

export const colors = {
  primary: brand.primary,
  primaryPressed: brand.primaryDark,
  primaryLight: brand.primaryLight,

  secondary: brand.secondary,
  secondaryPressed: brand.secondaryDark,
  secondaryLight: brand.secondaryLight,

  accent: brand.secondary,
  tertiary: brand.tertiary,

  background: '#FAF6F5',
  surface: brand.white,
  surfaceElevated: brand.white,
  surfaceMuted: '#F3EDEB',

  textPrimary: brand.tertiary,
  textSecondary: brand.neutral,
  textTertiary: '#B5A8A6',
  textInverse: brand.white,
  textOnPrimary: brand.white,
  textOnSecondary: brand.white,

  border: '#E8DFDD',
  borderFocused: brand.primary,
  divider: '#F0EAE8',

  success: brand.secondary,
  warning: '#F5A623',
  error: brand.primary,
  info: '#2D7DD2',

  disabled: '#D4C8C6',
  disabledText: '#B5A8A6',
  overlay: 'rgba(27, 28, 25, 0.5)',

  primaryGradientMid: 'rgba(227, 30, 36, 0.72)',
  primaryGradientSoft: 'rgba(227, 30, 36, 0.28)',

  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof colors;
