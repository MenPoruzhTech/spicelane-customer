import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useSavedAddresses } from '@/features/addresses/hooks/useSavedAddresses';
import { persistLocalCurrentForCheckout } from '@/features/addresses/services/localCheckoutAddressService';
import { getOrder } from '@/features/orders/services/ordersApi';
import { parseMoney } from '@/features/catalog/mappers/menuMappers';
import { environment } from '@/config';
import { RAZORPAY_KEY_ID } from '@env';
import { logger } from '@/services/monitoring/logger';
import type { ApiError } from '@/types';
import type { CartCheckoutSummary, CartLineItem } from '../types/cart';
import {
  createIdempotencyKey,
  createOrder,
  fetchPaymentMethods,
  previewCheckout,
  startOrderPayment,
  type ServerPaymentMethod,
} from '../services/checkoutApi';
import {
  buildTestEnvPaymentCheckout,
  isRazorpayCheckout,
  pollOrderPaymentUntilSettled,
  resolvePaymentCheckout,
} from '../services/paymentFlow';
import { openRazorpayCheckout } from '../services/razorpayCheckout';
import {
  formatCartValidationIssues,
  mapCheckoutPricingToSummary,
} from '../mappers/cartMappers';
import { useCart } from '../context/CartContext';
import { useDeliveryAddressSelection } from '@/features/addresses/context/DeliveryAddressContext';
import type { AddCartItemInput } from '../types/cart';
import type { UpsellItem } from '../types/upsell';
import type { SavedAddress } from '@/features/addresses/types/address';
import {
  buildOrderSpecialInstructions,
  clearCartLineExtras,
} from '../utils/cartLineExtras';
import type { ApiCreateOrderResult, ApiPaymentCheckout } from '../types/api';
import { validateCart } from '../services/cartApi';

