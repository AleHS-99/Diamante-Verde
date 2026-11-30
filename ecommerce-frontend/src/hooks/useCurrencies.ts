// src/hooks/useCurrencies.ts
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import api from '../lib/api';
import { useSettingsStore } from '../stores/settingsStore';
import type { Currency } from '../types';

export const useCurrencies = () => {
  const { currency, setCurrency } = useSettingsStore();

  // Obtener monedas de la API
  const { data: currencies, isLoading, error } = useQuery({
    queryKey: ['currencies'],
    queryFn: async () => {
      const response = await api.get('/currencies/');
      
      // Tu API devuelve formato paginado: { count, next, previous, results }
      const data = response.data;
      
      // Extraer el array de results
      if (data && Array.isArray(data.results)) {
        return data.results as Currency[];
      }
      
      // Si ya es un array, devolverlo directamente
      if (Array.isArray(data)) {
        return data as Currency[];
      }
      
      // Fallback: array vacío
      console.warn('Formato de respuesta inesperado:', data);
      return [] as Currency[];
    },
  });

  // Establecer moneda por defecto si no hay una seleccionada
  useEffect(() => {
    if (currencies && Array.isArray(currencies) && currencies.length > 0 && !currency) {
      // Buscar la moneda base (USD) o la primera disponible
      const baseCurrency = currencies.find((c: Currency) => c.es_base) || currencies[0];
      if (baseCurrency) {
        setCurrency(baseCurrency);
      }
    }
  }, [currencies, currency, setCurrency]);

  // Asegurar que siempre devolvemos un array
  const safeCurrencies = Array.isArray(currencies) ? currencies : [];

  return {
    currencies: safeCurrencies,
    currentCurrency: currency,
    setCurrency,
    isLoading,
    error,
  };
};