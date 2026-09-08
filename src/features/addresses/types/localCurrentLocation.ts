/** Session-only GPS delivery location (not persisted until checkout). */
export interface LocalCurrentLocation {
  formattedAddress: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}
