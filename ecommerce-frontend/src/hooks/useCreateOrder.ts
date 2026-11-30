// src/hooks/useCreateOrder.ts
import { useState } from 'react';
import api from '../lib/api';
import { useCartStore } from '../stores/cartStore';
import type { Order, CreateOrderData } from '../types';

export const useCreateOrder = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const { clearCart } = useCartStore();

  const createOrder = async (data: CreateOrderData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.post('/orders/create_order/', data);
      
      if (response.data?.order) {
        setOrder(response.data.order);
        clearCart();
        return response.data.order;
      }
    } catch (err) {
      setError(err as Error);
      console.error('Error creating order:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createOrder,
    isLoading,
    error,
    order,
  };
};