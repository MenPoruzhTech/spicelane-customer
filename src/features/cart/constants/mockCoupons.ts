export interface CartCoupon {
  id: string;
  code: string;
  discount: number;
  minOrder: number;
  title: string;
}

export const MOCK_CART_COUPONS: CartCoupon[] = [
  {
    id: 'spicy125',
    code: 'SPICY125',
    discount: 125,
    minOrder: 499,
    title: '₹125 OFF',
  },
  {
    id: 'spicy200',
    code: 'SPICY200',
    discount: 200,
    minOrder: 799,
    title: '₹200 OFF',
  },
];
