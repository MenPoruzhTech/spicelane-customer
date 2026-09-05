import React, { createContext, useContext, useMemo, useState } from 'react';
import type { AddCartItemInput, CartLineItem, CartState } from '../types/cart';
import { buildCartState, createLineId } from '../utils/cartCalculations';

interface CartContextValue extends CartState {
  addItem: (input: AddCartItemInput) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLineItem[]>([]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (input: AddCartItemInput) => {
      setItems(currentItems => {
        const existingItem = currentItems.find(
          item =>
            item.dishId === input.dishId &&
            item.portionId === input.portionId &&
            item.addonIds.join(',') === input.addonIds.join(','),
        );

        if (existingItem) {
          return currentItems.map(item =>
            item.lineId === existingItem.lineId
              ? { ...item, quantity: item.quantity + input.quantity }
              : item,
          );
        }

        const nextItem: CartLineItem = {
          lineId: createLineId(),
          dishId: input.dishId,
          name: input.name,
          description: input.description,
          image: input.image,
          diet: input.diet,
          portionId: input.portionId,
          portionLabel: input.portionLabel,
          addonIds: input.addonIds,
          addonLabels: input.addonLabels,
          unitPrice: input.unitPrice,
          quantity: input.quantity,
        };

        return [...currentItems, nextItem];
      });
    };

    const updateQuantity = (lineId: string, quantity: number) => {
      setItems(currentItems => {
        if (quantity <= 0) {
          return currentItems.filter(item => item.lineId !== lineId);
        }

        return currentItems.map(item =>
          item.lineId === lineId ? { ...item, quantity } : item,
        );
      });
    };

    const removeItem = (lineId: string) => {
      setItems(currentItems =>
        currentItems.filter(item => item.lineId !== lineId),
      );
    };

    const clearCart = () => {
      setItems([]);
    };

    const cartState = buildCartState(items);

    return {
      items: cartState.items,
      summary: cartState.summary,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
