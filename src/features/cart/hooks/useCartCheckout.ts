import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { showToast } from '@/services/feedback/feedbackBus';
import { useSavedAddresses } from '@/features/addresses/hooks/useSavedAddresses';
import { persistLocalCurrentForCheckout } from '@/features/addresses/services/localCheckoutAddressService';
import { checkServiceability } from '@/features/addresses/services/serviceabilityApi';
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
  mapCartSummaryToCheckoutSummary,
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
import { formatOutsideRadiusMessage } from '@/features/addresses/utils/deliveryRadiusMessage';
import type { PaymentMethodId } from '../constants/paymentMethods';

/** Prefer server copy; fall back to details.maxDeliveryDistanceKm (never hardcode 50). */
function deliveryRadiusMessageFromError(error: ApiError): string {
  const message = String(error.message ?? '').trim();
  if (message.toLowerCase().includes('delivery radius')) {
    return message;
  }

  return formatOutsideRadiusMessage(
    Number(error.details?.maxDeliveryDistanceKm),
  );
}

function isDeliveryRadiusError(error: ApiError): boolean {
  const serverCode = String(error.details?.serverCode ?? '').toUpperCase();
  const msg = String(error.message ?? '').toLowerCase();
  return (
    serverCode === 'OUTSIDE_DELIVERY_RADIUS' ||
    msg.includes('delivery radius') ||
    msg.includes('outside our delivery area')
  );
}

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

const emptyCheckoutSummary: CartCheckoutSummary = {
  itemCount: 0,
  itemTotal: 0,
  discount: 0,
  deliveryFee: 0,
  taxes: 0,
  tip: 0,
  grandTotal: 0,
  finalTotal: 0,
  hasDeliveryAddress: false,
};

