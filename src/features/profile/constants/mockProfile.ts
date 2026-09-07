import { images } from '@/assets';
import type { ProfileMenuItem, UserProfile } from '../types/profile';

export const MOCK_USER_PROFILE: UserProfile = {
  fullName: 'Alex Carter',
  email: 'alex.carter@example.com',
  phoneNumber: '+1 (555) 123-4567',
  dateOfBirth: '12/05/1990',
  place: 'Paris Street, Chennai',
  avatarSource: images.onboardingHero2,
};

export const PROFILE_MENU_ITEMS: ProfileMenuItem[] = [
  { id: 'orders', label: 'My Orders', icon: 'orders' },
  { id: 'favourites', label: 'Favourites', icon: 'heart' },
  { id: 'addresses', label: 'Saved Addresses', icon: 'pin' },
  { id: 'offers', label: 'Offers & Coupons', icon: 'tag' },
  { id: 'help', label: 'Help & Support', icon: 'headset' },
];
