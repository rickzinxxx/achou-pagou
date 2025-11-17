
import React from 'react';
import { ShoppingCartIcon } from './Icons';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center">
      <div className="bg-green-100 text-green-600 rounded-full p-6 mb-6">
        <ShoppingCartIcon className="w-16 h-16" />
      </div>
      <h1 className="text-4xl font-bold text-slate-800 mb-2">Bem-vindo ao Supermercado Rápido</h1>
      <p className="text-lg text-slate-600 mb-8 max-w-md">
        Escaneie, pague e pronto! A sua forma de fazer compras, sem filas.
      </p>
      <button
        onClick={onStart}
        className="bg-green-600 text-white font-bold py-4 px-8 rounded-full text-lg hover:bg-green-700 transition-transform transform hover:scale-105 shadow-lg"
      >
        Começar a Comprar
      </button>
    </div>
  );
};

export default WelcomeScreen;
