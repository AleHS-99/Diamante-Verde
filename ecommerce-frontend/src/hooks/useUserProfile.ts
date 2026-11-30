// src/hooks/useUserProfile.ts
import { useState, useEffect } from 'react';
import api from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { User } from '../types';

export const useUserProfile = () => {
  const { user, isAuthenticated, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!isAuthenticated) return;
    
    try {
      setIsLoading(true);
      const response = await api.get<User>('/users/me/');
      setUser(response.data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [isAuthenticated]);

  const updateProfile = async (data: Partial<User>) => {
    try {
      setIsSaving(true);
      setError(null);
      setSuccess(null);

      const response = await api.patch('/users/update_profile/', data);
      setUser(response.data);
      setSuccess('Perfil actualizado correctamente');
      return true;
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Error al actualizar';
      setError(message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const changePassword = async (oldPassword: string, newPassword: string, newPassword2: string) => {
    try {
      setIsSaving(true);
      setError(null);
      setSuccess(null);

      await api.post('/users/change_password/', {
        old_password: oldPassword,
        new_password: newPassword,
        new_password2: newPassword2,
      });

      setSuccess('Contraseña actualizada correctamente');
      return true;
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Error al cambiar la contraseña';
      setError(message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    user,
    isLoading,
    isSaving,
    error,
    success,
    updateProfile,
    changePassword,
    fetchProfile,
    setError,
    setSuccess,
  };
};