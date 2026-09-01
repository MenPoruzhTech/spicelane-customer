export const dimensions = {
  headerHeight: 56,
  bottomTabHeight: 64,
  buttonHeight: 48,
  buttonHeightSmall: 40,
  inputHeight: 48,
  iconSizeSmall: 16,
  iconSizeMedium: 24,
  iconSizeLarge: 32,
  avatarSizeSmall: 32,
  avatarSizeMedium: 48,
  avatarSizeLarge: 64,
  foodCardImageSize: 120,
  minTouchTarget: 44,
} as const;

export type DimensionToken = keyof typeof dimensions;
