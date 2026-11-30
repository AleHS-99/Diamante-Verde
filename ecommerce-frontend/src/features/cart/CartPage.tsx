// src/features/cart/CartPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useFullCart } from '../../hooks/useFullCart';
import { usePriceConverter } from '../../hooks/usePriceConverter';
import { getMediaUrl } from '../../utils/mediaUrl';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';

const CartPage: React.FC = () => {
  const { t } = useTranslation();
  const { formatPrice } = usePriceConverter();
  const { cart, isLoading, error, updateQuantity, removeItem, clearCart } = useFullCart();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      const item = cart?.items.find(i => i.id === itemId);
      if (item && window.confirm(`¿Eliminar "${item.product_name_es}" del carrito?`)) {
        await removeItem(itemId);
      }
      return;
    }
    
    await updateQuantity(itemId, newQuantity);
  };

  const handleRemoveItem = (itemId: string, productName: string) => {
    if (window.confirm(`¿Eliminar "${productName}" del carrito?`)) {
      removeItem(itemId);
    }
  };

  const handleClearCart = async () => {
    if (confirmClear) {
      await clearCart();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorMessage 
          message="Error al cargar el carrito" 
          onRetry={() => window.location.reload()} 
        />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <>
        <Helmet>
          <title>{t('cart.title')} - MiTienda</title>
        </Helmet>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <span className="text-8xl mb-6 block">🛒</span>
            <h1 className="text-3xl font-bold text-black mb-4">{t('cart.title')}</h1>
            <p className="text-gray-500 text-lg mb-8">{t('cart.empty')}</p>
            <Link
              to="/shop"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>{t('cart.continueShopping')}</span>
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Diamante Verde</title>
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cabecera */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-black">
            {t('cart.title')} ({cart.total_items})
          </h1>
          
          <button
            onClick={handleClearCart}
            className={`text-sm font-medium transition-all ${
              confirmClear
                ? 'bg-red-500 text-white px-4 py-2 rounded-lg'
                : 'text-red-500 hover:text-red-700'
            }`}
          >
            {confirmClear ? '¿Confirmar vaciar carrito?' : '🗑️ Vaciar carrito'}
          </button>
        </div>

        {/* Lista de productos */}
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="card p-4 md:p-6"
            >
              <div className="flex flex-col sm:flex-row items-start gap-4">
                {/* Imagen */}
                <Link to={`/product/${item.product_id}`} className="shrink-0">
                  <div className="w-24 h-24 md:w-28 md:h-28 bg-gray-100 rounded-lg overflow-hidden">
                    {item.product_img_portada_url ? (
                      <img
                        src={getMediaUrl(item.product_img_portada_url) || ''}
                        alt={item.product_name_es}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
                        <span className="text-3xl">📦</span>
                      </div>
                    )}
                  </div>
                </Link>

                {/* Info y controles */}
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Nombre y precio unitario */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product_id}`}
                      className="text-base md:text-lg font-semibold text-black hover:text-primary transition-colors line-clamp-2"
                    >
                      {item.product_name_es}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatPrice(item.precio_unitario)} / unidad
                    </p>
                  </div>

                  {/* Controles de cantidad */}
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center border-2 border-gray-300 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="px-3 py-2 text-gray-500 hover:text-primary transition-colors disabled:opacity-50"
                        disabled={item.quantity <= 1}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>
                      <span className="px-3 py-2 text-base font-medium min-w-10 text-center border-x-2 border-gray-300">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="px-3 py-2 text-gray-500 hover:text-primary transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    {/* Eliminar producto */}
                    <button
                      onClick={() => handleRemoveItem(item.id, item.product_name_es)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar producto"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen y checkout */}
        <div className="mt-8 card p-6">
          <div className="flex items-center justify-between pb-4 border-b">
            <span className="text-lg font-semibold text-black">{t('cart.subtotal')}</span>
            <span className="text-2xl font-bold text-primary">
              {formatPrice(cart.subtotal)}
            </span>
          </div>
          
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-gray-500">
              {cart.total_items} {cart.total_items === 1 ? 'producto' : 'productos'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <Link
              to="/shop"
              className="flex-1 text-center px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              ← {t('cart.continueShopping')}
            </Link>
            <Link
              to="/checkout"
              className="flex-1 text-center btn-primary py-3 text-lg"
            >
              {t('cart.checkout')} →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartPage;