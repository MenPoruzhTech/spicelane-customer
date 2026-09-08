import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useSavedAddresses } from '@/features/addresses/hooks/useSavedAddresses';
import type { ApiError } from '@/types';
import type { CartCheckoutSummary, CartLineItem } from '../types/cart';
import type { CartCoupon } from '../constants/mockCoupons';
import { MOCK_CART_COUPONS } from '../constants/mockCoupons';
import {
  applyCartCoupon,
  removeCartCoupon,
} from '../services/cartApi';
import {
  createIdempotencyKey,
  createOrder,
  fetchPaymentMethods,
  previewCheckout,
  startOrderPayment,
  type ServerPaymentMethod,
} from '../services/checkoutApi';
import { mapCheckoutPricingToSummary } from '../mappers/cartMappers';
import { useCart } from '../context/CartContext';
import { useDeliveryAddressSelection } from '@/features/addresses/context/DeliveryAddressContext';
import type { AddCartItemInput } from '../types/cart';
import type { UpsellItem } from '../constants/mockUpsell';

export interface PlaceOrderResult {
  orderId: string;
  estimatedDelivery: string;
}

export function mapUpsellToCartInput(item: UpsellItem): AddCartItemInput {
  return {
    dishId: item.id,
    name: item.name,
    description: item.name,
    image: item.image,
    diet: 'veg',
    portionId: 'standard',
    portionLabel: 'Standard',
    addonIds: [],
    addonLabels: [],
    unitPrice: item.price,
    quantity: 1,
  };
}

