// src/hooks/useCategories.ts
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import type { Category } from '../types';

export const useCategories = () => {
  const { data: categories, isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories/');
      const data = response.data;
      
      // Tu API devuelve array directamente o paginado
      if (Array.isArray(data)) {
        return data as Category[];
      }
      
      if (data && Array.isArray(data.results)) {
        return data.results as Category[];
      }
      
      return [] as Category[];
    },
  });

  return {
    categories: categories || [],
    isLoading,
    error,
  };
};