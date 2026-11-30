// src/components/product/ProductCard.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '../../stores/cartStore';
import { useSettingsStore } from '../../stores/settingsStore';
import api from '../../lib/api';
import type { ProductListItem } from '../../types';
import { usePriceConverter } from '../../hooks/usePriceConverter';

interface ProductCardProps {
  product: ProductListItem;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { t } = useTranslation();
  const { setCart } = useCartStore();
  const { language } = useSettingsStore();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addedMessage, setAddedMessage] = useState(false);
  const { formatPrice } = usePriceConverter();

  const productName = language === 'en' ? product.nombre_en : product.nombre_es;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Evitar navegación al hacer clic en el botón
    
    if (isAdding) return;
    
    setIsAdding(true);
    try {
      const response = await api.post('/cart/add/', {
        product_id: product.id,
        quantity: quantity,
      });
      
      if (response.data?.cart) {
        setCart(response.data.cart);
        setAddedMessage(true);
        setTimeout(() => setAddedMessage(false), 2000);
        setQuantity(1);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="card group relative">
      {/* Badge de oferta */}
      {product.esta_en_oferta && (
        <span className="absolute top-2 left-2 z-10 bg-secondary text-white text-xs font-bold px-2 py-1 rounded-full">
          {t('products.offer')}
        </span>
      )}

      {/* Mensaje de añadido */}
      {addedMessage && (
        <div className="absolute top-2 right-2 z-10 bg-primary text-white text-xs px-3 py-1 rounded-full animate-bounce">
          ✓ Añadido
        </div>
      )}

      <Link to={`/product/${product.id}`} className="block">
        {/* Imagen del producto */}
        <div className="relative h-48 md:h-56 lg:h-64 bg-gray-100 overflow-hidden rounded-t-lg">
          {product.img_portada_url ? (
            <img
              src={product.img_portada_url.startsWith('http') 
                ? product.img_portada_url 
                : `http://localhost:8000${product.img_portada_url}`
              }
              alt={productName}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
              <span className="text-5xl">📦</span>
            </div>
          )}
          
          {/* Overlay con botón rápido (visible en hover) */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span className="bg-white text-black px-4 py-2 rounded-lg font-medium text-sm">
              Ver Detalles
            </span>
          </div>
        </div>

        {/* Información del producto */}
        <div className="p-4">
          {/* Categorías */}
          {product.categorias_nombres && product.categorias_nombres.length > 0 && (
            <p className="text-xs text-gray-500 mb-1">
              {language === 'en' 
                ? product.categorias_nombres[0].nombre_en 
                : product.categorias_nombres[0].nombre_es}
            </p>
          )}
          
          {/* Nombre */}
          <h3 className="text-sm md:text-base font-semibold text-black mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {productName}
          </h3>

          {/* Precio */}
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-lg font-bold text-primary">
              {formatPrice(product.precio_actual)}
            </span>
            {product.esta_en_oferta && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(product.precio_actual)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Controles de cantidad y botón añadir */}
      <div className="px-4 pb-4">
        <div className="flex items-center space-x-2">
          {/* Selector de cantidad */}
          <div className="flex items-center border border-gray-300 rounded-lg">
            <button
              onClick={(e) => {
                e.preventDefault();
                if (quantity > 1) setQuantity(quantity - 1);
              }}
              className="px-2 py-1 text-gray-500 hover:text-primary transition-colors"
              disabled={quantity <= 1}
            >
              -
            </button>
            <span className="px-2 py-1 text-sm font-medium min-w-7.5 text-center">
              {quantity}
            </span>
            <button
              onClick={(e) => {
                e.preventDefault();
                setQuantity(quantity + 1);
              }}
              className="px-2 py-1 text-gray-500 hover:text-primary transition-colors"
            >
              +
            </button>
          </div>

          {/* Botón añadir al carrito */}
          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className="flex-1 bg-primary text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-primary-85 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAdding ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-4 w-4 mr-1" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Añadiendo...
              </span>
            ) : (
              t('products.addToCart')
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;