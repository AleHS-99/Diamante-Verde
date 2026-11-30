// src/features/products/ProductDetail.tsx
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useProductDetail } from '../../hooks/useProductDetail';
import { useRelatedProducts } from '../../hooks/useRelatedProducts';
import { useSettingsStore } from '../../stores/settingsStore';
import { useCartStore } from '../../stores/cartStore';
import { usePriceConverter } from '../../hooks/usePriceConverter';
import ImageGallery from '../../components/product/ImageGallery';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import api from '../../lib/api';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { language } = useSettingsStore();
  const { setCart } = useCartStore();
  const { formatPrice } = usePriceConverter();
  const { product, isLoading, error } = useProductDetail(id || '');
  const { relatedProducts, isLoading: relatedLoading } = useRelatedProducts(id || '');
  
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addedMessage, setAddedMessage] = useState(false);

  const productName = language === 'en' ? product?.nombre_en : product?.nombre_es;
  const productDescription = language === 'en' ? product?.descripcion_en : product?.descripcion_es;
  const categoryName = product?.categorias?.[0]
    ? (language === 'en' ? product.categorias[0].nombre_en : product.categorias[0].nombre_es)
    : '';

  const handleAddToCart = async () => {
    if (!product || isAdding) return;
    
    setIsAdding(true);
    try {
      const response = await api.post('/cart/add/', {
        product_id: product.id,
        quantity,
      });
      
      if (response.data?.cart) {
        setCart(response.data.cart);
        setAddedMessage(true);
        setTimeout(() => setAddedMessage(false), 2000);
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ErrorMessage 
          message="Producto no encontrado" 
          onRetry={() => window.location.reload()} 
        />
        <div className="text-center mt-4">
          <Link to="/shop" className="text-primary hover:underline">
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{productName} - Diamante Verde</title>
        <meta name="description" content={productDescription?.slice(0, 160)} />
      </Helmet>

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-primary transition-colors">{t('products.shop')}</Link>
            {categoryName && (
              <>
                <span>/</span>
                <Link 
                  to={`/shop?category=${product.categorias?.[0]?.id}`}
                  className="hover:text-primary transition-colors"
                >
                  {categoryName}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-gray-800 font-medium truncate">{productName}</span>
          </nav>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Galería de imágenes */}
          <ImageGallery
            mainImage={product.img_portada_url}
            extraImages={product.imagenes_extra || []}
            productName={productName || ''}
          />

          {/* Información del producto */}
          <div className="space-y-6">
            {/* Categoría y estado */}
            <div className="flex items-center space-x-3">
              {categoryName && (
                <span className="text-xs font-medium text-primary bg-primary-15 px-3 py-1 rounded-full">
                  {categoryName}
                </span>
              )}
              {product.esta_en_oferta && (
                <span className="text-xs font-medium text-white bg-secondary px-3 py-1 rounded-full">
                  {t('products.offer')}
                </span>
              )}
            </div>

            {/* Nombre */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-black">
              {productName}
            </h1>

            {/* Precio */}
            <div className="flex items-baseline space-x-3">
              <span className="text-3xl md:text-4xl font-bold text-primary">
                {formatPrice(product.precio_actual)}
              </span>
              {product.esta_en_oferta && product.precio_rebajado && (
                <span className="text-xl text-gray-400 line-through">
                  {formatPrice(product.precio_base)}
                </span>
              )}
            </div>

            {/* Oferta - tiempo restante */}
            {product.esta_en_oferta && product.oferta_fin && (
              <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-3">
                <p className="text-sm text-gray-700">
                  ⏰ Oferta válida hasta: {new Date(product.oferta_fin).toLocaleDateString()}
                </p>
              </div>
            )}

            {/* Descripción */}
            {productDescription && (
              <div>
                <h2 className="text-lg font-semibold text-black mb-2">Descripción</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {productDescription}
                </p>
              </div>
            )}

            {/* Cantidad y botón añadir al carrito */}
            <div className="border-t pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center border-2 border-gray-300 rounded-lg">
                  <button
                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                    disabled={quantity <= 1}
                    className="px-4 py-3 text-gray-500 hover:text-primary transition-colors disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="px-4 py-3 text-lg font-medium min-w-12.5 text-center border-x-2 border-gray-300">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-3 text-gray-500 hover:text-primary transition-colors"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  className="flex-1 btn-primary text-lg py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAdding ? 'Añadiendo...' : addedMessage ? '✓ Añadido!' : t('products.addToCart')}
                </button>
              </div>
            </div>

            {/* Categorías */}
            {product.categorias && product.categorias.length > 0 && (
              <div className="border-t pt-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Categorías</h3>
                <div className="flex flex-wrap gap-2">
                  {product.categorias.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${cat.id}`}
                      className="text-sm text-gray-600 bg-gray-100 hover:bg-primary-15 hover:text-primary px-3 py-1 rounded-full transition-colors"
                    >
                      {language === 'en' ? cat.nombre_en : cat.nombre_es}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <div className="bg-gray-50 py-12 mt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold text-black mb-8">
              {t('products.relatedProducts')}
            </h2>
            {relatedLoading ? (
              <LoadingSpinner size="lg" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {relatedProducts.map((relProduct) => (
                  <ProductCard key={relProduct.id} product={relProduct} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ProductDetailPage;