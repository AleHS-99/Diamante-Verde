// src/components/shop/ProductFilters.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCategories } from '../../hooks/useCategories';
import type { Category } from '../../types';

interface ProductFiltersProps {
  onFilterChange: (filters: FilterValues) => void;
  initialCategory?: string;
  isMobile?: boolean;
  onClose?: () => void;
}

export interface FilterValues {
  categoryId: string;
  search: string;
  ordering: string;
  minPrice: number | undefined;
  maxPrice: number | undefined;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({ 
  onFilterChange, 
  initialCategory = '',
  isMobile = false,
  onClose,
}) => {
  const { t } = useTranslation();
  const { categories } = useCategories();
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [ordering, setOrdering] = useState('-created_at');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  const activeCategories = categories.filter(cat => cat.activo);

  const getCategoryName = (category: Category) => {
    const lang = localStorage.getItem('settings-storage');
    if (lang) {
      try {
        const parsed = JSON.parse(lang);
        return parsed.state?.language === 'en' ? category.nombre_en : category.nombre_es;
      } catch {}
    }
    return category.nombre_es;
  };

  const handleApply = () => {
    onFilterChange({
      categoryId,
      search,
      ordering,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
    if (isMobile && onClose) onClose();
  };

  const handleClear = () => {
    setCategoryId('');
    setSearch('');
    setOrdering('-created_at');
    setMinPrice('');
    setMaxPrice('');
    onFilterChange({
      categoryId: '',
      search: '',
      ordering: '-created_at',
      minPrice: undefined,
      maxPrice: undefined,
    });
    if (isMobile && onClose) onClose();
  };

  return (
    <div className={`${isMobile ? 'p-6' : 'sticky top-20'}`}>
      {/* Búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder={t('products.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Categorías */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-black mb-3 uppercase tracking-wide">
          {t('products.categories')}
        </h3>
        <div className="space-y-1">
          <button
            onClick={() => setCategoryId('')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              !categoryId
                ? 'bg-primary-15 text-primary font-medium'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {t('products.allCategories')}
          </button>
          {activeCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setCategoryId(category.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                categoryId === category.id
                  ? 'bg-primary-15 text-primary font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {getCategoryName(category)}
            </button>
          ))}
        </div>
      </div>

      {/* Ordenar */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-black mb-3 uppercase tracking-wide">
          {t('products.sortBy')}
        </h3>
        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm bg-white"
        >
          <option value="-created_at">{t('products.newest')}</option>
          <option value="precio_base">{t('products.priceLowHigh')}</option>
          <option value="-precio_base">{t('products.priceHighLow')}</option>
          <option value="nombre_es">{t('products.nameAZ')}</option>
          <option value="-nombre_es">{t('products.nameZA')}</option>
        </select>
      </div>

      {/* Rango de precio */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-black mb-3 uppercase tracking-wide">
          {t('products.priceRange')}
        </h3>
        <div className="flex items-center space-x-2">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">{t('products.min')}</label>
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm"
            />
          </div>
          <span className="text-gray-400 mt-5">-</span>
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">{t('products.max')}</label>
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="1000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* Botones */}
      <div className="flex space-x-2">
        <button
          onClick={handleApply}
          className="flex-1 btn-primary text-sm py-2"
        >
          {t('products.apply')}
        </button>
        <button
          onClick={handleClear}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          {t('products.clearFilters')}
        </button>
      </div>
    </div>
  );
};

export default ProductFilters;