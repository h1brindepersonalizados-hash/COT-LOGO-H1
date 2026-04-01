import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { ShoppingBag, Menu, X, Settings, Instagram, Facebook, MapPin, Mail, Phone } from 'lucide-react';
import { CartDrawer } from './CartDrawer';

export const Layout: React.FC = () => {
  const { settings, cart } = useData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const isPremium = settings.themeMode === 'premium';
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={`min-h-screen flex flex-col ${isPremium ? 'bg-[#f5f2ed] font-serif' : 'bg-gray-50 font-sans'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 ${isPremium ? 'bg-white/80 backdrop-blur-md border-b border-gray-200' : 'bg-white shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-2">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt={settings.storeName} className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <ShoppingBag className="h-6 w-6" style={{ color: settings.primaryColor }} />
                )}
                <span className={`font-bold text-xl ${isPremium ? 'uppercase tracking-widest text-gray-900' : 'text-gray-800'}`}>
                  {settings.storeName}
                </span>
              </Link>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex space-x-8 items-center">
              <Link to="/" className={`text-sm ${isPremium ? 'uppercase tracking-widest text-gray-600 hover:text-black' : 'text-gray-600 hover:text-gray-900'}`}>Início</Link>
              <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className={`text-sm ${isPremium ? 'uppercase tracking-widest text-gray-600 hover:text-black' : 'text-gray-600 hover:text-gray-900'}`}>
                Contato
              </a>
              <button 
                onClick={() => setIsCartOpen(true)}
                className={`relative p-2 ${isPremium ? 'text-gray-900 hover:text-gray-600' : 'text-gray-600 hover:text-indigo-600'}`}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span 
                    className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 rounded-full"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    {cartItemCount}
                  </span>
                )}
              </button>
              <Link to="/admin/login" className="text-gray-400 hover:text-gray-600 transition-colors ml-4" title="Configurações (Admin)">
                <Settings className="h-5 w-5" />
              </Link>
            </nav>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center space-x-4">
              <button 
                onClick={() => setIsCartOpen(true)}
                className={`relative p-2 ${isPremium ? 'text-gray-900 hover:text-gray-600' : 'text-gray-600 hover:text-indigo-600'}`}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span 
                    className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 rounded-full"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    {cartItemCount}
                  </span>
                )}
              </button>
              <Link to="/admin/login" className="text-gray-400 hover:text-gray-600">
                <Settings className="h-5 w-5" />
              </Link>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-600 hover:text-gray-900 focus:outline-none"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Início</Link>
              <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Contato</a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className={`mt-auto ${isPremium ? 'bg-black text-white' : 'bg-gray-900 text-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={settings.storeName} className="h-10 w-auto object-contain mb-4 filter brightness-0 invert" referrerPolicy="no-referrer" />
              ) : (
                <h3 className={`text-xl mb-4 ${isPremium ? 'font-light tracking-widest uppercase' : 'font-bold'}`}>
                  {settings.storeName}
                </h3>
              )}
              <p className="text-gray-400 text-sm">
                Catálogo digital de produtos. Encontre as melhores ofertas e novidades.
              </p>
            </div>
            
            <div>
              <h4 className={`text-lg mb-4 ${isPremium ? 'font-light tracking-wider uppercase text-sm' : 'font-semibold'}`}>
                Contato
              </h4>
              <ul className="space-y-3 text-gray-400 text-sm">
                {settings.whatsappNumber && (
                  <li className="flex items-center">
                    <Phone className="w-4 h-4 mr-2" />
                    <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                      WhatsApp
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li className="flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">
                      {settings.email}
                    </a>
                  </li>
                )}
                {settings.address && (
                  <li className="flex items-start">
                    <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{settings.address}</span>
                  </li>
                )}
              </ul>
            </div>
            
            <div>
              <h4 className={`text-lg mb-4 ${isPremium ? 'font-light tracking-wider uppercase text-sm' : 'font-semibold'}`}>
                Redes Sociais
              </h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Instagram className="h-6 w-6" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Facebook className="h-6 w-6" />
                </a>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            <p>&copy; {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
};
