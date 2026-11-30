// src/hooks/useFullCart.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import { useCartStore } from '../stores/cartStore';
import type { FullCart } from '../types';

export const useFullCart = () => {
  const [cart, setCart] = useState<FullCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { setCart: setMiniCart } = useCartStore();

  const fetchFullCart = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.get('/cart/full/');
      setCart(response.data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFullCart();
  }, []);

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    try {
      const response = await api.post('/cart/update_idem/', {
        item_id: itemId,
        quantity: newQuantity,
      });

      if (response.data?.cart) {
        setMiniCart(response.data.cart);
        // Recargar el carrito completo DESPUÉS de actualizar
        await fetchFullCart();
      }
    } catch (err) {
      console.error('Error updating cart:', err);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const response = await api.delete(`/cart/remove/?item_id=${itemId}`);

      if (response.data?.cart) {
        setMiniCart(response.data.cart);
        await fetchFullCart();
      }
    } catch (err) {
      console.error('Error removing item:', err);
    }
  };

  const clearCart = async () => {
    try {
      const response = await api.delete('/cart/clear/');
      
      if (response.data?.cart) {
        setMiniCart(response.data.cart);
      }
      
      setCart(null);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  return {
    cart,
    isLoading,
    error,
    updateQuantity,
    removeItem,
    clearCart,
    refetch: fetchFullCart,
  };
};