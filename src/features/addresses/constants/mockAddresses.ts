export type AddressLabel = 'Home' | 'Work' | 'Other';

export interface SavedAddress {
  id: string;
  label: AddressLabel;
  addressLine: string;
  isDefault?: boolean;
}

export const MOCK_SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'home',
    label: 'Home',
    addressLine: '123 Culinary Lane, Apt 4B, Foodville, NY 10001',
    isDefault: true,
  },
  {
    id: 'work',
    label: 'Work',
    addressLine: '456 Office Plaza, Suite 200, Foodville, NY 10002',
  },
];
