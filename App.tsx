import React, { useState, useMemo, useCallback } from 'react';
import { CartItem, Order, Product } from './types';
import { TAX_RATE } from './constants';
import PaymentScreen from './components/PaymentScreen';
import ConfirmationScreen from './components/ConfirmationScreen';
import Header from './components/Header';
import WelcomeScreen from './components/WelcomeScreen';
import LoadingScreen from './components/LoadingScreen';
import ShoppingScreen from './components/ShoppingScreen';

type AppView = 'welcome' | 'shopping' | 'payment' | 'confirmation';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<AppView>('welcome');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [order, setOrder] = useState<Order | null>(null);

  const addToCart = useCallback((product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, newQuantity: number) => {
    setCart(prevCart => {
      if (newQuantity <= 0) {
        return prevCart.filter(item => item.id !== productId);
      }
      return prevCart.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  }, []);

  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  const handleStartShopping = () => {
    setView('shopping');
  };
  
  const handleCheckout = () => {
    if (cart.length > 0) {
        setView('payment');
    }
  };

  const handlePaymentSuccess = () => {
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: cart,
      ...cartTotals,
      timestamp: new Date().toISOString(),
    };
    setOrder(newOrder);
    setCart([]);
    setView('confirmation');
  };
  
  const handleNewPurchase = () => {
    setOrder(null);
    setView('shopping');
  };

  const renderContent = () => {
    switch (view) {
      case 'welcome':
        return <WelcomeScreen onStart={handleStartShopping} />;
      case 'shopping':
        return (
            <ShoppingScreen 
                cartItems={cart}
                totals={cartTotals}
                onAddToCart={addToCart}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeFromCart}
                onCheckout={handleCheckout}
            />
        );
      case 'payment':
        return <PaymentScreen total={cartTotals.total} onSuccess={handlePaymentSuccess} onBack={() => setView('shopping')} />;
      case 'confirmation':
        return order ? <ConfirmationScreen order={order} onNewPurchase={handleNewPurchase} /> : null;
      default:
        return <WelcomeScreen onStart={handleStartShopping} />;
    }
  };
  
  if (isLoading) {
    return <LoadingScreen onFinished={() => setIsLoading(false)} />;
  }

  return (
    <div className="min-h-screen font-sans bg-slate-50 text-slate-800 flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
