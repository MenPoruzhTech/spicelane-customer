import { Platform, ViewStyle } from 'react-native';

type ShadowToken = Pick<
  ViewStyle,
  | 'shadowColor'
  | 'shadowOffset'
  | 'shadowOpacity'
  | 'shadowRadius'
  | 'elevation'
>;

const createShadow = (style: ShadowToken): ShadowToken => style;

export const shadows = {
  none: createShadow({
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  }),
  small: createShadow({
    shadowColor: '#1B1C19',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.12,
    shadowRadius: 3,
    elevation: 2,
  }),
  medium: createShadow({
    shadowColor: '#1B1C19',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.16,
    shadowRadius: 6,
    elevation: 4,
  }),
  large: createShadow({
    shadowColor: '#1B1C19',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: Platform.OS === 'ios' ? 0.16 : 0.2,
    shadowRadius: 12,
    elevation: 8,
  }),
} as const;

export type ShadowVariant = keyof typeof shadows;
