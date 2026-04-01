import React, { useState } from 'react';
import { useData, Coupon } from '../contexts/DataContext';
import { X, Plus, Minus, ShoppingBag, Tag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { cart, updateCartQuantity, removeFromCart, settings, clearCart, validateCoupon } = useData();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = appliedCoupon ? (subtotal * appliedCoupon.value) / 100 : 0;
  const total = subtotal - discount;

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponCode.trim()) return;

    setIsApplyingCoupon(true);
    const coupon = await validateCoupon(couponCode);
    setIsApplyingCoupon(false);
    
    if (!coupon) {
      setCouponError('Cupom inválido.');
      return;
    }

    if (!coupon.active) {
      setCouponError('Este cupom não está mais ativo.');
      return;
    }

    setAppliedCoupon(coupon);
    setCouponCode('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    let message = `Olá! Gostaria de finalizar meu pedido:\n\n`;
    
    cart.forEach(item => {
      message += `*${item.quantity}x* ${item.product.name} - R$ ${(item.product.price * item.quantity).toFixed(2)}\n`;
    });
    
    message += `\n*Subtotal: R$ ${subtotal.toFixed(2)}*`;
    if (appliedCoupon) {
      message += `\n*Desconto (${appliedCoupon.value}%): -R$ ${discount.toFixed(2)}*`;
    }
    message += `\n*Total: R$ ${total.toFixed(2)}*`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`, '_blank');
    
    // Optional: clear cart after checkout
    // clearCart();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} />
      
      <div className="fixed inset-y-0 right-0 max-w-md w-full flex">
        <div className="w-full h-full bg-white shadow-xl flex flex-col">
          <div className="flex items-center justify-between px-4 py-6 sm:px-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Carrinho de Compras
            </h2>
            <button
              type="button"
              className="text-gray-400 hover:text-gray-500"
              onClick={onClose}
            >
              <span className="sr-only">Fechar painel</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <ShoppingBag className="w-12 h-12 mb-4 text-gray-300" />
                <p>Seu carrinho está vazio.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {cart.map((item) => (
                  <li key={item.product.id} className="py-6 flex">
                    <div className="flex-shrink-0 w-20 h-24 border border-gray-200 rounded-md overflow-hidden">
                      <img
                        src={item.product.image1}
                        alt={item.product.name}
                        className="w-full h-full object-center object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="ml-4 flex-1 flex flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900">
                          <h3 className="line-clamp-2">{item.product.name}</h3>
                          <p className="ml-4 whitespace-nowrap">R$ {(item.product.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="flex-1 flex items-end justify-between text-sm">
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3 py-1 text-gray-900 font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex">
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="font-medium text-red-600 hover:text-red-500"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-gray-200 px-4 py-6 sm:px-6 bg-gray-50">
              {/* Cupom Section */}
              <div className="mb-6">
                {!appliedCoupon ? (
                  <div>
                    <label htmlFor="coupon" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Tag className="w-4 h-4 mr-1" />
                      Cupom de Desconto
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        id="coupon"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Insira o código"
                        className="flex-1 min-w-0 block w-full px-3 py-2 rounded-md border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={isApplyingCoupon}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                        {isApplyingCoupon ? 'Aplicando...' : 'Aplicar'}
                      </button>
                    </div>
                    {couponError && <p className="mt-2 text-sm text-red-600">{couponError}</p>}
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 px-4 py-3 rounded-md border border-green-200">
                    <div className="flex items-center">
                      <Tag className="w-4 h-4 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-800">
                        Cupom {appliedCoupon.code} aplicado (-{appliedCoupon.value}%)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Remover
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-base text-gray-600">
                  <p>Subtotal</p>
                  <p>R$ {subtotal.toFixed(2)}</p>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-base text-green-600">
                    <p>Desconto</p>
                    <p>- R$ {discount.toFixed(2)}</p>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <p>Total</p>
                  <p>R$ {total.toFixed(2)}</p>
                </div>
              </div>
              
              <p className="mt-0.5 text-sm text-gray-500 mb-6">
                O pagamento e a entrega serão combinados pelo WhatsApp.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleCheckout}
                  className="w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-green-600 hover:bg-green-700"
                >
                  Finalizar pedido no WhatsApp
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
