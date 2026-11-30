// src/components/cart/CartDropdown.tsx
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '../../stores/cartStore';
import { usePriceConverter } from '../../hooks/usePriceConverter';

interface CartDropdownProps {
  onClose: () => void;
}

const CartDropdown: React.FC<CartDropdownProps> = ({ onClose }) => {
  const { t } = useTranslation();
  const { cart } = useCartStore();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { formatPrice } = usePriceConverter();

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!cart || cart.items.length === 0) {
    return (
      <div 
        ref={dropdownRef}
        className="absolute right-0 top-full mt-2 w-72 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
      >
        <div className="p-4 text-center text-gray-500">
          <p className="text-lg mb-2">🛒</p>
          <p>{t('cart.empty')}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={dropdownRef}
      className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
    >
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 text-black">
          {t('cart.title')} ({cart.total_items})
        </h3>
        
        <div className="space-y-4 max-h-64 overflow-y-auto">
          {cart.items.map((item) => (
            <div key={item.id} className="flex items-center space-x-3">
              {item.imagen_mini ? (
                <img
                  src={item.imagen_mini.startsWith('http')
                    ? item.imagen_mini 
                    : `http://localhost:8000${item.imagen_mini}`
                  }
                  alt={item.nombre_es}
                  className="w-12 h-12 object-cover rounded"
                />
              ) : (
                <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                  <span className="text-gray-400 text-xs">No img</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate text-black">
                  {item.nombre_es}
                </p>
                <p className="text-sm text-gray-500">
                  {item.cantidad} × {formatPrice(item.precio_unitario)}
                </p>
              </div>
              <p className="text-sm font-semibold text-primary">
                {formatPrice((item.cantidad*item.precio_unitario))}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t mt-4 pt-4">
          <div className="flex justify-between mb-4">
            <span className="font-semibold text-black">{t('cart.total')}</span>
            <span className="font-bold text-lg text-primary">
              {formatPrice(cart.subtotal)}
            </span>
          </div>
          
          <div className="space-y-2">
            <Link
              to="/cart"
              onClick={onClose}
              className="block w-full text-center bg-gray-100 text-black py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              {t('cart.title')}
            </Link>
            <Link
              to="/checkout"
              onClick={onClose}
              className="block w-full text-center btn-primary py-2 text-sm"
            >
              {t('cart.checkout')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartDropdown;