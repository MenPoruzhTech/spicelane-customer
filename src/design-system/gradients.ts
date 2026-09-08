import { colors } from './colors';

export const offerBannerGradient = {
  colors: [
    colors.primary,
    colors.primary,
    colors.primaryGradientMid,
    colors.primaryGradientSoft,
    colors.transparent,
  ],
  locations: [0, 0.34, 0.52, 0.68, 0.84],
  start: { x: 0, y: 0.5 },
  end: { x: 1, y: 0.5 },
} as const;
