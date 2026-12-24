import type { ImageSourcePropType } from 'react-native';

export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  /** Banner / card image from panel upload, or default fallback. */
  image: ImageSourcePropType;
  /** e.g. "10% off" or "₹50 off" — auto-applied, not a coupon code. */
  discountLabel: string;
  scopeLabel?: string;
  /** Present when API sends startAt and/or endAt. */
  dateRangeLabel?: string;
  /** Resolved category names covered by this offer. */
  categoryNames: string[];
  /** Resolved food/dish names covered by this offer. */
  foodNames: string[];
  accent: 'primary' | 'secondary';
}
