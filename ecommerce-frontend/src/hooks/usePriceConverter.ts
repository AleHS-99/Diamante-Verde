// src/hooks/usePriceConverter.ts
import { useCallback } from 'react';
import { useSettingsStore } from '../stores/settingsStore';

export const usePriceConverter = () => {
  const { currency } = useSettingsStore();

  const convertPrice = useCallback((priceUSD: number | string): string => {
    const price = typeof priceUSD === 'string' ? parseFloat(priceUSD) : priceUSD;
    
    if (!currency || currency.es_base) {
      // Si es USD (moneda base), devolver sin convertir
      return price.toFixed(2);
    }
    
    // Convertir usando la tasa de conversión
    const rate = parseFloat(currency.conversion);
    const convertedPrice = price * rate;
    
    return convertedPrice.toFixed(2);
  }, [currency]);

  const getCurrencySymbol = useCallback((): string => {
    return currency?.simbolo || '$';
  }, [currency]);

  const getCurrencyCode = useCallback((): string => {
    return currency?.siglas || 'USD';
  }, [currency]);

  const formatPrice = useCallback((priceUSD: number | string): string => {
    const converted = convertPrice(priceUSD);
    const symbol = getCurrencySymbol();
    return `${symbol}${converted}`;
  }, [convertPrice, getCurrencySymbol]);

  return {
    convertPrice,
    getCurrencySymbol,
    getCurrencyCode,
    formatPrice,
  };
};