// src/features/contact/Contact.tsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useContactForm } from '../../hooks/useContactForm';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAuthStore } from '../../stores/authStore';

const Contact: React.FC = () => {
  const { t } = useTranslation();
  const { sendMessage, isLoading, isSuccess, error, resetForm } = useContactForm();

  const { isAuthenticated, user } = useAuthStore();

  const [formData, setFormData] = useState({
    name: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
      if (isAuthenticated && user) {
        setFormData(prev => ({
          ...prev,
          name: user.username || prev.name,
          email:user.email || prev.email,
          phone: user.phone || prev.phone,
        }));
      }
    }, [isAuthenticated, user]);

  // Números y emails de contacto (cámbialos por los reales)
  const whatsappNumber = '+53 54719933';
  const emailAddress = 'mipymediamanteverdesrl@gmail.com';
  const phoneNumber = '+53 54719933';

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = t('contact.requiredField');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('contact.requiredField');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('contact.invalidEmail');
    }

    if (formData.phone.trim() && !/^[\d\s\-\+\(\)]{7,}$/.test(formData.phone)) {
      newErrors.phone = t('contact.invalidPhone');
    }

    if (!formData.subject.trim()) {
      newErrors.subject = t('contact.requiredField');
    }

    if (!formData.message.trim()) {
      newErrors.message = t('contact.requiredField');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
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

    await sendMessage(formData);
  };

  const handleNewMessage = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    });
    setErrors({});
    resetForm();
  };

  return (
    <>
      <Helmet>
        <title>{t('contact.title')} - Diamante Verde</title>
        <meta name="description" content="Contacta con nosotros para cualquier consulta" />
      </Helmet>

      {/* Banner superior */}
      <div className="bg-linear-to-r from-primary to-primary-85 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('contact.title')}</h1>
          <p className="text-white/80">{t('contact.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información de contacto */}
          <div className="lg:col-span-1 space-y-6">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="card p-6 flex items-center space-x-4 hover:shadow-lg transition-shadow group cursor-pointer"
            >
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shrink-0">
                <span className="text-2xl">💬</span>
              </div>
              <div>
                <h3 className="font-semibold text-black group-hover:text-primary transition-colors">
                  WhatsApp
                </h3>
                <p className="text-sm text-gray-500">{t('contact.whatsapp')}</p>
                <p className="text-sm text-primary font-medium">{whatsappNumber}</p>
              </div>
            </a>

            {/* Email */}
            <a
              href={`mailto:${emailAddress}`}
              className="card p-6 flex items-center space-x-4 hover:shadow-lg transition-shadow group cursor-pointer"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                <span className="text-2xl">📧</span>
              </div>
              <div>
                <h3 className="font-semibold text-black group-hover:text-primary transition-colors">
                  Email
                </h3>
                <p className="text-sm text-gray-500">{t('contact.email')}</p>
                <p className="text-sm text-primary font-medium">{emailAddress}</p>
              </div>
            </a>

            {/* Teléfono */}
            <a
              href={`tel:${phoneNumber.replace(/\s/g, '')}`}
              className="card p-6 flex items-center space-x-4 hover:shadow-lg transition-shadow group cursor-pointer"
            >
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center shrink-0">
                <span className="text-2xl">📞</span>
              </div>
              <div>
                <h3 className="font-semibold text-black group-hover:text-primary transition-colors">
                  {t('contact.call')}
                </h3>
                <p className="text-sm text-gray-500">{t('contact.businessHours')}</p>
                <p className="text-sm text-primary font-medium">{phoneNumber}</p>
              </div>
            </a>

            {/* Horario */}
            <div className="card p-6">
              <h3 className="font-semibold text-black mb-2">🕐 {t('contact.businessHours')}</h3>
              <p className="text-sm text-gray-600 whitespace-pre-line">
                {t('contact.businessHoursText')}
              </p>
            </div>
          </div>

          {/* Formulario */}
          <div className="lg:col-span-2">
            <div className="card p-6 md:p-8">
              {isSuccess ? (
                <div className="text-center py-12">
                  <span className="text-7xl mb-6 block">✅</span>
                  <h2 className="text-2xl font-bold text-black mb-4">
                    {t('contact.success')}
                  </h2>
                  <p className="text-gray-500 mb-8">
                    {t('contact.successMessage')}
                  </p>
                  <button
                    onClick={handleNewMessage}
                    className="btn-primary"
                  >
                    {t('contact.another')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div className="bg-red-50 border border-red-300 rounded-xl p-4">
                      <p className="text-red-700 text-sm">{t('contact.error')}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Nombre */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('contact.form.name')} *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                          errors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder={t('contact.form.namePlaceholder')}
                      />
                      {errors.name && (
                        <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('contact.form.email')} *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder={t('contact.form.emailPlaceholder')}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('contact.form.phone')}
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                        errors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder={t('contact.form.phonePlaceholder')}
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                    )}
                  </div>

                  {/* Asunto */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('contact.form.subject')} *
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${
                        errors.subject ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder={t('contact.form.subjectPlaceholder')}
                    />
                    {errors.subject && (
                      <p className="text-red-500 text-xs mt-1">{errors.subject}</p>
                    )}
                  </div>

                  {/* Mensaje */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('contact.form.message')} *
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={5}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none ${
                        errors.message ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder={t('contact.form.messagePlaceholder')}
                    />
                    {errors.message && (
                      <p className="text-red-500 text-xs mt-1">{errors.message}</p>
                    )}
                  </div>

                  {/* Botón enviar */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <LoadingSpinner size="sm" className="mr-2" />
                        {t('contact.form.sending')}
                      </span>
                    ) : (
                      t('contact.form.send')
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;