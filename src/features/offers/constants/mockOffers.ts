export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  minOrderLabel?: string;
  expiryLabel: string;
  accent: 'primary' | 'secondary';
}

export const MOCK_PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'first50',
    title: '50% OFF',
    subtitle: 'on first burger order.',
    code: 'FIRST50',
    minOrderLabel: 'Min order $15',
    expiryLabel: 'Exp: 31 Dec',
    accent: 'primary',
  },
  {
    id: 'cash10',
    title: '$10 Cashback',
    subtitle: 'on orders above $50.',
    code: 'CASH10',
    expiryLabel: 'Exp: 15 Jan',
    accent: 'secondary',
  },
];
