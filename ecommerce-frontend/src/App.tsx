// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { queryClient } from './lib/query';
import { useAuthStore } from './stores/authStore';
import { useSettingsStore } from './stores/settingsStore';
import Layout from './components/layout/Layout';
import Home from './features/home/Home';
import './lib/i18n';


// Lazy loading para mejor performance
const Shop = React.lazy(() => import('./features/products/Shop'));
const Contact = React.lazy(() => import('./features/contact/Contact'));
const Login = React.lazy(() => import('./features/auth/Login'));
const Register = React.lazy(() => import('./features/auth/Register'));
const Account = React.lazy(() => import('./features/auth/Account'));
const CartPage = React.lazy(() => import('./features/cart/CartPage'));
const Checkout = React.lazy(() => import('./features/orders/Checkout'));
const LoadingSpinner = React.lazy(() => import('./components/ui/LoadingSpinner'));
const ProductDetailPage = React.lazy(() => import('./features/products/ProductDetail'));

function App() {
  const { i18n } = useTranslation();
  const { language } = useSettingsStore();
  const { setUser } = useAuthStore();

  // Sincronizar idioma al cargar la app
  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language, i18n]);

  // Verificar si hay usuario autenticado al cargar
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      // Aquí podrías hacer una llamada a /users/me/ para obtener los datos del usuario
      // Por ahora solo marcamos como autenticado
      useAuthStore.getState().setUser(null); // Mantenemos user null hasta obtener datos
      useAuthStore.setState({ isLoading: false });
    } else {
      useAuthStore.setState({ isLoading: false });
    }
  }, [setUser]);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <React.Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
              <LoadingSpinner size="lg" />
            </div>
          }>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="shop" element={<Shop />} />
                <Route path="contact" element={<Contact />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="account" element={<Account />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="product/:id" element={<ProductDetailPage />} />
              </Route>
            </Routes>
          </React.Suspense>
        </Router>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;