function checkoutLogSummary(checkout: ApiPaymentCheckout | undefined) {
  if (!checkout) {
    return { present: false as const };
  }
  return {
    present: true as const,
    provider: checkout.provider,
    orderId: checkout.orderId ?? null,
    amount: checkout.amount,
    currency: checkout.currency,
    hasKeyId: Boolean(checkout.keyId),
    testFallback: checkout.testFallback === true,
    isRazorpay: isRazorpayCheckout(checkout),
  };
}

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
  const { summary, refresh, applyServerCart, restaurantIsOpen } = useCart();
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
  }, [getPreviewAddressId, paymentMethod, itemCount]);

  const placeOrder = useCallback(
    async (specialInstructions: string): Promise<PlaceOrderResult | null> => {
      logger.info('checkout: placeOrder start', { paymentMethod });

      const addressId = await ensurePlaceOrderAddressId();
      if (!addressId) {
        logger.warn('checkout: missing address');
        Alert.alert('Address required', 'Add a delivery address to continue.');
        return null;
      }

      if (!enabledMethods.includes(paymentMethod)) {
        logger.warn('checkout: payment method disabled', {
          paymentMethod,
          enabledMethods,
        });
        Alert.alert(
          'Payment method unavailable',
          methodReasons[paymentMethod] ??
            'Choose another payment method.',
        );
        return null;
      }

      if (restaurantIsOpen === false) {
        Alert.alert(
          'Restaurant closed',
          'This restaurant is closed right now. Try again later.',
        );
        return null;
      }

      const unavailable = items.filter(item => item.available === false);
      if (unavailable.length > 0) {
        Alert.alert(
          'Items unavailable',
          unavailable.map(item => `${item.name} is out of stock`).join('\n'),
        );
        return null;
      }

      setIsPlacing(true);
      setError(null);

      const validation = await validateCart();
      if (!validation.success) {
        setIsPlacing(false);
        setError(validation.error);
        logger.warn('checkout: validateCart failed', {
          code: validation.error.code,
          message: validation.error.message,
        });
        Alert.alert('Cart', validation.error.message);
        return null;
      }

      applyServerCart(validation.data.cart);
      if (!validation.data.valid) {
        setIsPlacing(false);
        const message = formatCartValidationIssues(validation.data.issues);
        logger.warn('checkout: cart invalid', {
          issues: validation.data.issues,
        });
        Alert.alert('Cart needs attention', message);
        return null;
      }

      const preview = await previewCheckout({
        addressId,
        paymentMethod,
      });

      if (!preview.success) {
        setIsPlacing(false);
        setError(preview.error);
        logger.warn('checkout: preview failed', {
          code: preview.error.code,
          message: preview.error.message,
        });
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
          specialInstructions: orderNotes,
        },
        createIdempotencyKey(),
      );

      if (!orderResult.success) {
        setIsPlacing(false);
        setError(orderResult.error);
        logger.warn('checkout: createOrder failed', {
          code: orderResult.error.code,
          message: orderResult.error.message,
        });
        Alert.alert('Order failed', orderResult.error.message);
        return null;
      }

      const created = resolveCreatedOrder(orderResult.data);
      const orderId = created.orderNumber ?? created.id;
      const orderLookupId = created.id;

      logger.info('checkout: createOrder ok', {
        orderLookupId,
        orderId,
        paymentStatus: orderResult.data.paymentStatus ?? null,
        createCheckout: checkoutLogSummary(orderResult.data.paymentCheckout),
      });

      if (paymentMethod === 'UPI' || paymentMethod === 'ONLINE') {
        let checkout = resolvePaymentCheckout({
          createCheckout: orderResult.data.paymentCheckout,
        });

        // TEST PURPOSE ONLY: public RAZORPAY_KEY_ID from app .env when API
        // omits paymentCheckout. Prefer this BEFORE startPayment — dummy AWS
        // auto-marks PAID on startPayment and would skip the Checkout UI.
        // Never add KEY_SECRET. Remove before production.
        if (!isRazorpayCheckout(checkout)) {
          const keyId = (RAZORPAY_KEY_ID ?? environment.razorpayKeyId ?? '').trim();
          const amountInr =
            parseMoney(orderResult.data.pricing?.total) ||
            checkoutSummary.finalTotal ||
            0;

          logger.info('checkout: TEST fallback probe', {
            keyPresent: keyId.length > 0,
            keyPrefix: keyId ? keyId.slice(0, 10) : null,
            amountInr,
            pricingTotal: orderResult.data.pricing?.total ?? null,
            summaryTotal: checkoutSummary.finalTotal,
          });

          checkout = buildTestEnvPaymentCheckout({
            keyId,
            amountInr,
          });

          if (isRazorpayCheckout(checkout)) {
            logger.warn('checkout: TEST env Razorpay fallback in use', {
              amountInr,
              amountPaise: checkout.amount,
            });
          }
        }

        if (!isRazorpayCheckout(checkout)) {
          logger.info(
            'checkout: no razorpay checkout — calling startPayment',
            checkoutLogSummary(checkout),
          );
          const payResult = await startOrderPayment(orderLookupId);
          if (!payResult.success) {
            logger.warn('checkout: startPayment failed', {
              code: payResult.error.code,
              message: payResult.error.message,
            });
          } else {
            checkout = resolvePaymentCheckout({
              paymentCheckout: payResult.data.paymentCheckout,
            });
            logger.info('checkout: startPayment ok', {
              alreadyPaid: payResult.data.alreadyPaid ?? false,
              failed: payResult.data.failed ?? false,
              hasPaymentUrl: Boolean(payResult.data.gateway?.paymentUrl),
              paymentCheckout: checkoutLogSummary(checkout),
            });

            if (!isRazorpayCheckout(checkout)) {
              const url = payResult.data.gateway?.paymentUrl;
              if (url) {
                logger.info('checkout: opening dummy paymentUrl (not Razorpay)');
                Linking.openURL(url).catch(() => undefined);
              }
              if (payResult.data.alreadyPaid) {
                logger.info(
                  'checkout: alreadyPaid from gateway — skip Razorpay UI',
                );
                await refresh();
                clearCartLineExtras();
                setIsPlacing(false);
                return {
                  orderId,
                  estimatedDelivery:
                    created.estimatedDeliveryTime ?? '25–35 mins',
                };
              }
            }
          }
        }

        if (isRazorpayCheckout(checkout)) {
          logger.info('checkout: opening Razorpay Checkout', {
            orderId: checkout.orderId ?? null,
            amount: checkout.amount,
            currency: checkout.currency,
            testFallback: checkout.testFallback === true,
          });
          const sdkResult = await openRazorpayCheckout(checkout);
          if (!sdkResult.ok) {
            logger.warn('checkout: Razorpay SDK ended', {
              cancelled: sdkResult.cancelled,
              message: sdkResult.message,
            });
            setIsPlacing(false);
            Alert.alert(
              sdkResult.cancelled ? 'Payment cancelled' : 'Payment failed',
              sdkResult.cancelled
                ? 'Order placed but unpaid. Complete payment to continue.'
                : sdkResult.message,
            );
            return null;
          }

          if (checkout.testFallback) {
            // TEST PURPOSE ONLY: server is not Razorpay — skip PAID poll.
            logger.warn(
              'checkout: TEST fallback SDK success — skipping PAID poll (AWS not razorpay)',
            );
          } else {
            logger.info('checkout: Razorpay SDK success — polling PAID');
            const settled = await pollOrderPaymentUntilSettled({
              orderId: orderLookupId,
              startPayment: startOrderPayment,
              getOrder,
            });

            logger.info('checkout: poll settled', settled);
            if (settled.status !== 'PAID') {
              setIsPlacing(false);
              const message =
                settled.status === 'FAILED'
                  ? 'Payment failed. Please try again or choose another method.'
                  : settled.status === 'TIMEOUT'
                    ? 'Payment is still processing. Check Orders in a moment.'
                    : 'Could not confirm payment. Check Orders or try again.';
              Alert.alert('Payment', message);
              return null;
            }
          }
        } else {
          logger.warn(
            'checkout: Razorpay UI skipped — no paymentCheckout from server and no usable RAZORPAY_KEY_ID / amount',
            checkoutLogSummary(checkout),
          );
        }
      } else {
        logger.info('checkout: COD path — no Razorpay');
      }

      await refresh();
      clearCartLineExtras();
      setIsPlacing(false);
      logger.info('checkout: placeOrder complete', { orderId });

      return {
        orderId,
        estimatedDelivery: created.estimatedDeliveryTime ?? '25–35 mins',
      };
    },
    [
      applyServerCart,
      enabledMethods,
      items,
      methodReasons,
      paymentMethod,
      refresh,
      restaurantIsOpen,
      ensurePlaceOrderAddressId,
      checkoutSummary.finalTotal,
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
    paymentMethodId,
    enabledPaymentMethodIds: enabledMethods.map(m =>
      m === 'COD' ? ('cod' as const) : ('upi' as const),
    ),
    checkoutSummary,
    selectedAddress,
    addresses,
    setSelectedAddressId,
    setPaymentMethodId,
    placeOrder,
    isPlacing,
    isRefreshingPreview,
    error,
    reloadMeta: loadMeta,
  };
}
