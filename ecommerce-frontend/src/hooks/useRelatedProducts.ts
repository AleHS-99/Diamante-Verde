// src/hooks/useRelatedProducts.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import type { ProductListItem } from '../types';

export const useRelatedProducts = (productId: string) => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!productId) return;

    let isMounted = true;

    const fetchRelated = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/products/${productId}/relacionados/`);
        
        if (isMounted) {
          const data = Array.isArray(response.data) ? response.data : response.data?.results || [];
          setProducts(data.slice(0, 4)); // Máximo 4 relacionados
        }
      } catch (err) {
        console.error('Error fetching related products:', err);
        if (isMounted) setProducts([]);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchRelated();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  return {
    relatedProducts: products,
    isLoading,
  };
};