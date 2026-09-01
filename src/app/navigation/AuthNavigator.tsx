import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthPlaceholderScreen } from '@/features/auth/screens/AuthPlaceholderScreen';
import type { AuthStackParamList } from '@/types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AuthPlaceholder" component={AuthPlaceholderScreen} />
    </Stack.Navigator>
  );
}
