import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CartPageHeader } from '@/components/layout/CartPageHeader';
import { AppText } from '@/components/common/AppText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { CartCouponsSection } from '../components/CartCouponsSection';
import { CartDeliveryAddress } from '../components/CartDeliveryAddress';
import { CartItemCard } from '../components/CartItemCard';
import { CartPaymentFooter } from '../components/CartPaymentFooter';
import { CartPaymentMethodSelector } from '../components/CartPaymentMethodSelector';
import { CartPaymentSummary } from '../components/CartPaymentSummary';
import { useCart } from '../context/CartContext';
import { useCartCheckout } from '../hooks/useCartCheckout';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing, typography } from '@/design-system';

export function CartScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { setActiveTab } = useMainTabsNavigation();
  const { items, updateQuantity, status, error, refresh, isMutating } =
    useCart();
  const [specialInstructions, setSpecialInstructions] = useState('');
  const {
    coupons,
    selectedCouponId,
    paymentMethodId,
    enabledPaymentMethodIds,
    checkoutSummary,
    selectedAddress,
    selectCoupon,
    setPaymentMethodId,
    placeOrder,
    isPlacing,
    reloadMeta,
  } = useCartCheckout(items);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(async () => {
      await Promise.all([refresh(), reloadMeta()]);
    }, [refresh, reloadMeta]),
  );

  useFocusEffect(
    useCallback(() => {
      void reloadMeta();
    }, [reloadMeta]),
  );

  const handlePay = async () => {
    if (!selectedAddress) {
      Alert.alert('Address required', 'Add a delivery address to continue.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add address',
          onPress: () => navigation.navigate('AddAddress'),
        },
      ]);
      return;
    }

    const result = await placeOrder(specialInstructions);
    if (!result) {
      return;
    }

    navigation.navigate('OrderConfirmation', {
      orderId: result.orderId,
      estimatedDelivery: result.estimatedDelivery,
    });
  };

  if (status === 'loading' && items.length === 0) {
    return <LoadingState message="Loading cart..." />;
  }

  if (status === 'error' && items.length === 0) {
    return (
      <ErrorState
        message={error?.message ?? 'Unable to load cart.'}
        onRetry={refresh}
      />
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <CartPageHeader
          title="Your Cart"
          onBackPress={() => setActiveTab('Home')}
        />
      </View>

      {items.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <EmptyState
            title="Your cart is empty"
            description="Add dishes from Home to start an order."
          />
        </ScrollView>
      ) : (
        <View style={styles.body}>
          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <CartDeliveryAddress
              label={
                selectedAddress?.label === 'Current'
                  ? 'Current location'
                  : selectedAddress?.label ?? 'Address'
              }
              address={
                selectedAddress?.addressLine ??
                'Add a delivery address to continue'
              }
              onChangePress={() =>
                navigation.navigate('SavedAddresses', { selectMode: true })
              }
            />

            <View style={styles.items}>
              {items.map(item => (
                <CartItemCard
                  key={item.lineId}
                  item={item}
                  onIncrease={() =>
                    updateQuantity(item.lineId, item.quantity + 1)
                  }
                  onDecrease={() =>
                    updateQuantity(item.lineId, item.quantity - 1)
                  }
                />
              ))}
            </View>

            <View style={styles.instructionsCard}>
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                ✎ Any special instructions for the restaurant...
              </AppText>
              <TextInput
                value={specialInstructions}
                onChangeText={setSpecialInstructions}
                placeholder="E.g., Extra spicy, no onions..."
                placeholderTextColor={colors.textTertiary}
                multiline
                style={styles.instructionsInput}
              />
            </View>

            <CartCouponsSection
              coupons={coupons}
              selectedCouponId={selectedCouponId}
              onSelectCoupon={coupon => {
                void selectCoupon(coupon);
              }}
              onViewAll={() => navigation.navigate('Offers')}
            />

            <CartPaymentSummary summary={checkoutSummary} />

            <CartPaymentMethodSelector
              selectedMethodId={paymentMethodId}
              enabledMethodIds={enabledPaymentMethodIds}
              onSelect={setPaymentMethodId}
            />
          </ScrollView>

          <CartPaymentFooter
            selectedMethodId={paymentMethodId}
            enabledMethodIds={enabledPaymentMethodIds}
            totalAmount={checkoutSummary.finalTotal}
            loading={isPlacing || isMutating}
            onSelectMethod={setPaymentMethodId}
            onPayPress={() => {
              void handlePay();
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  body: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  flexGrow: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  items: {
    gap: spacing.md,
  },
  instructionsCard: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  instructionsInput: {
    ...typography.bodyMedium,
    minHeight: 72,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceMuted,
    textAlignVertical: 'top',
  },
});
