// src/features/auth/Account.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useUserOrders } from '../../hooks/useUserOrders';
import { usePriceConverter } from '../../hooks/usePriceConverter';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

type Section = 'profile' | 'orders' | 'edit' | 'password' | 'orderDetail';

const Account: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { logoutUser } = useAuth();
  const { user, isSaving, error, success, updateProfile, changePassword, setSuccess } = useUserProfile();
  const { orders, isLoading: ordersLoading, selectedOrder, isLoadingDetail, fetchOrderDetail, clearSelectedOrder } = useUserOrders();
  const { formatPrice } = usePriceConverter();
  const [section, setSection] = useState<Section>('profile');

  // Estados del formulario de edición
  const [editForm, setEditForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Estados del formulario de cambio de contraseña
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    new_password2: '',
  });

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      username: editForm.username,
      email: editForm.email,
      phone: editForm.phone?.replace(/[\s\-\(\)]/g, '') || undefined,
    });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await changePassword(
      passwordForm.old_password,
      passwordForm.new_password,
      passwordForm.new_password2
    );
    if (success) {
      setPasswordForm({ old_password: '', new_password: '', new_password2: '' });
    }
  };

  const handleViewOrder = (orderId: string) => {
    fetchOrderDetail(orderId);
    setSection('orderDetail');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <span className="text-8xl mb-6 block">🔒</span>
        <h1 className="text-3xl font-bold text-black mb-4">Acceso Restringido</h1>
        <p className="text-gray-500 mb-8">Debes iniciar sesión para ver tu cuenta.</p>
        <Link to="/login" className="btn-primary">
          {t('auth.login.submit')}
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t('account.myAccount')} - MiTienda</title>
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="md:col-span-1">
            <div className="card p-6 space-y-2">
              <button
                onClick={() => { setSection('profile'); clearSelectedOrder(); setSuccess(null); }}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                  section === 'profile' ? 'bg-primary-15 text-primary' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                👤 {t('account.profile')}
              </button>
              <button
                onClick={() => { setSection('orders'); clearSelectedOrder(); setSuccess(null); }}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                  section === 'orders' ? 'bg-primary-15 text-primary' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                📦 {t('account.orders')}
              </button>
              <button
                onClick={() => { setSection('edit'); setSuccess(null); }}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                  section === 'edit' ? 'bg-primary-15 text-primary' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                ✏️ {t('account.editProfile')}
              </button>
              <button
                onClick={() => { setSection('password'); setSuccess(null); }}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                  section === 'password' ? 'bg-primary-15 text-primary' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                🔒 {t('account.changePassword')}
              </button>
              <hr className="border-gray-200" />
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 font-medium transition-colors"
              >
                🚪 Cerrar Sesión
              </button>
            </div>
          </aside>

          {/* Contenido principal */}
          <main className="md:col-span-3">
            {/* Mensajes */}
            {success && (
              <div className="bg-green-50 border border-green-300 rounded-xl p-4 mb-6">
                <p className="text-green-700 text-sm">{success}</p>
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-300 rounded-xl p-4 mb-6">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Perfil */}
            {section === 'profile' && user && (
              <div className="card p-6 md:p-8">
                <h2 className="text-2xl font-bold text-black mb-6">{t('account.personalInfo')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">{t('account.username')}</p>
                    <p className="text-lg font-semibold">{user.username}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{t('account.email')}</p>
                    <p className="text-lg font-semibold">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{t('account.phone')}</p>
                    <p className="text-lg font-semibold">{user.phone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{t('account.dateJoined')}</p>
                    <p className="text-lg font-semibold">{new Date(user.date_joined).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Editar Perfil */}
            {section === 'edit' && (
              <div className="card p-6 md:p-8">
                <h2 className="text-2xl font-bold text-black mb-6">{t('account.editProfile')}</h2>
                <form onSubmit={handleEditSubmit} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.username')}</label>
                    <input
                      type="text"
                      value={editForm.username}
                      onChange={(e) => setEditForm(p => ({ ...p, username: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.email')}</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm(p => ({ ...p, email: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.phone')}</label>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm(p => ({ ...p, phone: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  </div>
                  <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
                    {isSaving ? t('account.saving') : t('account.save')}
                  </button>
                </form>
              </div>
            )}

            {/* Cambiar Contraseña */}
            {section === 'password' && (
              <div className="card p-6 md:p-8">
                <h2 className="text-2xl font-bold text-black mb-6">{t('account.changePassword')}</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.currentPassword')}</label>
                    <input
                      type="password"
                      value={passwordForm.old_password}
                      onChange={(e) => setPasswordForm(p => ({ ...p, old_password: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.newPassword')}</label>
                    <input
                      type="password"
                      value={passwordForm.new_password}
                      onChange={(e) => setPasswordForm(p => ({ ...p, new_password: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('account.confirmNewPassword')}</label>
                    <input
                      type="password"
                      value={passwordForm.new_password2}
                      onChange={(e) => setPasswordForm(p => ({ ...p, new_password2: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      required
                    />
                  </div>
                  <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
                    {isSaving ? t('account.changingPassword') : t('account.changePasswordSubmit')}
                  </button>
                </form>
              </div>
            )}

            {/* Historial de Pedidos */}
            {section === 'orders' && (
              <div className="card p-6 md:p-8">
                <h2 className="text-2xl font-bold text-black mb-6">{t('account.orderHistory')}</h2>
                
                {ordersLoading ? (
                  <LoadingSpinner size="lg" />
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">📦</span>
                    <p className="text-gray-500 text-lg">{t('account.noOrders')}</p>
                    <p className="text-gray-400 text-sm mb-6">{t('account.noOrdersMessage')}</p>
                    <Link to="/shop" className="btn-primary">{t('account.startShopping')}</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border border-gray-200 rounded-xl p-4 hover:border-primary/30 transition-colors">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="flex items-center space-x-4">
                            <div>
                              <p className="font-semibold text-black">{t('account.orderNumber')}{order.order_number}</p>
                              <p className="text-sm text-gray-500">
                                {t('account.orderDate')}: {new Date(order.created_at).toLocaleDateString()}
                                {' · '}{order.total_items} {t('account.orderItems')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                              {t(`account.status.${order.status}`)}
                            </span>
                            <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                            <button
                              onClick={() => handleViewOrder(order.id)}
                              className="text-sm text-primary hover:underline"
                            >
                              {t('account.viewOrder')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Detalle de Pedido */}
            {section === 'orderDetail' && (
              <div className="card p-6 md:p-8">
                <button
                  onClick={() => setSection('orders')}
                  className="text-primary hover:underline text-sm mb-6 inline-block"
                >
                  ← {t('account.backToAccount')}
                </button>

                {isLoadingDetail ? (
                  <LoadingSpinner size="lg" />
                ) : selectedOrder ? (
                  <div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-black">{t('account.orderNumber')}{selectedOrder.order_number}</h2>
                        <p className="text-sm text-gray-500">
                          {t('account.orderDate')}: {new Date(selectedOrder.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium mt-2 sm:mt-0 ${getStatusColor(selectedOrder.status)}`}>
                        {t(`account.status.${selectedOrder.status}`)}
                      </span>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 mb-6">
                      <p><strong>Cliente:</strong> {selectedOrder.customer_name}</p>
                      <p><strong>Teléfono:</strong> {selectedOrder.customer_phone}</p>
                      <p><strong>Dirección:</strong> {selectedOrder.address}</p>
                      {selectedOrder.notes && <p><strong>Notas:</strong> {selectedOrder.notes}</p>}
                    </div>

                    <div className="space-y-3 mb-6">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-3 border-b pb-3">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                            {item.product_image_url && (
                              <img src={item.product_image_url.startsWith('http') ? item.product_image_url : `http://localhost:8000${item.product_image_url}`} alt={item.product_name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.product_name}</p>
                            <p className="text-xs text-gray-500">{item.quantity} × {formatPrice(item.product_price)}</p>
                          </div>
                          <span className="font-semibold">{formatPrice(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4 flex justify-between">
                      <span className="text-lg font-bold">{t('account.orderTotal')}</span>
                      <span className="text-2xl font-bold text-primary">{formatPrice(selectedOrder.total)}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default Account;