import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { showModal } from '@/services/feedback/feedbackBus';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CartPageHeader } from '@/components/layout/CartPageHeader';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useStaleRefreshWhenActive } from '@/hooks/useStaleRefreshWhenActive';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { CartDeliveryAddress } from '../components/CartDeliveryAddress';
import { CartItemCard } from '../components/CartItemCard';
import { CartPaymentFooter } from '../components/CartPaymentFooter';
import { CartPaymentMethodSelector } from '../components/CartPaymentMethodSelector';
import { CartPaymentSummary } from '../components/CartPaymentSummary';
import { CartTtlBanner } from '../components/CartTtlBanner';
import { useCart } from '../context/CartContext';
import { useCartCheckout } from '../hooks/useCartCheckout';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing, typography } from '@/design-system';

export function CartScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { activeTab, setActiveTab, requestTabRevalidate } =
    useMainTabsNavigation();
  const {
    items,
    updateQuantity,
    status,
    error,
    refresh,
    isMutating,
    warnings,
    cartTtlHours,
    restaurantIsOpen,
    hasUnavailableItems,
  } = useCart();
  const [specialInstructions, setSpecialInstructions] = useState('');
  const {
    paymentMethodId,
    enabledPaymentMethodIds,
    paymentMethodReasons,
    checkoutSummary,
    selectedAddress,
    setPaymentMethodId,
    placeOrder,
    isPlacing,
    reloadMeta,
    isOutsideDeliveryRadius,
    deliveryRadiusError,
  } = useCartCheckout(items);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(async () => {
      await Promise.all([refresh(), reloadMeta()]);
    }, [refresh, reloadMeta]),
  );

  useStaleRefreshWhenActive(
    activeTab === 'Cart',
    useCallback(async () => {
      await Promise.all([refresh(), reloadMeta()]);
    }, [refresh, reloadMeta]),
  );

  const checkoutBlocked =
    hasUnavailableItems ||
    restaurantIsOpen === false ||
    isOutsideDeliveryRadius ||
    Boolean(deliveryRadiusError);

  const disabledFooterMessage = !selectedAddress
    ? 'Select delivery address'
    : restaurantIsOpen === false
      ? 'Restaurant is closed'
      : hasUnavailableItems
        ? 'Items unavailable'
        : isOutsideDeliveryRadius
          ? deliveryRadiusError ?? 'Address outside delivery area'
          : undefined;

  const handlePay = async () => {
    if (!selectedAddress) {
      showModal({
        title: 'Address required',
        message: 'Add a delivery address to continue.',
        variant: 'info',
        actions: [
          { label: 'Cancel', style: 'cancel' },
          {
            label: 'Add address',
            style: 'primary',
            onPress: () => navigation.navigate('AddAddress'),
          },
        ],
      });
      return;
    }

    const result = await placeOrder(specialInstructions);
    if (!result) {
      return;
    }

    requestTabRevalidate();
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
              isUnserviceable={isOutsideDeliveryRadius}
              unserviceableReason={deliveryRadiusError ?? undefined}
              onChangePress={() =>
                navigation.navigate('SavedAddresses', { selectMode: true })
              }
            />

            <CartTtlBanner cartTtlHours={cartTtlHours} />

            {deliveryRadiusError ? (
              <View style={styles.errorBanner}>
                <AppIcon name="alertCircle" color={colors.error} size={20} />
                <View style={styles.errorBannerContent}>
                  <AppText variant="labelMedium" color={colors.error}>
                    Outside Delivery Area
                  </AppText>
                  <AppText variant="bodySmall" color={colors.textSecondary}>
                    {deliveryRadiusError}
                  </AppText>
                </View>
              </View>
            ) : null}

            {restaurantIsOpen === false ? (
              <View style={styles.warningBanner}>
                <AppText variant="bodyMedium" color={colors.error}>
                  This restaurant is closed right now.
                </AppText>
              </View>
            ) : null}

            {warnings.length > 0 ? (
              <View style={styles.warningBanner}>
                {warnings.map(warning => (
                  <AppText
                    key={warning}
                    variant="bodySmall"
                    color={colors.textSecondary}
                  >
                    {warning}
                  </AppText>
                ))}
              </View>
            ) : null}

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

            <CartPaymentSummary
              summary={checkoutSummary}
              isUnserviceable={isOutsideDeliveryRadius}
            />

            <CartPaymentMethodSelector
              selectedMethodId={paymentMethodId}
              enabledMethodIds={enabledPaymentMethodIds}
              methodReasons={paymentMethodReasons}
              onSelect={setPaymentMethodId}
            />
          </ScrollView>

          <CartPaymentFooter
            selectedMethodId={paymentMethodId}
            enabledMethodIds={enabledPaymentMethodIds}
            totalAmount={checkoutSummary.finalTotal}
            loading={isPlacing || isMutating}
            disabled={checkoutBlocked}
            disabledMessage={disabledFooterMessage}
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
  warningBanner: {
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FDE8E8',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.error,
    padding: spacing.md,
    gap: spacing.sm,
  },
  errorBannerContent: {
    flex: 1,
    gap: 2,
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
