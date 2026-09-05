import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { OrderSuccessIcon } from '../components/OrderSuccessIcon';
import type { AppStackParamList } from '@/types';
import { colors, radius, shadows, spacing } from '@/design-system';

type OrderConfirmationRoute = RouteProp<AppStackParamList, 'OrderConfirmation'>;

export function OrderConfirmationScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute<OrderConfirmationRoute>();
  const { setActiveTab, openOrders } = useMainTabsNavigation();

  const { orderId, estimatedDelivery } = route.params;

  const goHome = () => {
    setActiveTab('Home');
    navigation.navigate('MainTabs');
  };

  const trackOrder = () => {
    openOrders(orderId);
    navigation.navigate('MainTabs');
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.xxxl,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
    >
      <View style={[styles.card, shadows.medium]}>
        <OrderSuccessIcon />

        <AppText variant="headingLarge" color={colors.textPrimary} style={styles.title}>
          Order Placed Successfully!
        </AppText>
        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          style={styles.subtitle}
        >
          Your spicy feast is being prepared by our chefs.
        </AppText>

        <View style={styles.detailsBox}>
          <View style={styles.detailRow}>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Order ID
            </AppText>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {orderId}
            </AppText>
          </View>
          <View style={styles.detailRow}>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Est. Delivery
            </AppText>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {estimatedDelivery}
            </AppText>
          </View>
        </View>

        <View style={styles.actions}>
          <AppButton title="Track Order →" onPress={trackOrder} fullWidth />
          <AppButton
            title="Back to Home"
            variant="outline"
            onPress={goHome}
            fullWidth
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.lg,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  detailsBox: {
    width: '100%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
