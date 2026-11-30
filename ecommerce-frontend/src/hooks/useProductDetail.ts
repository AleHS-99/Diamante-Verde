// src/hooks/useProductDetail.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import type { ProductDetail } from '../types';

export const useProductDetail = (productId: string) => {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!productId) return;

    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await api.get(`/products/${productId}/`);
        
        if (isMounted) {
          setProduct(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err as Error);
          console.error('Error fetching product:', err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  return {
    product,
    isLoading,
    error,
  };
};