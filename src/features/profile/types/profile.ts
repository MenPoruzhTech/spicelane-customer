export interface UserProfile {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  place: string;
  avatarSource?: number;
  avatarUri?: string;
}

export interface ProfileMenuItem {
  id: 'orders' | 'addresses' | 'offers' | 'favourites' | 'help';
  label: string;
  icon: 'orders' | 'pin' | 'tag' | 'heart' | 'headset';
}
