// src/hooks/useCart.ts
import { useEffect } from 'react';
import api from '../lib/api';
import { useCartStore } from '../stores/cartStore';

export const useCart = () => {
  const { setCart, setLoading } = useCartStore();

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cart/mini/');
      if (response.data) {
        setCart(response.data);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      // Si falla, el carrito se queda vacío
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  return {
    refetch: fetchCart,
  };
};