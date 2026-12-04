import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';
import { useNavigationState } from '@react-navigation/native';
import { useMainTabsActions } from './MainTabsNavigationContext';

const EXIT_WINDOW_MS = 2000;

/**
 * Android hardware back:
 * - Nested stack screens → previous screen (default RN goBack)
 * - Non-Home tabs → Home tab
 * - Home tab only → toast, second press exits
 *
 * Hook runs in AppStack (outside the App Stack.Navigator), so we must
 * read nested App-stack index from the root route state — not root index.
 */
export function useAndroidAppBackHandler() {
  const { getActiveTab, setActiveTab } = useMainTabsActions();
  const lastBackPressAt = useRef(0);

  const canPopAppStack = useNavigationState(state => {
    if (!state) {
      return false;
    }
    const currentRoute = state.routes[state.index];
    const nested = currentRoute?.state;
    if (!nested || typeof nested.index !== 'number') {
      return false;
    }
    return nested.index > 0;
  });

  const onHardwareBack = useCallback(() => {
    if (Platform.OS !== 'android') {
      return false;
    }

    // Let React Navigation pop to the previous stack screen.
    if (canPopAppStack) {
      return false;
    }

    if (getActiveTab() !== 'Home') {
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
  }, [canPopAppStack, getActiveTab, setActiveTab]);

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
