// src/features/products/Shop.tsx
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useProducts } from '../../hooks/useProducts';
import ProductCard from '../../components/product/ProductCard';
import ProductFilters from '../../components/shop/ProductFilters';
import type { FilterValues } from '../../components/shop/ProductFilters'
import Pagination from '../../components/shop/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';

const PAGE_SIZE = 20;

const Shop: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  
  // Obtener filtros de la URL
  const currentPage = parseInt(searchParams.get('page') || '1');
  const categoryId = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const ordering = searchParams.get('ordering') || '-created_at';
  const minPrice = searchParams.get('minPrice') || undefined;
  const maxPrice = searchParams.get('maxPrice') || undefined;

  const { products, totalCount, isLoading, error, refetch } = useProducts({
    page: currentPage,
    pageSize: PAGE_SIZE,
    search,
    categoryId,
    ordering,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
  });

  const handleFilterChange = (filters: FilterValues) => {
    const params = new URLSearchParams();
    
    if (filters.categoryId) params.set('category', filters.categoryId);
    if (filters.search) params.set('search', filters.search);
    if (filters.ordering && filters.ordering !== '-created_at') params.set('ordering', filters.ordering);
    if (filters.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Helmet>
        <title>{t('nav.shop')} - Diamante Verde</title>
        <meta name="description" content="Explora nuestra tienda con los mejores productos" />
      </Helmet>

      {/* Banner superior */}
      <div className="bg-linear-to-r from-primary to-primary-85 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('nav.shop')}</h1>
          <p className="text-white/80">
            {totalCount} {t('products.results')}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-2 py-8">
        <div className="flex gap-8">
          {/* Filtros Desktop (sidebar) */}
          <aside className="hidden lg:block w-64 shrink-0">
            <ProductFilters 
              onFilterChange={handleFilterChange}
              initialCategory={categoryId}
            />
          </aside>

          {/* Filtros Móvil (modal) */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
              <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="text-lg font-semibold">{t('products.filters')}</h2>
                  <button
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1 hover:bg-gray-100 rounded-lg"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <ProductFilters 
                  onFilterChange={handleFilterChange}
                  initialCategory={categoryId}
                  isMobile
                  onClose={() => setMobileFiltersOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Contenido principal */}
          <div className="flex-1">
            {/* Barra superior con botón de filtros móvil */}
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>{t('products.filters')}</span>
              </button>
              <p className="text-sm text-gray-500">
                {totalCount} {t('products.results')}
              </p>
            </div>

            {/* Grid de productos */}
            {isLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : error ? (
              <ErrorMessage 
                message="Error al cargar productos" 
                onRetry={refetch} 
              />
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-6xl mb-4 block">🔍</span>
                <p className="text-gray-500 text-lg">{t('products.noProducts')}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Paginación */}
                <Pagination
                  currentPage={currentPage}
                  totalItems={totalCount}
                  pageSize={PAGE_SIZE}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Shop;