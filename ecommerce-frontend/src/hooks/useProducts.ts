// src/hooks/useProducts.ts
import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import type { ProductListItem, PaginatedResponse } from '../types';

interface UseProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  ordering?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const useProducts = (params: UseProductsParams = {}) => {
  const [data, setData] = useState<PaginatedResponse<ProductListItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const queryParams: Record<string, string | number> = {
        page: params.page || 1,
        page_size: params.pageSize || 20,
      };

      if (params.search) queryParams.search = params.search;
      if (params.categoryId) queryParams['categorias__id'] = params.categoryId;
      if (params.ordering) queryParams.ordering = params.ordering;

      const response = await api.get('/products/', { params: queryParams });
      let responseData: PaginatedResponse<ProductListItem>;

      if (response.data && response.data.results) {
        responseData = response.data;
      } else if (Array.isArray(response.data)) {
        responseData = {
          count: response.data.length,
          next: null,
          previous: null,
          results: response.data,
        };
      } else {
        responseData = {
          count: 0,
          next: null,
          previous: null,
          results: [],
        };
      }

      // Filtrar por precio en el frontend (si la API no lo soporta)
      let filteredResults = responseData.results;
      if (params.minPrice !== undefined) {
        filteredResults = filteredResults.filter(
          p => parseFloat(p.precio_actual) >= params.minPrice!
        );
      }
      if (params.maxPrice !== undefined) {
        filteredResults = filteredResults.filter(
          p => parseFloat(p.precio_actual) <= params.maxPrice!
        );
      }

      setData({
        ...responseData,
        results: filteredResults,
        count: filteredResults.length,
      });
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  }, [params.page, params.pageSize, params.search, params.categoryId, params.ordering, params.minPrice, params.maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products: data?.results || [],
    totalCount: data?.count || 0,
    nextPage: data?.next || null,
    previousPage: data?.previous || null,
    isLoading,
    error,
    refetch: fetchProducts,
  };
};