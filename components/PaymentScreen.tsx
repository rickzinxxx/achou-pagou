
import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';
import { CreditCardIcon, PixIcon, ArrowLeftIcon } from './Icons';

interface PaymentScreenProps {
  total: number;
  onSuccess: () => void;
  onBack: () => void;
}

const PaymentScreen: React.FC<PaymentScreenProps> = ({ total, onSuccess, onBack }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'pix' | 'card' | null>(null);

  const handlePayment = () => {
    if (!selectedMethod) return;
    
    setIsProcessing(true);
    // Simulate payment processing delay
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 2500);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg max-w-md mx-auto">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 mr-4">
            <ArrowLeftIcon className="w-6 h-6 text-slate-600"/>
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Pagamento</h2>
      </div>

      <div className="bg-slate-100 p-4 rounded-lg text-center mb-6">
        <p className="text-slate-600">Total a Pagar</p>
        <p className="text-4xl font-extrabold text-green-600">R$ {total.toFixed(2)}</p>
      </div>

      <div className="space-y-4 mb-8">
        <h3 className="font-semibold text-slate-700">Selecione o método de pagamento:</h3>
        <button
          onClick={() => setSelectedMethod('pix')}
          className={`w-full text-left p-4 border-2 rounded-lg flex items-center gap-4 transition-all ${selectedMethod === 'pix' ? 'border-green-500 bg-green-50' : 'border-slate-200'}`}
        >
          <PixIcon className="w-8 h-8 text-green-600" />
          <div>
            <span className="font-bold">PIX</span>
            <p className="text-sm text-slate-500">Pagamento instantâneo.</p>
          </div>
        </button>
        <button
          onClick={() => setSelectedMethod('card')}
          className={`w-full text-left p-4 border-2 rounded-lg flex items-center gap-4 transition-all ${selectedMethod === 'card' ? 'border-green-500 bg-green-50' : 'border-slate-200'}`}
        >
          <CreditCardIcon className="w-8 h-8 text-blue-600" />
          <div>
            <span className="font-bold">Cartão de Crédito/Débito</span>
            <p className="text-sm text-slate-500">Pagamento seguro.</p>
          </div>
        </button>
      </div>

      <button
        onClick={handlePayment}
        disabled={isProcessing || !selectedMethod}
        className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-green-700 transition shadow-lg disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {isProcessing ? <LoadingSpinner /> : `Pagar R$ ${total.toFixed(2)}`}
      </button>
    </div>
  );
};

export default PaymentScreen;
