import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  OtpVerification: {
    phoneNumber: string;
    verificationToken: string;
    debugOtp?: string;
  };
};

export type AppStackParamList = {
  MainTabs: undefined;
  SearchResults: {
    query?: string;
    categoryId?: string;
    categoryName?: string;
  };
  FoodDetail: { dishId: string };
  OrderConfirmation: { orderId: string; estimatedDelivery: string };
  OrderTracking: { orderId: string };
  RateOrder: { orderId: string };
  PersonalInformation: undefined;
  HelpSupport: undefined;
  Favourites: undefined;
  Notifications: undefined;
  Offers: undefined;
  SavedAddresses: { selectMode?: boolean } | undefined;
  AddAddress: undefined;
  EditAddress: { addressId: string };
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
