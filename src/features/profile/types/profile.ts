export interface UserProfile {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  place: string;
  avatarSource?: number;
}

export interface ProfileMenuItem {
  id: 'orders' | 'addresses' | 'offers' | 'help' | 'settings';
  label: string;
  icon: 'orders' | 'pin' | 'tag' | 'headset' | 'settings';
}
