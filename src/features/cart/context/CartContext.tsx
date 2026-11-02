import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import type { ApiError } from '@/types';
import type { AddCartItemInput, CartLineItem, CartSummary } from '../types/cart';
import type { ApiCart } from '../types/api';
import {
  addCartItem,
  clearServerCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../services/cartApi';
import {
  isUuid,
  mapApiCartToLines,
  mapCartPricingToSummary,
} from '../mappers/cartMappers';
import {
  cartLineFingerprint,
  clearCartLineExtras,
  setCartLineExtras,
} from '../utils/cartLineExtras';

interface CartContextValue {
  items: CartLineItem[];
  summary: CartSummary;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: ApiError | null;
  isMutating: boolean;
  warnings: string[];
  cartTtlHours: number | null;
  restaurantIsOpen: boolean | null;
  hasUnavailableItems: boolean;
  refresh: () => Promise<void>;
  /** null = success; string = user-facing error from server */
  addItem: (input: AddCartItemInput) => Promise<string | null>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyServerCart: (cart: ApiCart) => void;
}

const emptySummary: CartSummary = {
  itemCount: 0,
  itemTotal: 0,
  discount: 0,
  handlingFee: 0,
  deliveryFee: 0,
  taxes: 0,
  grandTotal: 0,
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthSession();
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [summary, setSummary] = useState<CartSummary>(emptySummary);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    'idle',
  );
  const [error, setError] = useState<ApiError | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [cartTtlHours, setCartTtlHours] = useState<number | null>(null);
  const [restaurantIsOpen, setRestaurantIsOpen] = useState<boolean | null>(
    null,
  );

  const resetLocalCart = useCallback(() => {
    clearCartLineExtras();
    setItems([]);
    setSummary(emptySummary);
    setStatus('idle');
    setError(null);
    setWarnings([]);
    setCartTtlHours(null);
    setRestaurantIsOpen(null);
  }, []);

  const applyServerCart = useCallback((cart: ApiCart) => {
    const lines = mapApiCartToLines(cart);
    setItems(lines);
    setSummary(mapCartPricingToSummary(cart));
    setWarnings(cart.warnings ?? []);
    setCartTtlHours(
      typeof cart.cartTtlHours === 'number' ? cart.cartTtlHours : null,
    );
    setRestaurantIsOpen(
      cart.restaurant && typeof cart.restaurant.isOpen === 'boolean'
        ? cart.restaurant.isOpen
        : null,
    );
    setStatus('ready');
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    setStatus('loading');
    setError(null);
    const result = await fetchCart();
    if (!result.success) {
      setStatus('error');
      setError(result.error);
      return;
    }
    applyServerCart(result.data);
  }, [applyServerCart]);

  useEffect(() => {
    if (!isAuthenticated) {
      resetLocalCart();
      return;
    }
    void refresh();
  }, [isAuthenticated, refresh, resetLocalCart]);

  const addItem = useCallback(
    async (input: AddCartItemInput): Promise<string | null> => {
      setIsMutating(true);
      const variantId = isUuid(input.portionId) ? input.portionId : undefined;
      const addonIds = input.addonIds.filter(isUuid);
      const result = await addCartItem({
        menuItemId: input.dishId,
        variantId,
        addonIds: addonIds.length > 0 ? addonIds : undefined,
        quantity: input.quantity,
      });
      setIsMutating(false);

      if (!result.success) {
        setError(result.error);
        return result.error.message;
      }

      setCartLineExtras(
        cartLineFingerprint(input.dishId, variantId, addonIds),
        {
          specialInstructions: input.specialInstructions,
          addonLabels: input.addonLabels,
        },
      );
      applyServerCart(result.data);
      return null;
    },
    [applyServerCart],
  );

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      setIsMutating(true);
      const result =
        quantity <= 0
          ? await removeCartItem(lineId)
          : await updateCartItem(lineId, { quantity });
      setIsMutating(false);

      if (!result.success) {
        setError(result.error);
        return;
      }
      applyServerCart(result.data);
    },
    [applyServerCart],
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      await updateQuantity(lineId, 0);
    },
    [updateQuantity],
  );

  const clearCart = useCallback(async () => {
    setIsMutating(true);
    const result = await clearServerCart();
    setIsMutating(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    clearCartLineExtras();
    applyServerCart(result.data);
  }, [applyServerCart]);

  const hasUnavailableItems = useMemo(
    () => items.some(item => item.available === false),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      summary,
      status,
      error,
      isMutating,
      warnings,
      cartTtlHours,
      restaurantIsOpen,
      hasUnavailableItems,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyServerCart,
    }),
    [
      items,
      summary,
      status,
      error,
      isMutating,
      warnings,
      cartTtlHours,
      restaurantIsOpen,
      hasUnavailableItems,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyServerCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