export function useCartCheckout(items: CartLineItem[]) {
  const { summary: cartSummary, refresh, applyServerCart, restaurantIsOpen } = useCart();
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
  /** Authoritative server pricing: cart API immediately, enriched with distance fee/tax when preview returns. */
  const [checkoutSummary, setCheckoutSummary] =
    useState<CartCheckoutSummary>(() =>
      mapCartSummaryToCheckoutSummary(cartSummary, false),
    );
  const [isPlacing, setIsPlacing] = useState(false);
  const [isRefreshingPreview, setIsRefreshingPreview] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [deliveryRadiusError, setDeliveryRadiusError] = useState<string | null>(null);
  const [isOutsideDeliveryRadius, setIsOutsideDeliveryRadius] = useState(false);
  /** From /serviceability — used to gate cart when preview has no address id yet. */
  const [maxDeliveryDistanceKm, setMaxDeliveryDistanceKm] = useState<
    number | null
  >(null);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const cartLinesKey = items
    .map(item => `${item.lineId}:${item.quantity}`)
    .join('|');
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
        showToast({
          title: 'Address',
          message: created.error.message,
          variant: 'error',
        });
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

  // Authoritative radius gate from GET /customer/v1/serviceability.
  useEffect(() => {
    if (itemCount === 0) {
      setIsOutsideDeliveryRadius(false);
      setDeliveryRadiusError(null);
      setMaxDeliveryDistanceKm(null);
      return;
    }

    const lat =
      selectedAddress?.latitude != null
        ? Number(selectedAddress.latitude)
        : null;
    const lng =
      selectedAddress?.longitude != null
        ? Number(selectedAddress.longitude)
        : null;
    const hasCoords =
      lat != null &&
      lng != null &&
      Number.isFinite(lat) &&
      Number.isFinite(lng);
    const addressId =
      !preferLocalCurrent && selectedAddressId
        ? selectedAddressId
        : undefined;

    if (!hasCoords && !addressId) {
      return;
    }

    let cancelled = false;
    (async () => {
      const result = await checkServiceability({
        latitude: hasCoords ? lat : undefined,
        longitude: hasCoords ? lng : undefined,
        addressId,
        restaurantId: environment.restaurantId || undefined,
      });
      if (cancelled) {
        return;
      }
      if (!result.success) {
        return;
      }

      const maxKm = Number(result.data.maxDeliveryDistanceKm);
      const resolvedMax =
        Number.isFinite(maxKm) && maxKm > 0 ? maxKm : null;
      setMaxDeliveryDistanceKm(resolvedMax);

      if (result.data.isServiceable === false) {
        const msg =
          result.data.message?.trim() ||
          formatOutsideRadiusMessage(resolvedMax);
        setIsOutsideDeliveryRadius(true);
        setDeliveryRadiusError(msg);
        setCheckoutSummary(prev => ({
          ...prev,
          isServiceable: false,
        }));
        return;
      }

      setIsOutsideDeliveryRadius(false);
      setDeliveryRadiusError(null);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    itemCount,
    preferLocalCurrent,
    selectedAddressId,
    selectedAddress?.latitude,
    selectedAddress?.longitude,
  ]);

  useEffect(() => {
    if (itemCount === 0) {
      setIsRefreshingPreview(false);
      setIsOutsideDeliveryRadius(false);
      setDeliveryRadiusError(null);
      setCheckoutSummary(emptyCheckoutSummary);
      return;
    }

    let cancelled = false;
    setIsRefreshingPreview(true);

    (async () => {
      // Current GPS had no server address id → preview never ran → no radius gate.
      // Persist/reuse nearby address so checkout/preview can enforce server max km.
      let addressId = getPreviewAddressId();
      if (
        !addressId &&
        preferLocalCurrent &&
        localCurrentLocation
      ) {
        const created =
          await persistLocalCurrentForCheckout(localCurrentLocation);
        if (cancelled) {
          return;
        }
        if (created.success) {
          setLocalCheckoutAddressId(created.data.id);
          addressId = created.data.id;
        }
      }

      if (!addressId) {
        setIsRefreshingPreview(false);
        setCheckoutSummary(
          mapCartSummaryToCheckoutSummary(cartSummary, false),
        );
        return;
      }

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
        if (isDeliveryRadiusError(result.error)) {
          const maxKm = Number(result.error.details?.maxDeliveryDistanceKm);
          if (Number.isFinite(maxKm) && maxKm > 0) {
            setMaxDeliveryDistanceKm(maxKm);
          }
          setIsOutsideDeliveryRadius(true);
          setDeliveryRadiusError(
            deliveryRadiusMessageFromError(result.error),
          );
          setCheckoutSummary({
            ...mapCartSummaryToCheckoutSummary(cartSummary, true),
            isServiceable: false,
          });
        } else {
          setCheckoutSummary(
            mapCartSummaryToCheckoutSummary(cartSummary, false),
          );
        }
        return;
      }

      const distance =
        result.data.pricing.distanceKm != null
          ? Number(result.data.pricing.distanceKm)
          : null;
      // Gate with server max from serviceability / prior radius error — never 50.
      if (
        distance != null &&
        Number.isFinite(distance) &&
        maxDeliveryDistanceKm != null &&
        distance > maxDeliveryDistanceKm
      ) {
        const radiusMsg = formatOutsideRadiusMessage(maxDeliveryDistanceKm);
        setIsOutsideDeliveryRadius(true);
        setDeliveryRadiusError(radiusMsg);
        setError(null);
        setCheckoutSummary({
          ...mapCheckoutPricingToSummary(result.data.pricing, itemCount),
          isServiceable: false,
        });
        return;
      }

      setError(null);
      // Preview success means server allowed this address; clear radius block.
      // Serviceability effect re-applies if it later reports outside.
      setIsOutsideDeliveryRadius(false);
      setDeliveryRadiusError(null);
      setCheckoutSummary(
        mapCheckoutPricingToSummary(result.data.pricing, itemCount),
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [
    getPreviewAddressId,
    paymentMethod,
    itemCount,
    cartLinesKey,
    cartSummary,
    maxDeliveryDistanceKm,
    preferLocalCurrent,
    localCurrentLocation,
    setLocalCheckoutAddressId,
  ]);

  const placeOrder = useCallback(
    async (specialInstructions: string): Promise<PlaceOrderResult | null> => {
      logger.info('checkout: placeOrder start', { paymentMethod });

      const addressId = await ensurePlaceOrderAddressId();
      if (!addressId) {
        logger.warn('checkout: missing address');
        showToast({
          title: 'Address required',
          message: 'Add a delivery address to continue.',
          variant: 'warning',
        });
        return null;
      }

      if (!enabledMethods.includes(paymentMethod)) {
        logger.warn('checkout: payment method disabled', {
          paymentMethod,
          enabledMethods,
        });
        showToast({
          title: 'Payment method unavailable',
          message:
            methodReasons[paymentMethod] ?? 'Choose another payment method.',
          variant: 'warning',
        });
        return null;
      }

      if (restaurantIsOpen === false) {
        showToast({
          title: 'Restaurant closed',
          message: 'This restaurant is closed right now. Try again later.',
          variant: 'warning',
        });
        return null;
      }

      if (isOutsideDeliveryRadius || deliveryRadiusError) {
        showToast({
          title: 'Outside delivery area',
          message:
            deliveryRadiusError ??
            'This address is outside our delivery area. Choose another address.',
          variant: 'warning',
        });
        return null;
      }

      const unavailable = items.filter(item => item.available === false);
      if (unavailable.length > 0) {
        showToast({
          title: 'Items unavailable',
          message: unavailable
            .map(item => `${item.name} is out of stock`)
            .join('\n'),
          variant: 'warning',
        });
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
        showToast({
          title: 'Cart',
          message: validation.error.message,
          variant: 'error',
        });
        return null;
      }

      applyServerCart(validation.data.cart);
      if (!validation.data.valid) {
        setIsPlacing(false);
        const message = formatCartValidationIssues(validation.data.issues);
        logger.warn('checkout: cart invalid', {
          issues: validation.data.issues,
        });
        showToast({
          title: 'Cart needs attention',
          message,
          variant: 'warning',
        });
        return null;
      }

      const preview = await previewCheckout({
        addressId,
        paymentMethod,
      });

      if (!preview.success) {
        setIsPlacing(false);
        setError(preview.error);
        const radiusMsg = isDeliveryRadiusError(preview.error)
          ? deliveryRadiusMessageFromError(preview.error)
          : preview.error.message;
        if (isDeliveryRadiusError(preview.error)) {
          setIsOutsideDeliveryRadius(true);
          setDeliveryRadiusError(radiusMsg);
        }
        logger.warn('checkout: preview failed', {
          code: preview.error.code,
          message: preview.error.message,
        });
        showToast({
          title: isDeliveryRadiusError(preview.error)
            ? 'Delivery Area'
            : 'Checkout',
          message: radiusMsg,
          variant: 'error',
        });
        return null;
      }

      const placeDistance =
        preview.data.pricing.distanceKm != null
          ? Number(preview.data.pricing.distanceKm)
          : null;
      if (
        placeDistance != null &&
        Number.isFinite(placeDistance) &&
        maxDeliveryDistanceKm != null &&
        placeDistance > maxDeliveryDistanceKm
      ) {
        setIsPlacing(false);
        const radiusMsg = formatOutsideRadiusMessage(maxDeliveryDistanceKm);
        setIsOutsideDeliveryRadius(true);
        setDeliveryRadiusError(radiusMsg);
        showToast({
          title: 'Delivery Area',
          message: radiusMsg,
          variant: 'warning',
        });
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
        showToast({
          title: 'Order failed',
          message: orderResult.error.message,
          variant: 'error',
        });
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
          const amountInr = parseMoney(orderResult.data.pricing?.total);

          logger.info('checkout: TEST fallback probe', {
            keyPresent: keyId.length > 0,
            keyPrefix: keyId ? keyId.slice(0, 10) : null,
            amountInr,
            pricingTotal: orderResult.data.pricing?.total ?? null,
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
            showToast({
              title: sdkResult.cancelled ? 'Payment cancelled' : 'Payment failed',
              message: sdkResult.cancelled
                ? 'Order placed but unpaid. Complete payment to continue.'
                : sdkResult.message,
              variant: sdkResult.cancelled ? 'warning' : 'error',
            });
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
              showToast({
                title: 'Payment',
                message,
                variant: settled.status === 'TIMEOUT' ? 'warning' : 'error',
              });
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
      deliveryRadiusError,
      enabledMethods,
      ensurePlaceOrderAddressId,
      isOutsideDeliveryRadius,
      items,
      maxDeliveryDistanceKm,
      methodReasons,
      paymentMethod,
      refresh,
      restaurantIsOpen,
    ],
  );

  const paymentMethodId =
    paymentMethod === 'COD' ? ('cod' as const) : ('upi' as const);

  const setPaymentMethodId = (id: 'cod' | 'upi') => {
    const next: ServerPaymentMethod = id === 'cod' ? 'COD' : 'UPI';
    if (!enabledMethods.includes(next)) {
      showToast({
        title: 'Not available',
        message: methodReasons[next] ?? 'This payment method is not available.',
        variant: 'warning',
      });
      return;
    }
    setPaymentMethod(next);
  };

  const paymentMethodReasons: Partial<Record<PaymentMethodId, string>> = {};
  if (methodReasons.COD) {
    paymentMethodReasons.cod = methodReasons.COD;
  }
  if (methodReasons.UPI) {
    paymentMethodReasons.upi = methodReasons.UPI;
  }

  return {
    paymentMethodId,
    enabledPaymentMethodIds: enabledMethods.map(m =>
      m === 'COD' ? ('cod' as const) : ('upi' as const),
    ),
    paymentMethodReasons,
    checkoutSummary,
    selectedAddress,
    addresses,
    setSelectedAddressId,
    setPaymentMethodId,
    placeOrder,
    isPlacing,
    isRefreshingPreview,
    error,
    isOutsideDeliveryRadius,
    deliveryRadiusError,
    reloadMeta: loadMeta,
  };
}
