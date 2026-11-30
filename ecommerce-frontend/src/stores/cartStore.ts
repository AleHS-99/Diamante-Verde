// src/stores/cartStore.ts
import { create } from 'zustand';
import type { MiniCart } from '../types';

interface CartState {
  cart: MiniCart | null;
  isOpen: boolean; // Para el dropdown del carrito
  isLoading: boolean;
  
  // Acciones
  setCart: (cart: MiniCart) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setLoading: (loading: boolean) => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isOpen: false,
  isLoading: false,
  
  setCart: (cart) => set({ cart, isLoading: false }),
  
  clearCart: () => set({ 
    cart: {
      total_items: 0,
      subtotal: '0.00',
      moneda_siglas: 'USD',
      moneda_simbolo: '$',
      items: []
    }
  }),
  
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  setLoading: (loading) => set({ isLoading: loading }),
}));