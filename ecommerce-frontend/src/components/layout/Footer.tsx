// src/components/layout/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import logoImage from '../../assets/images/logo.webp';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo y Descripción */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <img 
                src={logoImage} 
                alt="Logo" 
                className="h-10 w-10 object-contain"
              />
              <span className="text-2xl font-bold text-primary">
                Diamante Verde
              </span>
            </div>
            <p className="text-gray-400 mb-4">
              Queremos saber mas de ti
            </p>
            <div>
            <ul className="space-y-2">
              <li className='text-secondary'>phone1:&nbsp;
                <Link to="wa.me/5354719933" className="text-gray-400 hover:text-primary transition-colors">
                  +53 54719933
                </Link>
              </li>
              <li className='text-secondary'>phone2:&nbsp;
                <Link to="/contact" className="text-gray-400 hover:text-primary transition-colors">
                  +53 52449724
                </Link>
              </li>
              <li className='text-secondary'>mail:&nbsp;
                <Link to="/faq" className="text-gray-400 hover:text-primary transition-colors">
                  mypimediamanteverde@gmail.com
                </Link>
              </li>
            </ul>
          </div>

          </div>

          {/* Enlaces Rápidos */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-secondary">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-primary transition-colors">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-gray-400 hover:text-primary transition-colors">
                  {t('nav.shop')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-400 hover:text-primary transition-colors">
                  {t('footer.contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-secondary">
              Legal
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/terms" className="text-gray-400 hover:text-primary transition-colors">
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-400 hover:text-primary transition-colors">
                  {t('footer.privacy')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>© {currentYear} Diamante Verde {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;