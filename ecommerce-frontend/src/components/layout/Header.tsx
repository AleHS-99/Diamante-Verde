// src/components/layout/Header.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useCurrencies } from '../../hooks/useCurrencies';
import CartDropdown from '../cart/CartDropdown';
import logoImage from '../../assets/images/logo.webp';
import { useAuth } from '../../hooks/useAuth';

const Header: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const { logoutUser } = useAuth();
  const { cart, toggleCart, isOpen, closeCart } = useCartStore();
  const { language, setLanguage } = useSettingsStore();
  const { currencies, currentCurrency, setCurrency } = useCurrencies();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown de moneda al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) {
        setIsCurrencyOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Función para verificar si una ruta está activa
  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  const handleUserClick = () => {
    if (isAuthenticated) {
      navigate('/account');
    } else {
      navigate('/login');
    }
  };

  const toggleLanguage = () => {
    const newLang = language === 'es' ? 'en' : 'es';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  const handleCurrencySelect = (currency: typeof currencies[0]) => {
    setCurrency(currency);
    setIsCurrencyOpen(false);
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo y Nombre */}
          <Link to="/" className="flex items-center space-x-2 group">
            <img 
              src={logoImage} 
              alt="Logo" 
              className="h-10 w-10 object-contain transition-transform group-hover:scale-110"
            />
            <span className="text-2xl font-bold text-primary">
              Diamante Verde
            </span>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`relative pb-1 font-medium transition-colors ${
                isActive('/') 
                  ? 'text-primary' 
                  : 'text-black hover:text-primary'
              }`}
            >
              {t('nav.home')}
              {isActive('/') && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary rounded-full" />
              )}
            </Link>
            
            <Link 
              to="/shop" 
              className={`relative pb-1 font-medium transition-colors ${
                isActive('/shop') 
                  ? 'text-primary' 
                  : 'text-black hover:text-primary'
              }`}
            >
              {t('nav.shop')}
              {isActive('/shop') && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary rounded-full" />
              )}
            </Link>
            
            <Link 
              to="/contact" 
              className={`relative pb-1 font-medium transition-colors ${
                isActive('/contact') 
                  ? 'text-primary' 
                  : 'text-black hover:text-primary'
              }`}
            >
              {t('nav.contact')}
              {isActive('/contact') && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary rounded-full" />
              )}
            </Link>
          </nav>

          {/* Acciones */}
          <div className="flex items-center space-x-4">
            {/* Selector de idioma */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 text-black hover:text-primary transition-colors"
              title={language === 'es' ? 'Switch to English' : 'Cambiar a Español'}
            >
              <span className="text-lg">{language === 'es' ? '🇪🇸' : '🇺🇸'}</span>
              <span className="hidden sm:inline text-sm font-medium">
                {language === 'es' ? 'ES' : 'EN'}
              </span>
            </button>

            {/* Selector de Moneda */}
            <div className="relative" ref={currencyRef}>
              <button
                onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
                className="flex items-center space-x-1 text-black hover:text-primary transition-colors"
              >
                <span className="text-sm font-medium">
                  {currentCurrency?.simbolo || '$'} {currentCurrency?.siglas || 'USD'}
                </span>
                <svg 
                  className={`w-4 h-4 transition-transform ${isCurrencyOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown de monedas */}
              {isCurrencyOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-2">
                    {currencies.filter(c => c.activo).map((currency) => (
                      <button
                        key={currency.id}
                        onClick={() => handleCurrencySelect(currency)}
                        className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                          currentCurrency?.id === currency.id
                            ? 'bg-primary-15 text-primary font-medium'
                            : 'hover:bg-gray-100 text-black'
                        }`}
                      >
                        {currency.flag_url && (
                          <img 
                            src={currency.flag_url.startsWith('http') 
                              ? currency.flag_url 
                              : `http://localhost:8000${currency.flag_url}`
                            } 
                            alt={currency.siglas} 
                            className="w-5 h-4 object-cover rounded"
                          />
                        )}
                        <span className="flex-1 text-left">{currency.siglas}</span>
                        <span className="text-sm text-gray-500">{currency.simbolo}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Icono de Usuario */}  
            <button
              onClick={handleUserClick}
              className="text-black hover:text-primary transition-colors relative hidden md:block"
              title={isAuthenticated ? t('nav.account') : t('nav.login')}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {isAuthenticated && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-white" />
              )}
            </button>

            {/* Carrito */}
            <div className="relative">
              <button
                onClick={toggleCart}
                className="relative mt-3 text-black hover:text-primary transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                {cart && cart.total_items > 0 && (
                  <span className="absolute -top-2 -right-2 bg-secondary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cart.total_items}
                  </span>
                )}
              </button>
              
              {/* Dropdown del carrito */}
              {isOpen && <CartDropdown onClose={closeCart} />}
            </div>

            {/* Botón menú móvil */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-black hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} 
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Menú móvil desplegable */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 bg-white">
            <nav className="flex flex-col space-y-2">
              <Link 
                to="/" 
                className={`px-4 py-3 rounded-lg transition-colors ${
                  isActive('/') 
                    ? 'bg-primary-15 text-primary font-medium' 
                    : 'text-black hover:bg-accent-15 hover:text-primary'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('nav.home')}
              </Link>
              <Link 
                to="/shop" 
                className={`px-4 py-3 rounded-lg transition-colors ${
                  isActive('/shop') 
                    ? 'bg-primary-15 text-primary font-medium' 
                    : 'text-black hover:bg-accent-15 hover:text-primary'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('nav.shop')}
              </Link>
              <Link 
                to="/contact" 
                className={`px-4 py-3 rounded-lg transition-colors ${
                  isActive('/contact') 
                    ? 'bg-primary-15 text-primary font-medium' 
                    : 'text-black hover:bg-accent-15 hover:text-primary'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('nav.contact')}
              </Link>
              
              <div className="border-t border-gray-200 pt-2 mt-2">
                <button
                  onClick={() => {
                    handleUserClick();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 rounded-lg text-black hover:bg-accent-15 hover:text-primary transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>
                    {isAuthenticated ? t('nav.account') : t('nav.login')}
                  </span>
                </button>
                
                {isAuthenticated && (
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }} 
                    className="w-full flex items-center space-x-2 px-4 py-3 rounded-lg text-black hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>{t('nav.logout')}</span>
                  </button>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;