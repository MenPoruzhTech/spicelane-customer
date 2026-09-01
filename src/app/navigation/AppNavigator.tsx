import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FoundationPlaceholderScreen } from '@/features/home/screens/FoundationPlaceholderScreen';
import type { AppStackParamList } from '@/types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="FoundationPlaceholder"
        component={FoundationPlaceholderScreen}
      />
    </Stack.Navigator>
  );
}
