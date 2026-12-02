import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { useOrdersOverview } from '@/features/orders/hooks/useOrdersOverview';
import { useStaleRefreshWhenActive } from '@/hooks/useStaleRefreshWhenActive';
import FoodPrepareIcon from '@/assets/icons/food-prepare.svg';
import type { AppStackParamList } from '@/types';
import { dimensions, spacing } from '@/design-system';

const FAB_SIZE = 96;
const ICON_SIZE = dimensions.avatarSizeLarge + 28;

export function ActiveOrderFab() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { activeTab } = useMainTabsNavigation();
  const { overview, refresh } = useOrdersOverview();
  const activeOrder = overview?.currentOrder ?? null;

  useStaleRefreshWhenActive(activeTab === 'Home', refresh);

  if (!activeOrder) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View active order"
        onPress={() =>
          navigation.navigate('OrderTracking', {
            orderId: activeOrder.internalId,
          })
        }
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
      >
        <FoodPrepareIcon width={ICON_SIZE} height={ICON_SIZE} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: spacing.lg,
    paddingBottom: spacing.lg,
    zIndex: 20,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
