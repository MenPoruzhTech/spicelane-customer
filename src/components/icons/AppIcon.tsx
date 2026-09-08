import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import {
  Bell,
  Bike,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  Copy,
  CreditCard,
  Crosshair,
  Heart,
  Headset,
  Home,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MoreVertical,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  UserRound,
  X,
} from 'lucide-react-native';

export type AppIconName =
  | 'pin'
  | 'search'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'star'
  | 'home'
  | 'orders'
  | 'cart'
  | 'profile'
  | 'notification'
  | 'menu'
  | 'moreVertical'
  | 'cash'
  | 'check'
  | 'phone'
  | 'mail'
  | 'calendar'
  | 'tag'
  | 'settings'
  | 'logout'
  | 'chat'
  | 'scooter'
  | 'pencil'
  | 'headset'
  | 'close'
  | 'refresh'
  | 'heart'
  | 'trash'
  | 'briefcase'
  | 'question'
  | 'copy'
  | 'crosshair'
  | 'clock';

interface AppIconProps {
  name: AppIconName;
  color: string;
  size?: number;
}

const ICON_MAP: Record<AppIconName, LucideIcon> = {
  pin: MapPin,
  search: Search,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  star: Star,
  home: Home,
  orders: ClipboardList,
  cart: ShoppingBag,
  profile: UserRound,
  notification: Bell,
  menu: Menu,
  moreVertical: MoreVertical,
  cash: CreditCard,
  check: Check,
  phone: Phone,
  mail: Mail,
  calendar: Calendar,
  tag: Tag,
  settings: Settings,
  logout: LogOut,
  chat: MessageCircle,
  scooter: Bike,
  pencil: Pencil,
  headset: Headset,
  close: X,
  refresh: RefreshCw,
  heart: Heart,
  trash: Trash2,
  briefcase: Briefcase,
  question: CircleHelp,
  copy: Copy,
  crosshair: Crosshair,
  clock: Clock3,
};

export function AppIcon({ name, color, size = 24 }: AppIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon color={color} size={size} strokeWidth={2.2} />;
}
