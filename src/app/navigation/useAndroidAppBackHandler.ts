import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';
import {
  CommonActions,
  useNavigation,
  useNavigationState,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMainTabsNavigation } from './MainTabsNavigationContext';
import type { AppStackParamList } from '@/types';

const EXIT_WINDOW_MS = 2000;

/**
 * Android hardware back:
 * - Nested stack screens → MainTabs Home
 * - Non-Home tabs → Home tab
 * - Home tab → toast, second press exits
 */
export function useAndroidAppBackHandler() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { activeTab, setActiveTab } = useMainTabsNavigation();
  const stackIndex = useNavigationState(state => state?.index ?? 0);
  const lastBackPressAt = useRef(0);

  const onHardwareBack = useCallback(() => {
    if (Platform.OS !== 'android') {
      return false;
    }

    if (stackIndex > 0) {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        }),
      );
      setActiveTab('Home');
      return true;
    }

    if (activeTab !== 'Home') {
      setActiveTab('Home');
      return true;
    }

    const now = Date.now();
    if (now - lastBackPressAt.current < EXIT_WINDOW_MS) {
      BackHandler.exitApp();
      return true;
    }

    lastBackPressAt.current = now;
    ToastAndroid.show('Press back again to quit', ToastAndroid.SHORT);
    return true;
  }, [activeTab, navigation, setActiveTab, stackIndex]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const sub = BackHandler.addEventListener(
      'hardwareBackPress',
      onHardwareBack,
    );
    return () => sub.remove();
  }, [onHardwareBack]);
}
