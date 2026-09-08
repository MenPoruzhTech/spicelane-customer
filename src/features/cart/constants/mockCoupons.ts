export interface CartCoupon {
  id: string;
  code: string;
  discount: number;
  minOrder: number;
  title: string;
}

export const MOCK_CART_COUPONS: CartCoupon[] = [
  {
    id: 'welcome10',
    code: 'WELCOME10',
    discount: 0,
    minOrder: 0,
    title: 'WELCOME10',
  },
];