export function useCartCheckout(items: CartLineItem[]) {
  const { summary, couponCode, applyServerCart, refresh } = useCart();
  const { selectedAddressId, setSelectedAddressId } =
    useDeliveryAddressSelection();
  const { addresses } = useSavedAddresses();
  const [paymentMethod, setPaymentMethod] =
    useState<ServerPaymentMethod>('UPI');
  const [enabledMethods, setEnabledMethods] = useState<ServerPaymentMethod[]>([
    'UPI',
  ]);
  const [methodReasons, setMethodReasons] = useState<Record<string, string>>(
    {},
  );
  const [checkoutSummary, setCheckoutSummary] = useState<CartCheckoutSummary>({
    ...summary,
    finalTotal: summary.grandTotal,
  });
  const [isPlacing, setIsPlacing] = useState(false);
  const [isRefreshingPreview, setIsRefreshingPreview] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const selectedAddressIdRef = useRef(selectedAddressId);
  selectedAddressIdRef.current = selectedAddressId;

  const selectedAddress = useMemo(
    () => addresses.find(a => a.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId],
  );

  useEffect(() => {
    if (addresses.length === 0) {
      return;
    }
    const preferred =
      addresses.find(a => a.isDefault)?.id ?? addresses[0]?.id ?? null;
    const current = selectedAddressIdRef.current;
    const stillValid =
      current != null && addresses.some(a => a.id === current);
    if (!stillValid && preferred) {
      setSelectedAddressId(preferred);
    }
  }, [addresses, setSelectedAddressId]);

  const loadMeta = useCallback(async () => {
    const methodsResult = await fetchPaymentMethods();

    if (methodsResult.success) {
      const enabled = methodsResult.data.methods
        .filter(m => m.enabled && (m.method === 'UPI' || m.method === 'COD'))
        .map(m => m.method as ServerPaymentMethod);
      const reasons: Record<string, string> = {};
      methodsResult.data.methods.forEach(m => {
        if (m.reason) {
          reasons[m.method] = m.reason;
        }
      });
      setMethodReasons(reasons);
      setEnabledMethods(enabled.length > 0 ? enabled : ['UPI']);
      setPaymentMethod(prev =>
        enabled.includes(prev) ? prev : (enabled[0] ?? 'UPI'),
      );
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    setCheckoutSummary(current => ({
      ...summary,
      taxes: current.taxes,
      finalTotal: summary.grandTotal,
    }));
  }, [summary]);

  useEffect(() => {
    if (!selectedAddressId || itemCount === 0) {
      return;
    }

    let cancelled = false;
    setIsRefreshingPreview(true);

    (async () => {
      const result = await previewCheckout({
        addressId: selectedAddressId,
        paymentMethod,
        couponCode: couponCode ?? undefined,
      });
      if (cancelled) {
        return;
      }
      setIsRefreshingPreview(false);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setError(null);
      setCheckoutSummary(
        mapCheckoutPricingToSummary(result.data.pricing, itemCount),
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedAddressId, paymentMethod, couponCode, itemCount]);

  const selectCoupon = useCallback(
    async (coupon: CartCoupon) => {
      setError(null);
      if (couponCode === coupon.code) {
        const result = await removeCartCoupon();
        if (!result.success) {
          setError(result.error);
          Alert.alert('Coupon', result.error.message);
          return;
        }
        applyServerCart(result.data);
        return;
      }

      const result = await applyCartCoupon(coupon.code);
      if (!result.success) {
        setError(result.error);
        Alert.alert('Coupon', result.error.message);
        return;
      }
      applyServerCart(result.data);
    },
    [applyServerCart, couponCode],
  );

  const placeOrder = useCallback(
    async (specialInstructions: string): Promise<PlaceOrderResult | null> => {
      if (!selectedAddressId) {
        Alert.alert('Address required', 'Add a delivery address to continue.');
        return null;
      }

      if (!enabledMethods.includes(paymentMethod)) {
        Alert.alert(
          'Payment method unavailable',
          methodReasons[paymentMethod] ??
            'Choose another payment method.',
        );
        return null;
      }

      setIsPlacing(true);
      setError(null);

      const preview = await previewCheckout({
        addressId: selectedAddressId,
        paymentMethod,
        couponCode: couponCode ?? undefined,
      });

      if (!preview.success) {
        setIsPlacing(false);
        setError(preview.error);
        Alert.alert('Checkout', preview.error.message);
        return null;
      }

      const orderResult = await createOrder(
        {
          addressId: selectedAddressId,
          paymentMethod,
          couponCode: couponCode ?? undefined,
          specialInstructions: specialInstructions.trim() || undefined,
        },
        createIdempotencyKey(),
      );

      if (!orderResult.success) {
        setIsPlacing(false);
        setError(orderResult.error);
        Alert.alert('Order failed', orderResult.error.message);
        return null;
      }

      const orderId =
        orderResult.data.order.orderNumber ?? orderResult.data.order.id;

      if (paymentMethod === 'UPI' || paymentMethod === 'ONLINE') {
        const payResult = await startOrderPayment(orderResult.data.order.id);
        if (payResult.success) {
          const url = payResult.data.gateway?.paymentUrl;
          if (url) {
            Linking.openURL(url).catch(() => undefined);
          }
        }
      }

      await refresh();
      setIsPlacing(false);

      return {
        orderId,
        estimatedDelivery: '25-35 mins',
      };
    },
    [
      couponCode,
      enabledMethods,
      methodReasons,
      paymentMethod,
      refresh,
      selectedAddressId,
    ],
  );

  const paymentMethodId =
    paymentMethod === 'COD' ? ('cod' as const) : ('upi' as const);

  const setPaymentMethodId = (id: 'cod' | 'upi') => {
    const next: ServerPaymentMethod = id === 'cod' ? 'COD' : 'UPI';
    if (!enabledMethods.includes(next)) {
      Alert.alert(
        'Not available',
        methodReasons[next] ?? 'This payment method is not available.',
      );
      return;
    }
    setPaymentMethod(next);
  };

  return {
    coupons: MOCK_CART_COUPONS,
    selectedCouponId: couponCode
      ? MOCK_CART_COUPONS.find(c => c.code === couponCode)?.id
      : undefined,
    paymentMethodId,
    enabledPaymentMethodIds: enabledMethods.map(m =>
      m === 'COD' ? ('cod' as const) : ('upi' as const),
    ),
    checkoutSummary,
    selectedAddress,
    addresses,
    setSelectedAddressId,
    selectCoupon,
    setPaymentMethodId,
    placeOrder,
    isPlacing,
    isRefreshingPreview,
    error,
    reloadMeta: loadMeta,
  };
}
