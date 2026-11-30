// src/components/home/Categories.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCategories } from '../../hooks/useCategories';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import type { Category } from '../../types';

const Categories: React.FC = () => {
  const { t } = useTranslation();
  const { categories, isLoading, error } = useCategories();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  // Verificar si hay scroll disponible
  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  // Funciones de navegación
  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300; // Píxeles a desplazar
      const newScrollLeft = direction === 'left' 
        ? scrollContainerRef.current.scrollLeft - scrollAmount
        : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth',
      });
    }
  };

  // Obtener el nombre de la categoría según el idioma
  const getCategoryName = (category: Category) => {
    const lang = localStorage.getItem('settings-storage');
    if (lang) {
      try {
        const parsed = JSON.parse(lang);
        return parsed.state?.language === 'en' ? category.nombre_en : category.nombre_es;
      } catch {
        // Si hay error, devolvemos español por defecto
      }
    }
    return category.nombre_es;
  };

  if (error) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorMessage 
          message="Error al cargar las categorías" 
          onRetry={() => window.location.reload()} 
        />
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera con título y flechas */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-black">
            {t('products.buy_for_categories')}
          </h2>
          
          {/* Flechas de navegación */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => scroll('left')}
              disabled={!showLeftArrow}
              className={`p-2 rounded-full border-2 transition-all duration-300 ${
                showLeftArrow
                  ? 'border-primary text-primary hover:bg-primary hover:text-white'
                  : 'border-gray-300 text-gray-300 cursor-not-allowed'
              }`}
              aria-label="Anterior"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <button
              onClick={() => scroll('right')}
              disabled={!showRightArrow}
              className={`p-2 rounded-full border-2 transition-all duration-300 ${
                showRightArrow
                  ? 'border-primary text-primary hover:bg-primary hover:text-white'
                  : 'border-gray-300 text-gray-300 cursor-not-allowed'
              }`}
              aria-label="Siguiente"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Contenedor de categorías con scroll */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div 
            ref={scrollContainerRef}
            onScroll={checkScroll}
            className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categories
              .filter(cat => cat.activo)
              .map((category) => (
                <Link
                  key={category.id}
                  to={`/shop?category=${category.id}`}
                  className="shrink-0 w-40 md:w-48 lg:w-56 group"
                >
                  <div className="card overflow-hidden">
                    {/* Imagen de la categoría */}
                    <div className="relative h-32 md:h-40 lg:h-48 bg-gray-100 overflow-hidden">
                      {category.img_portada_url ? (
                        <img
                          src={category.img_portada_url.startsWith('http') 
                            ? category.img_portada_url 
                            : `http://localhost:8000${category.img_portada_url}`
                          }
                          alt={getCategoryName(category)}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
                          <span className="text-4xl">📦</span>
                        </div>
                      )}
                      {/* Overlay en hover */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    </div>
                    
                    {/* Nombre de la categoría */}
                    <div className="p-3 md:p-4">
                      <h3 className="text-sm md:text-base font-semibold text-black text-center group-hover:text-primary transition-colors">
                        {getCategoryName(category)}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Categories;