export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  minOrderLabel?: string;
  /** Present when API sends startAt and/or endAt. */
  dateRangeLabel?: string;
  accent: 'primary' | 'secondary';
}
