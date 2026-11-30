// src/components/home/Hero.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Imágenes placeholder - reemplázalas con tus propias imágenes
import heroMainImage from '../../assets/images/hero-main.webp';
import heroCardImage from '../../assets/images/hero-card.webp';

const Hero: React.FC = () => {
  const { t } = useTranslation();
  const features = [
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor" 
          className="w-8 h-8">
        <path strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M3 7h10v7h8l-2-4h-6V7H3zM5 16a2 2 0 104 0 2 2 0 00-4 0zm10 0a2 2 0 104 0 2 2 0 00-4 0z" />
      </svg>
      ),
      titleKey: 'hero.features.fastShipping.title',
      
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      titleKey: 'hero.features.wideVariety.title',
      
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      titleKey: 'hero.features.bestPrices.title',
      
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zM8.5 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM16.5 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
        </svg>
      ),
      titleKey: 'hero.features.activeSupport.title',
      
    },
  ];

  return (
    <section className="container mx-auto px-4 py-8 md:py-6">
      <div className="flex flex-col md:flex-row gap-4 md:gap-6">
        {/* Columna Izquierda - 3 Cards */}
        <div className="w-full md:w-1/2 flex flex-col gap-2">
          {/* Card Principal - Título, subtítulo y botón */}
          <div className="bg-accent-15 rounded-2xl p-6 md:p-8 flex flex-col justify-center flex-1">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-black mb-4 leading-tight">
              {t('hero.title')}
            </h1>
            <p className="text-base md:text-lg text-gray-700 mb-6">
              {t('hero.subtitle')}
            </p>
            <Link
              to="/shop"
              className="btn-primary self-center text-sm md:text-base rounded-2xl"
            >
              {t('hero.cta')}
            </Link>
          </div>

          {/* Cards Inferiores */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Card con Imagen */}
            <div className="bg-accent-15 rounded-2xl flex items-center justify-center flex-1 overflow-hidden">
              <img 
                src={heroCardImage} 
                alt="Hero card" 
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            {/* Card con Segundo Subtítulo */}
            <div className="bg-accent-15 rounded-2xl p-4 md:p-6 flex items-center justify-center flex-1 ">
              <p className="text-base md:text-lg font-medium text-center text-gray-700">
                {t('hero.subtitle2')}
              </p>
            </div>
          </div>
        </div>

        {/* Columna Derecha - Imagen Principal */}
        <div className="w-full md:w-1/2 rounded-2xl overflow-hidden flex items-center justify-center">
          <img 
            src={heroMainImage} 
            alt="Hero main" 
            className="w-full h-full md:w-150 md:h-150 object-cover rounded-2xl"
          />
        </div>
      </div>
      {/* Franja de Características */}
      <div className='flex'>
        <div className="container mx-auto px-4 py-6 md:py-8 md:mx-24">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="flex items-center space-x-3 p-3 rounded-xl hover:bg-accent-15 border border-accent-15 transition-colors duration-300 group"
              >
                <div className="text-primary group-hover:text-primary-85 transition-colors duration-300 shrink-0">
                  {feature.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm md:text-base font-semibold text-black">
                    {t(feature.titleKey)}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;