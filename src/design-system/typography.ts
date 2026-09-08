import { TextStyle } from 'react-native';

const fontFamily = {
  regular: 'HankenGrotesk-Regular',
  medium: 'HankenGrotesk-Medium',
  semiBold: 'HankenGrotesk-SemiBold',
  bold: 'HankenGrotesk-Bold',
} as const;

type TypographyToken = Pick<
  TextStyle,
  'fontFamily' | 'fontSize' | 'fontWeight' | 'lineHeight' | 'letterSpacing'
>;

const createStyle = (style: TypographyToken): TypographyToken => style;

export const typography = {
  displayLarge: createStyle({
    fontFamily: fontFamily.bold,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    letterSpacing: -0.5,
  }),
  displayMedium: createStyle({
    fontFamily: fontFamily.bold,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: -0.25,
  }),

  headingLarge: createStyle({
    fontFamily: fontFamily.bold,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  }),
  headingMedium: createStyle({
    fontFamily: fontFamily.semiBold,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  }),
  headingSmall: createStyle({
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  }),

  bodyLarge: createStyle({
    fontFamily: fontFamily.regular,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  }),
  bodyMedium: createStyle({
    fontFamily: fontFamily.regular,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  }),
  bodySmall: createStyle({
    fontFamily: fontFamily.regular,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  }),

  labelLarge: createStyle({
    fontFamily: fontFamily.medium,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    letterSpacing: 0.1,
  }),
  labelMedium: createStyle({
    fontFamily: fontFamily.medium,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.5,
  }),
  labelSmall: createStyle({
    fontFamily: fontFamily.medium,
    fontSize: 10,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.5,
  }),

  caption: createStyle({
    fontFamily: fontFamily.regular,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 14,
  }),
} as const;

export type TypographyVariant = keyof typeof typography;

export { fontFamily };
