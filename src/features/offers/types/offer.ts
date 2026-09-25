export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  /** e.g. "10% off" or "₹50 off" — auto-applied, not a coupon code. */
  discountLabel: string;
  scopeLabel?: string;
  /** Present when API sends startAt and/or endAt. */
  dateRangeLabel?: string;
  accent: 'primary' | 'secondary';
}
