import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MenuItem } from '@workspace/api-client-react';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalPrice: () => number;
  totalItems: () => number;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      setIsOpen: (isOpen) => set({ isOpen }),
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.item.id === item.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.item.id === item.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { item, quantity: 1 }] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.item.id !== id),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: quantity > 0 
            ? state.items.map((i) =>
                i.item.id === id ? { ...i, quantity } : i
              )
            : state.items.filter((i) => i.item.id !== id),
        })),
      clearCart: () => set({ items: [] }),
      totalPrice: () => {
        return get().items.reduce(
          (total, cartItem) => total + cartItem.item.price * cartItem.quantity,
          0
        );
      },
      totalItems: () => {
        return get().items.reduce((total, cartItem) => total + cartItem.quantity, 0);
      },
    }),
    {
      name: 'mrdeek-cart-storage',
      partialize: (state) => ({ items: state.items }), // Only persist items
    }
  )
);
