// src/hooks/useUserOrders.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Order, OrderListItem, PaginatedResponse } from '../types';

export const useUserOrders = () => {
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const fetchOrders = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.get<PaginatedResponse<OrderListItem>>('/orders/');
      
      if (response.data?.results) {
        setOrders(response.data.results);
      } else if (Array.isArray(response.data)) {
        setOrders(response.data);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAuthenticated]);

  const fetchOrderDetail = async (orderId: string) => {
    try {
      setIsLoadingDetail(true);
      setSelectedOrder(null);
      const response = await api.get<Order>(`/orders/${orderId}/`);
      setSelectedOrder(response.data);
    } catch (err) {
      console.error('Error fetching order detail:', err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const clearSelectedOrder = () => {
    setSelectedOrder(null);
  };

  return {
    orders,
    isLoading,
    error,
    selectedOrder,
    isLoadingDetail,
    fetchOrders,
    fetchOrderDetail,
    clearSelectedOrder,
  };
};