export type AddressLabel = 'Home' | 'Work' | 'Other' | 'Current';

export interface SavedAddress {
  id: string;
  label: AddressLabel;
  addressLine: string;
  isDefault?: boolean;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
}

export interface CreateAddressInput {
  label: AddressLabel;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

export interface ApiCustomerAddress {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  postalCode: string;
  latitude: number | string;
  longitude: number | string;
  isDefault: boolean;
}
