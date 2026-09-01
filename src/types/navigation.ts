import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  AuthPlaceholder: undefined;
};

export type AppStackParamList = {
  FoundationPlaceholder: undefined;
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
