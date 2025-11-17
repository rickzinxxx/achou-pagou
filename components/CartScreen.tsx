
import React, { useState, useEffect } from 'react';
import { CartItem, ProductSuggestion } from '../types';
import { fetchProductSuggestions } from '../services/geminiService';
import { TrashIcon, PlusIcon, MinusIcon, SparklesIcon, ShoppingBagIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface CartScreenProps {
  cartItems: CartItem[];
  totals: { subtotal: number; tax: number; total: number; };
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

const CartItemRow: React.FC<{ item: CartItem, onUpdateQuantity: CartScreenProps['onUpdateQuantity'], onRemoveItem: CartScreenProps['onRemoveItem'] }> = ({ item, onUpdateQuantity, onRemoveItem }) => {
    return (
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm">
          <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
          <div className="flex-grow">
            <h3 className="font-bold">{item.name}</h3>
            <p className="text-sm text-slate-500">R$ {item.price.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-full bg-slate-200 hover:bg-slate-300">
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-semibold">{item.quantity}</span>
            <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-full bg-slate-200 hover:bg-slate-300">
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => onRemoveItem(item.id)} className="text-red-500 hover:text-red-700 ml-2">
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
    )
}


const CartScreen: React.FC<CartScreenProps> = ({ cartItems, totals, onUpdateQuantity, onRemoveItem, onCheckout }) => {
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (cartItems.length > 0) {
      setIsLoading(true);
      fetchProductSuggestions(cartItems)
        .then(setSuggestions)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      setSuggestions([]);
    }
  }, [cartItems]);
  
  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingBagIcon className="w-24 h-24 mx-auto text-slate-300" />
        <h2 className="mt-4 text-2xl font-bold text-slate-700">Seu carrinho está vazio</h2>
        <p className="mt-2 text-slate-500">Comece a escanear produtos para adicioná-los aqui.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-3xl font-extrabold text-slate-800">Seu Carrinho</h2>
      <div className="flex flex-col gap-3">
        {cartItems.map(item => <CartItemRow key={item.id} item={item} onUpdateQuantity={onUpdateQuantity} onRemoveItem={onRemoveItem} />)}
      </div>

      {isLoading && <div className="flex justify-center p-4"><LoadingSpinner /></div>}
      
      {suggestions.length > 0 && (
         <div className="bg-green-50 border border-green-200 p-4 rounded-xl">
            <h3 className="font-bold text-lg text-green-800 flex items-center gap-2 mb-3">
              <SparklesIcon className="w-5 h-5" />
              Sugestões para você
            </h3>
            <div className="space-y-2">
              {suggestions.map((s, i) => (
                <div key={i} className="p-3 bg-white rounded-lg">
                  <p className="font-semibold">{s.productName}</p>
                  <p className="text-sm text-slate-600">{s.reason}</p>
                </div>
              ))}
            </div>
          </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-md space-y-3 mt-4">
        <h3 className="text-xl font-bold">Resumo do Pedido</h3>
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="font-medium">R$ {totals.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Taxas</span>
          <span className="font-medium">R$ {totals.tax.toFixed(2)}</span>
        </div>
        <hr className="my-2"/>
        <div className="flex justify-between text-slate-800 font-bold text-xl">
          <span>Total</span>
          <span>R$ {totals.total.toFixed(2)}</span>
        </div>
        <button 
          onClick={onCheckout}
          className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-green-700 transition shadow-lg"
        >
          Ir para o Pagamento
        </button>
      </div>
    </div>
  );
};

export default CartScreen;
