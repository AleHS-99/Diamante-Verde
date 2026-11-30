// src/stores/settingsStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency } from '../types';

interface SettingsState {
  language: 'es' | 'en';
  currency: Currency | null;
  
  setLanguage: (language: 'es' | 'en') => void;
  setCurrency: (currency: Currency) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'es',
      currency: null, // Se cargará de la API
      
      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'settings-storage',
      // Solo persistir la moneda seleccionada, no todo el objeto
      partialize: (state) => ({
        language: state.language,
        currency: state.currency ? {
          id: state.currency.id,
          siglas: state.currency.siglas,
          simbolo: state.currency.simbolo,
          conversion: state.currency.conversion,
        } : null,
      }),
    }
  )
);