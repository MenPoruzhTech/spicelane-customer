export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  minOrderLabel?: string;
  expiryLabel: string;
  accent: 'primary' | 'secondary';
}
