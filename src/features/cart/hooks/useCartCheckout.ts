import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useSavedAddresses } from '@/features/addresses/hooks/useSavedAddresses';
import { persistLocalCurrentForCheckout } from '@/features/addresses/services/localCheckoutAddressService';
import { fetchOffers } from '@/features/catalog/services/catalogApi';
import type { ApiError } from '@/types';
import type { CartCheckoutSummary, CartLineItem } from '../types/cart';
import {
  KNOWN_CART_COUPONS,
  mapPromotionsToCartCoupons,
  type CartCoupon,
} from '../constants/coupons';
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
import type { UpsellItem } from '../types/upsell';
import type { SavedAddress } from '@/features/addresses/types/address';
import {
  buildOrderSpecialInstructions,
  clearCartLineExtras,
} from '../utils/cartLineExtras';
import type { ApiCreateOrderResult } from '../types/api';

export interface PlaceOrderResult {
  orderId: string;
  estimatedDelivery: string;
}

function resolveCreatedOrder(data: ApiCreateOrderResult): {
  id: string;
  orderNumber?: string;
  estimatedDeliveryTime?: string | null;
} {
  if (data.order?.id) {
    return {
      id: data.order.id,
      orderNumber: data.order.orderNumber,
      estimatedDeliveryTime: data.order.estimatedDeliveryTime,
    };
  }
  return {
    id: data.id,
    orderNumber: data.orderNumber,
    estimatedDeliveryTime: data.estimatedDeliveryTime,
  };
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

function toDisplayAddressFromLocal(
  location: NonNullable<
    ReturnType<typeof useDeliveryAddressSelection>['localCurrentLocation']
  >,
): SavedAddress {
  return {
    id: '__local_current__',
    label: 'Current',
    addressLine: location.formattedAddress,
    addressLine1: location.addressLine1,
    addressLine2: location.addressLine2,
    city: location.city,
    state: location.state,
    postalCode: location.postalCode,
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

export function useCartCheckout(items: CartLineItem[]) {
  const { summary, couponCode, applyServerCart, refresh } = useCart();
  const {
    selectedAddressId,
    setSelectedAddressId,
    preferLocalCurrent,
    localCurrentLocation,
    localCheckoutAddressId,
    setLocalCheckoutAddressId,
  } = useDeliveryAddressSelection();
  const { addresses, refresh: refreshAddresses } = useSavedAddresses();
  const [paymentMethod, setPaymentMethod] =
    useState<ServerPaymentMethod>('UPI');
  const [enabledMethods, setEnabledMethods] = useState<ServerPaymentMethod[]>([
    'UPI',
  ]);
  const [methodReasons, setMethodReasons] = useState<Record<string, string>>(
    {},
  );
  const [coupons, setCoupons] = useState<CartCoupon[]>(KNOWN_CART_COUPONS);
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
  const preferLocalRef = useRef(preferLocalCurrent);
  preferLocalRef.current = preferLocalCurrent;
  const localCheckoutAddressIdRef = useRef(localCheckoutAddressId);
  localCheckoutAddressIdRef.current = localCheckoutAddressId;

  const selectedAddress = useMemo((): SavedAddress | null => {
    if (preferLocalCurrent && localCurrentLocation) {
      return toDisplayAddressFromLocal(localCurrentLocation);
    }
    return addresses.find(a => a.id === selectedAddressId) ?? null;
  }, [
    preferLocalCurrent,
    localCurrentLocation,
    addresses,
    selectedAddressId,
  ]);

  useEffect(() => {
    if (preferLocalRef.current) {
      return;
    }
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

  /** Preview never creates addresses — only uses an already-known server id. */
  const getPreviewAddressId = useCallback((): string | null => {
    if (preferLocalCurrent && localCurrentLocation) {
      return localCheckoutAddressIdRef.current;
    }
    return selectedAddressId;
  }, [preferLocalCurrent, localCurrentLocation, selectedAddressId]);

  /** Place-order only: create/reuse one server address for session GPS. */
  const ensurePlaceOrderAddressId = useCallback(async (): Promise<
    string | null
  > => {
    if (preferLocalCurrent && localCurrentLocation) {
      if (localCheckoutAddressIdRef.current) {
        return localCheckoutAddressIdRef.current;
      }
      const created = await persistLocalCurrentForCheckout(localCurrentLocation);
      if (!created.success) {
        setError(created.error);
        Alert.alert('Address', created.error.message);
        return null;
      }
      setLocalCheckoutAddressId(created.data.id);
      void refreshAddresses({ silent: true });
      return created.data.id;
    }
    return selectedAddressId;
  }, [
    preferLocalCurrent,
    localCurrentLocation,
    setLocalCheckoutAddressId,
    refreshAddresses,
    selectedAddressId,
  ]);

  const loadMeta = useCallback(async () => {
    const [methodsResult, offersResult] = await Promise.all([
      fetchPaymentMethods(),
      fetchOffers(20),
    ]);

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

    if (offersResult.success) {
      const mapped = mapPromotionsToCartCoupons(offersResult.data);
      setCoupons(mapped.length > 0 ? mapped : KNOWN_CART_COUPONS);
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
    const addressId = getPreviewAddressId();
    if (!addressId || itemCount === 0) {
      setIsRefreshingPreview(false);
      return;
    }

    let cancelled = false;
    setIsRefreshingPreview(true);

    (async () => {
      const result = await previewCheckout({
        addressId,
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
  }, [getPreviewAddressId, paymentMethod, couponCode, itemCount]);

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
      const addressId = await ensurePlaceOrderAddressId();
      if (!addressId) {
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
        addressId,
        paymentMethod,
        couponCode: couponCode ?? undefined,
      });

      if (!preview.success) {
        setIsPlacing(false);
        setError(preview.error);
        Alert.alert('Checkout', preview.error.message);
        return null;
      }

      const orderNotes = buildOrderSpecialInstructions(
        specialInstructions,
        items,
      );

      const orderResult = await createOrder(
        {
          addressId,
          paymentMethod,
          couponCode: couponCode ?? undefined,
          specialInstructions: orderNotes,
        },
        createIdempotencyKey(),
      );

      if (!orderResult.success) {
        setIsPlacing(false);
        setError(orderResult.error);
        Alert.alert('Order failed', orderResult.error.message);
        return null;
      }

      const created = resolveCreatedOrder(orderResult.data);
      const orderId = created.orderNumber ?? created.id;

      if (paymentMethod === 'UPI' || paymentMethod === 'ONLINE') {
        const payResult = await startOrderPayment(created.id);
        if (payResult.success) {
          const url = payResult.data.gateway?.paymentUrl;
          if (url) {
            Linking.openURL(url).catch(() => undefined);
          }
        }
      }

      await refresh();
      clearCartLineExtras();
      setIsPlacing(false);

      return {
        orderId,
        estimatedDelivery: created.estimatedDeliveryTime ?? '25–35 mins',
      };
    },
    [
      couponCode,
      enabledMethods,
      items,
      methodReasons,
      paymentMethod,
      refresh,
      ensurePlaceOrderAddressId,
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
    coupons,
    selectedCouponId: couponCode
      ? coupons.find(c => c.code === couponCode)?.id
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
