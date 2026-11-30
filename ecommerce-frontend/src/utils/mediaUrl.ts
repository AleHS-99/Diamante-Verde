// src/utils/mediaUrl.ts

const API_BASE_URL = 'http://localhost:8000';

export const getMediaUrl = (path: string | null | undefined): string | null => {
  if (!path) return null;
  
  // Si ya es una URL completa, devolverla tal cual
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // Si es una ruta relativa, añadir el dominio de la API
  return `${API_BASE_URL}${path}`;
};