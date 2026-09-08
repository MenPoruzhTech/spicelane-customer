import type { ImageSourcePropType } from 'react-native';

export interface UpsellItem {
  id: string;
  name: string;
  price: number;
  image: ImageSourcePropType;
}
