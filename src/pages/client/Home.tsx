import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingCart } from 'lucide-react';

export const Home: React.FC = () => {
  const { products, categories, settings, addToCart } = useData();
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const isPremium = settings.themeMode === 'premium';

  const filteredProducts = activeCategory === 'all' 
    ? products 
    : products.filter(p => p.categoryId === activeCategory);

  const handleQuoteClick = (e: React.MouseEvent, productName: string, price: number) => {
    e.preventDefault();
    const message = `Olá, gostaria de um orçamento.\n\nProduto: *${productName}*\nQuantidade: 1\nPreço unitário: R$ ${price.toFixed(2)}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    addToCart(product);
  };

  return (
    <div className="pb-16">
      {/* Banner */}
      {settings.bannerUrl && (
        <div className={`relative w-full ${isPremium ? 'h-[60vh] md:h-[80vh]' : 'h-64 md:h-96'}`}>
          <img 
            src={settings.bannerUrl} 
            alt="Banner" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="text-center px-4">
              <h1 className={`text-white mb-4 ${isPremium ? 'text-4xl md:text-6xl font-serif font-light tracking-wide' : 'text-3xl md:text-5xl font-bold'}`}>
                {settings.welcomeText || 'Nova Coleção'}
              </h1>
              {isPremium && (
                <div className="w-24 h-px bg-white mx-auto mt-6"></div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {/* Categories */}
        <div className={`flex overflow-x-auto hide-scrollbar mb-12 ${isPremium ? 'justify-center space-x-8 border-b border-gray-200 pb-4' : 'space-x-4'}`}>
          <button
            onClick={() => setActiveCategory('all')}
            className={`whitespace-nowrap px-4 py-2 transition-all ${
              activeCategory === 'all'
                ? isPremium 
                  ? 'text-black border-b-2 border-black font-medium' 
                  : 'bg-black text-white rounded-full'
                : isPremium
                  ? 'text-gray-400 hover:text-black'
                  : 'bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200'
            } ${isPremium ? 'uppercase tracking-widest text-xs' : 'text-sm font-medium'}`}
          >
            Todos
          </button>
          {categories.sort((a,b) => a.order - b.order).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`whitespace-nowrap px-4 py-2 transition-all ${
                activeCategory === cat.id
                  ? isPremium 
                    ? 'text-black border-b-2 border-black font-medium' 
                    : 'bg-black text-white rounded-full'
                  : isPremium
                    ? 'text-gray-400 hover:text-black'
                    : 'bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200'
              } ${isPremium ? 'uppercase tracking-widest text-xs' : 'text-sm font-medium'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12`}>
          {filteredProducts.map((product) => (
            <Link key={product.id} to={`/product/${product.id}`} className="group block flex flex-col h-full">
              <div className={`relative w-full aspect-[3/4] overflow-hidden ${isPremium ? 'bg-gray-100' : 'bg-gray-100 rounded-lg'}`}>
                <img
                  src={product.image1}
                  alt={product.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                {product.isPromotion && (
                  <div className={`absolute top-2 left-2 px-2 py-1 text-xs font-bold ${isPremium ? 'bg-black text-white uppercase tracking-wider' : 'bg-red-500 text-white rounded'}`}>
                    Promoção
                  </div>
                )}
              </div>
              <div className="mt-4 flex flex-col flex-grow items-center text-center">
                <h3 className={`text-sm ${isPremium ? 'text-gray-900 font-serif' : 'text-gray-700 font-medium'}`}>
                  {product.name}
                </h3>
                <p className={`mt-1 mb-4 text-sm ${isPremium ? 'text-gray-500' : 'text-gray-900 font-bold'}`}>
                  R$ {product.price.toFixed(2)}
                </p>
                <div className="mt-auto w-full flex flex-col gap-2">
                  <button
                    onClick={(e) => handleAddToCart(e, product)}
                    style={{ backgroundColor: settings.primaryColor }}
                    className={`w-full flex items-center justify-center py-2 px-4 text-xs font-medium transition-colors text-white ${
                      isPremium 
                        ? 'hover:opacity-80 uppercase tracking-widest' 
                        : 'rounded-md hover:opacity-90'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Adicionar ao Carrinho
                  </button>
                  <button
                    onClick={(e) => handleQuoteClick(e, product.name, product.price)}
                    style={{ borderColor: settings.primaryColor, color: settings.primaryColor }}
                    className={`w-full flex items-center justify-center py-2 px-4 text-xs font-medium transition-colors bg-white border ${
                      isPremium 
                        ? 'hover:bg-gray-50 uppercase tracking-widest' 
                        : 'rounded-md hover:bg-gray-50'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Solicitar Orçamento
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            Nenhum produto encontrado nesta categoria.
          </div>
        )}
      </div>
    </div>
  );
};
