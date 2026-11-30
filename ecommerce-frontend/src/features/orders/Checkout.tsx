// src/features/orders/Checkout.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useFullCart } from '../../hooks/useFullCart';
import { useCreateOrder } from '../../hooks/useCreateOrder';
import { usePriceConverter } from '../../hooks/usePriceConverter';
import { useAuthStore } from '../../stores/authStore';
import { getMediaUrl } from '../../utils/mediaUrl';
import { useEffect } from 'react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const Checkout: React.FC = () => {
  const { t } = useTranslation();
  const { formatPrice } = usePriceConverter();
  const { cart, isLoading: cartLoading } = useFullCart();
  const { createOrder, isLoading: orderLoading, order, error: orderError } = useCreateOrder();
  const { isAuthenticated, user } = useAuthStore();

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: user?.phone || '',
    recipient_name: '',
    recipient_phone: '',
    address: '',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        customer_name: user.full_name || prev.customer_name,
        customer_phone: user.phone || prev.customer_phone,
      }));
    }
  }, [isAuthenticated, user]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = t('checkout.requiredField');
    }

    if (!formData.customer_phone.trim()) {
      newErrors.customer_phone = t('checkout.requiredField');
    } else if (!/^[\d\s\-\+\(\)]{7,}$/.test(formData.customer_phone)) {
      newErrors.customer_phone = t('checkout.invalidPhone');
    }

    if (!formData.address.trim()) {
      newErrors.address = t('checkout.requiredField');
    }
    if (formData.recipient_phone.trim() && !/^[\d\s\-\+\(\)]{7,}$/.test(formData.recipient_phone)) {
      newErrors.recipient_phone = t('checkout.invalidPhone');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (!cart || cart.items.length === 0) return;

    try {
      await createOrder({
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        address: formData.address,
        notes: formData.notes ? 
          `${formData.notes}\n\nRecibe: ${formData.recipient_name}\nTeléfono de quien recibe: ${formData.recipient_phone}` 
          : `Recibe: ${formData.recipient_name}\nTeléfono de quien recibe: ${formData.recipient_phone}`,
      });
    } catch (err) {
      console.error('Error:', err);
    }
  };

  // Éxito
  if (order) {
    return (
      <>
        <Helmet>
          <title>{t('checkout.orderSuccess')} - Diamante Verde</title>
        </Helmet>

        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="text-center">
            <span className="text-8xl mb-6 block">🎉</span>
            <h1 className="text-3xl font-bold text-black mb-4">
              {t('checkout.orderSuccess')}
            </h1>
            <p className="text-gray-500 text-lg mb-8">
              {t('checkout.orderSuccessMessage')}
            </p>

            <div className="card p-6 mb-8 text-left">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('checkout.orderNumber')}:</span>
                  <span className="font-bold text-primary">{order.order_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('checkout.status')}:</span>
                  <span className="font-medium">{order.status_display}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('checkout.total')}:</span>
                  <span className="font-bold text-lg">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            <div className="bg-accent-15 rounded-xl p-4 mb-8">
              <p className="text-sm text-gray-700">
                {t('checkout.pagoStrong')}&nbsp;
                {t('checkout.pagoFin')}
              </p>
            </div>

            <Link to="/shop" className="btn-primary">
              {t('checkout.backToShop')}
            </Link>
          </div>
        </div>
      </>
    );
  }

  // Cargando
  if (cartLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Carrito vacío
  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <span className="text-8xl mb-6 block">🛒</span>
        <h1 className="text-3xl font-bold text-black mb-4">{t('checkout.emptyCart')}</h1>
        <Link to="/shop" className="btn-primary">
          {t('checkout.backToShop')}
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t('checkout.title')} - MiTienda</title>
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl md:text-3xl font-bold text-black mb-2">
          {t('checkout.title')}
        </h1>
        <p className="text-gray-500 mb-8">{t('checkout.subtitle')}</p>

        {!isAuthenticated && (
          <div className="bg-accent-15 border border-primary/30 rounded-xl p-4 mb-8 flex items-center justify-between">
            <p className="text-sm text-gray-700">{t('checkout.loginRequired')}</p>
            <Link to="/login" className="text-primary font-semibold hover:underline text-sm">
              {t('checkout.login')} →
            </Link>
          </div>
        )}

        {orderError && (
          <div className="bg-red-50 border border-red-300 rounded-xl p-4 mb-8">
            <p className="text-red-700 text-sm">Error al crear el pedido. Intenta de nuevo.</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulario */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            {/* Información de quien compra */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-black mb-4">
                📋 {t('checkout.customerInfo')}
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.customerName')} *
                  </label>
                  <input
                    type="text"
                    name="customer_name"
                    value={formData.customer_name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                      errors.customer_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={t('checkout.customerName')}
                  />
                  {errors.customer_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.customerPhone')} *
                  </label>
                  <input
                    type="tel"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                      errors.customer_phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="+1 234 567 890"
                  />
                  {errors.customer_phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.customer_phone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Dirección de envío */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-black mb-4">
                📍 {t('checkout.shippingInfo')}
              </h2>

              <div className="space-y-4 mb-2">
                {/* Nombre de quien recibe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.reciver_name')}
                  </label>
                  <input
                    type="text"
                    name="recipient_name"
                    value={formData.recipient_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder={t('checkout.reciver_placeholder')}
                  />
                </div>

                {/* Teléfono de quien recibe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.reciver_phone')}
                  </label>
                  <input
                    type="tel"
                    name="recipient_phone"
                    value={formData.recipient_phone}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                      errors.recipient_phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="+1 234 567 890"
                  />
                  {errors.recipient_phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.recipient_phone}</p>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.address')} *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows={2}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none ${
                      errors.address ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={t('checkout.addressPlaceholder')}
                  />
                  {errors.address && (
                    <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('checkout.notes')}
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
                    placeholder={t('checkout.notesPlaceholder')}
                  />
                </div>
              </div>
            </div>
          </form>

          {/* Resumen del pedido */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-black mb-4">
                🛒 {t('checkout.orderSummary')}
              </h2>

              {/* Lista de productos */}
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                      {item.product_img_portada_url ? (
                        <img
                          src={getMediaUrl(item.product_img_portada_url) || ''}
                          alt={item.product_name_es}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-lg">📦</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-black truncate">
                        {item.product_name_es}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} × {formatPrice(item.precio_unitario)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>{t('checkout.subtotal')} ({cart.total_items} {t('checkout.products')})</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>

                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>{t('checkout.total')}</span>
                  <span className="text-primary">{formatPrice(cart.subtotal)}</span>
                </div>
              </div>

              {/* Información de pago */}
              <div className="bg-accent-15 rounded-xl p-4 mt-4">
                <p className="text-xs text-gray-700 leading-relaxed">
                  💳 <strong>{t('checkout.pagoStrong')}</strong> {t('checkout.pagoFin')}
                </p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={orderLoading}
                className="w-full btn-primary py-3 text-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {orderLoading ? (
                  <span className="flex items-center justify-center">
                    <LoadingSpinner size="sm" className="mr-2" />
                    {t('checkout.placingOrder')}
                  </span>
                ) : (
                  t('checkout.placeOrder')
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;