// src/hooks/useContactForm.ts
import { useState } from 'react';
import api from '../lib/api';

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export const useContactForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const sendMessage = async (data: ContactFormData) => {
    try {
      setIsLoading(true);
      setError(null);
      setIsSuccess(false);

      // Enviar a la API real
      const response = await api.post('/contact/', data);
      
      console.log('Respuesta del servidor:', response.data);
      
      setIsSuccess(true);
      return true;
    } catch (err) {
      setError(err as Error);
      console.error('Error sending contact message:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setIsSuccess(false);
    setError(null);
  };

  return {
    sendMessage,
    isLoading,
    error,
    isSuccess,
    resetForm,
  };
};