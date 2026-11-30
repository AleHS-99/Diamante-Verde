// src/hooks/useAuth.ts
import { useState } from 'react';
import api from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { AuthResponse, LoginCredentials, RegisterData } from '../types';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login, logout: storeLogout } = useAuthStore();

  const loginUser = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await api.post<AuthResponse>('/auth/login/', credentials);
      const { access, refresh, user } = response.data;

      login(access, refresh, user);

      // Fusionar carrito anónimo si existe
      const cartId = getCookie('cart_id');
      if (cartId) {
        try {
          await api.post('/cart/merge/', { cart_key: cartId });
        } catch (err) {
          console.error('Error merging cart:', err);
        }
      }

      return true;
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Error al iniciar sesión';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (data: RegisterData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await api.post<AuthResponse>('/auth/register/', data);
      const { access, refresh, user } = response.data;

      login(access, refresh, user);
      return true;
    } catch (err: any) {
      const data = err.response?.data;
      let message = 'Error al registrarse';

      if (data?.username) message = data.username[0];
      else if (data?.email) message = data.email[0];
      else if (data?.password) message = data.password[0];
      else if (data?.detail) message = data.detail;

      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logoutUser = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      const accessToken = localStorage.getItem('access_token');

      if (refreshToken && accessToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      storeLogout();
    }
  };

  return {
    loginUser,
    registerUser,
    logoutUser,
    isLoading,
    error,
    setError,
  };
};

// Helper para leer cookies
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}