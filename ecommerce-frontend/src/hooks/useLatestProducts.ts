// src/hooks/useLatestProducts.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import type { ProductListItem } from '../types';

export const useLatestProducts = (limit: number = 9) => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchLatestProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Obtener productos ordenados por fecha de creación (más recientes primero)
        const response = await api.get('/products/', {
          params: {
            ordering: '-created_at',
            page_size: limit,
          },
        });
        
        const data = response.data;
        let productsData: ProductListItem[] = [];
        
        if (Array.isArray(data)) {
          productsData = data.slice(0, limit);
        } else if (data && Array.isArray(data.results)) {
          productsData = data.results.slice(0, limit);
        }
        
        if (isMounted) {
          setProducts(productsData);
        }
      } catch (err) {
        if (isMounted) {
          setError(err as Error);
          console.error('Error fetching latest products:', err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchLatestProducts();

    return () => {
      isMounted = false;
    };
  }, [limit]);

  return {
    products,
    isLoading,
    error,
  };
};