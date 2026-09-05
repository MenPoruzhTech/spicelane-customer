import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CartPageHeader } from '@/components/layout/CartPageHeader';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { CartCouponsSection } from '../components/CartCouponsSection';
import { CartDeliveryAddress } from '../components/CartDeliveryAddress';
import { CartItemCard } from '../components/CartItemCard';
import { CartPaymentFooter } from '../components/CartPaymentFooter';
import { CartPaymentMethodSelector } from '../components/CartPaymentMethodSelector';
import { CartPaymentSummary } from '../components/CartPaymentSummary';
import { CartUpsellSection } from '../components/CartUpsellSection';
import { DEFAULT_DELIVERY_ADDRESS } from '../constants/deliveryAddress';
import { MOCK_UPSELL_ITEMS } from '../constants/mockUpsell';
import { useCart } from '../context/CartContext';
import {
  mapUpsellToCartInput,
  useCartCheckout,
} from '../hooks/useCartCheckout';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing, typography } from '@/design-system';

export function CartScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { setActiveTab } = useMainTabsNavigation();
  const { items, updateQuantity, addItem, clearCart } = useCart();
  const [specialInstructions, setSpecialInstructions] = useState('');
  const {
    coupons,
    selectedCouponId,
    paymentMethodId,
    checkoutSummary,
    selectCoupon,
    setPaymentMethodId,
    placeOrder,
  } = useCartCheckout(items);

  const handlePay = () => {
    const result = placeOrder();
    clearCart();
    navigation.navigate('OrderConfirmation', {
      orderId: result.orderId,
      estimatedDelivery: result.estimatedDelivery,
    });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <CartPageHeader
          title="Your Cart"
          onBackPress={() => setActiveTab('Home')}
        />
      </View>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add dishes from Home to start an order."
        />
      ) : (
        <View style={styles.body}>
          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <CartDeliveryAddress
              label={DEFAULT_DELIVERY_ADDRESS.label}
              address={DEFAULT_DELIVERY_ADDRESS.address}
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
              onSelectCoupon={selectCoupon}
            />

            <CartUpsellSection
              items={MOCK_UPSELL_ITEMS}
              onAddItem={item => addItem(mapUpsellToCartInput(item))}
            />

            <CartPaymentSummary summary={checkoutSummary} />

            <CartPaymentMethodSelector
              selectedMethodId={paymentMethodId}
              onSelect={setPaymentMethodId}
            />
          </ScrollView>

          <CartPaymentFooter
            selectedMethodId={paymentMethodId}
            totalAmount={checkoutSummary.finalTotal}
            onSelectMethod={setPaymentMethodId}
            onPayPress={handlePay}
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
