import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { ArrowLeft, Play, ShoppingCart, MessageCircle } from 'lucide-react';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, settings, addToCart } = useData();
  const [activeMedia, setActiveMedia] = useState<'image1' | 'image2' | 'video'>('image1');

  const product = products.find(p => p.id === id);
  const isPremium = settings.themeMode === 'premium';

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Produto não encontrado</h2>
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o catálogo
        </Link>
      </div>
    );
  }

  const handleQuoteClick = () => {
    const message = `Olá, gostaria de um orçamento.\n\nProduto: *${product.name}*\nQuantidade: 1\nPreço unitário: R$ ${product.price.toFixed(2)}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  const renderActiveMedia = () => {
    if (activeMedia === 'video' && product.videoUrl) {
      if (product.videoUrl.includes('youtube.com') || product.videoUrl.includes('youtu.be')) {
        const videoId = product.videoUrl.split('v=')[1] || product.videoUrl.split('youtu.be/')[1];
        const ampersandPosition = videoId?.indexOf('&');
        const cleanId = ampersandPosition !== -1 ? videoId?.substring(0, ampersandPosition) : videoId;
        return (
          <iframe
            className="w-full h-full object-cover"
            src={`https://www.youtube.com/embed/${cleanId}?autoplay=1`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        );
      }
      return (
        <video 
          className="w-full h-full object-cover" 
          controls 
          autoPlay 
          muted 
          loop
          playsInline
        >
          <source src={product.videoUrl} type="video/mp4" />
          Seu navegador não suporta vídeos.
        </video>
      );
    }
    
    const src = activeMedia === 'image1' ? product.image1 : product.image2;
    return (
      <img
        src={src}
        alt={product.name}
        className="w-full h-full object-cover object-center"
        referrerPolicy="no-referrer"
      />
    );
  };

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 ${isPremium ? 'font-serif' : 'font-sans'}`}>
      <div className="mb-8">
        <Link to="/" className={`inline-flex items-center text-sm ${isPremium ? 'uppercase tracking-widest text-gray-500 hover:text-black' : 'text-gray-600 hover:text-gray-900'}`}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Link>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
        {/* Media Gallery */}
        <div className="flex flex-col-reverse lg:flex-row gap-4 lg:gap-6">
          {/* Thumbnails */}
          <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto hide-scrollbar lg:w-24 flex-shrink-0">
            <button
              onClick={() => setActiveMedia('image1')}
              className={`relative aspect-[3/4] w-20 lg:w-full flex-shrink-0 overflow-hidden ${activeMedia === 'image1' ? 'ring-2 ring-black' : 'opacity-70 hover:opacity-100'} transition-all`}
            >
              <img src={product.image1} alt="Thumbnail 1" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </button>
            
            {product.image2 && (
              <button
                onClick={() => setActiveMedia('image2')}
                className={`relative aspect-[3/4] w-20 lg:w-full flex-shrink-0 overflow-hidden ${activeMedia === 'image2' ? 'ring-2 ring-black' : 'opacity-70 hover:opacity-100'} transition-all`}
              >
                <img src={product.image2} alt="Thumbnail 2" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            )}
            
            {product.videoUrl && (
              <button
                onClick={() => setActiveMedia('video')}
                className={`relative aspect-[3/4] w-20 lg:w-full flex-shrink-0 overflow-hidden bg-gray-100 flex items-center justify-center ${activeMedia === 'video' ? 'ring-2 ring-black' : 'opacity-70 hover:opacity-100'} transition-all`}
              >
                <Play className="h-6 w-6 text-gray-600" />
              </button>
            )}
          </div>

          {/* Main Media */}
          <div className={`relative w-full aspect-[3/4] lg:aspect-[4/5] overflow-hidden ${isPremium ? 'bg-gray-50' : 'bg-gray-100 rounded-xl'}`}>
            {renderActiveMedia()}
          </div>
        </div>

        {/* Product Info */}
        <div className="mt-10 px-4 sm:px-0 lg:mt-0">
          <h1 className={`${isPremium ? 'text-3xl sm:text-4xl font-light tracking-wide text-gray-900' : 'text-3xl font-bold text-gray-900'}`}>
            {product.name}
          </h1>
          
          <div className="mt-4">
            <p className={`${isPremium ? 'text-2xl text-gray-600' : 'text-2xl font-bold text-gray-900'}`}>
              R$ {product.price.toFixed(2)}
            </p>
          </div>

          <div className="mt-8">
            <h3 className="sr-only">Descrição</h3>
            <div className={`space-y-6 ${isPremium ? 'text-base text-gray-600 leading-relaxed' : 'text-sm text-gray-700'}`}>
              <p>{product.description || 'Sem descrição detalhada.'}</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => addToCart(product)}
              style={{ backgroundColor: settings.primaryColor }}
              className={`flex-1 flex items-center justify-center px-8 py-4 text-base font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isPremium 
                  ? 'hover:opacity-80 uppercase tracking-widest' 
                  : 'rounded-lg hover:opacity-90 shadow-md'
              }`}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Adicionar ao Carrinho
            </button>
            <button
              onClick={handleQuoteClick}
              style={{ borderColor: settings.primaryColor, color: settings.primaryColor }}
              className={`flex-1 flex items-center justify-center px-8 py-4 text-base font-medium transition-colors bg-white border focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isPremium 
                  ? 'hover:bg-gray-50 uppercase tracking-widest' 
                  : 'hover:bg-gray-50 rounded-lg shadow-sm'
              }`}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Solicitar Orçamento
            </button>
          </div>
          
          {isPremium && (
            <div className="mt-12 border-t border-gray-200 pt-8">
              <div className="flex items-center text-sm text-gray-500 uppercase tracking-widest">
                <span className="mr-4">Compartilhar</span>
                <div className="flex space-x-4">
                  <a href="#" className="hover:text-black">FB</a>
                  <a href="#" className="hover:text-black">IG</a>
                  <a href="#" className="hover:text-black">WA</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
