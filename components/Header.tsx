
import React from 'react';
import { ShoppingCartIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3 flex items-center gap-3">
        <ShoppingCartIcon className="w-8 h-8 text-green-600"/>
        <h1 className="text-xl font-bold text-slate-800">Supermercado Rápido</h1>
      </div>
    </header>
  );
};

export default Header;
