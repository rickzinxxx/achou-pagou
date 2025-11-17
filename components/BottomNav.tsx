
import React from 'react';
import { BarcodeIcon, ShoppingCartIcon } from './Icons';

type ActiveView = 'scanner' | 'cart';

interface BottomNavProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  cartItemCount: number;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onViewChange, cartItemCount }) => {
  const navItems = [
    { view: 'scanner' as ActiveView, label: 'Escanear', icon: BarcodeIcon },
    { view: 'cart' as ActiveView, label: 'Carrinho', icon: ShoppingCartIcon },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
      <div className="container mx-auto flex justify-around">
        {navItems.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            onClick={() => onViewChange(view)}
            className={`flex flex-col items-center justify-center w-full py-3 text-sm transition-colors ${
              activeView === view ? 'text-green-600' : 'text-slate-500 hover:text-green-500'
            }`}
          >
            <div className="relative">
              <Icon className="w-7 h-7 mb-1" />
              {view === 'cart' && cartItemCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </div>
            <span className={activeView === view ? 'font-bold' : ''}>{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
