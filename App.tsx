import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { POS } from './components/POS';
import { Inventory } from './components/Inventory';
import { Dashboard } from './components/Dashboard';
import { Receipt } from './components/Receipt';
import { Settings } from './components/Settings';
import { View, Product, Sale, StoreSettings } from './types';
import { Lock, Hexagon } from 'lucide-react';
import { playSuccess } from './utils/sound';

// Realistic Initial Data for Leda Store
const INITIAL_PRODUCTS: Product[] = [
  { 
    id: '1', name: 'Nike Air Jordan 1 High', category: 'Jordan', price: 9500, costPrice: 7000, stock: 5, 
    availableSizes: ['42', '43', '44', '45'], availableColors: ['Red', 'Black', 'White'],
    image: 'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?q=80&w=2072&auto=format&fit=crop' 
  },
  { 
    id: '2', name: 'Adidas Yeezy Boost 350', category: 'Adidas', price: 12000, costPrice: 9000, stock: 3, 
    availableSizes: ['40', '41', '42'], availableColors: ['Cream', 'Black'],
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1964&auto=format&fit=crop' 
  },
  { 
    id: '3', name: 'New Balance 550', category: 'New Balance', price: 5800, costPrice: 4000, stock: 12, 
    availableSizes: ['38', '39', '40', '41'], availableColors: ['Green', 'White'],
    image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?q=80&w=2012&auto=format&fit=crop' 
  }
];

const INITIAL_SETTINGS: StoreSettings = {
    storeName: 'LEDA STORE',
    address: 'Cairo, Egypt',
    phone: '01000000000',
    taxRate: 0, // Default is NOW 0%
    currency: 'EGP',
    footerMessage: 'شكراً لتسوقكم معنا. الاستبدال خلال ١٤ يوم.'
};

function App() {
  const [isLocked, setIsLocked] = useState(false);
  const [currentView, setCurrentView] = useState<View>(View.POS);
  
  // Data State
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('leda_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('leda_sales');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('leda_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [lastSale, setLastSale] = useState<Sale | null>(null);

  // Persistence
  useEffect(() => { localStorage.setItem('leda_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('leda_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem('leda_settings', JSON.stringify(settings)); }, [settings]);

  const handleCheckout = (sale: Sale) => {
    playSuccess(); // Check-ching sound
    setSales(prev => [...prev, sale]);
    // Deduct stock based on items sold
    setProducts(prev => prev.map(p => {
      const soldCount = sale.items.filter(item => item.id === p.id).reduce((acc, item) => acc + item.quantity, 0);
      if (soldCount > 0) {
        return { ...p, stock: p.stock - soldCount };
      }
      return p;
    }));
    setLastSale(sale);
  };

  if (isLocked) {
    return (
        <div className="h-screen w-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-black to-purple-900/20"></div>
            <div className="z-10 flex flex-col items-center animate-fade-in">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.5)] mb-8">
                    <Hexagon className="text-white" size={48} strokeWidth={2} />
                </div>
                <h1 className="text-4xl font-black text-white tracking-[0.3em] mb-2">LEDA</h1>
                <p className="text-slate-500 uppercase tracking-widest text-xs mb-10">System Locked</p>
                
                <button 
                    onClick={() => setIsLocked(false)}
                    className="group bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-2xl flex items-center gap-3 transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                >
                    <Lock size={20} className="group-hover:unlock" />
                    <span className="font-bold">اضغط للدخول</span>
                </button>
            </div>
            <p className="absolute bottom-8 text-slate-600 text-[10px] uppercase tracking-widest">Powered by Leda Systems</p>
        </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case View.POS:
        return <POS products={products} onCheckout={handleCheckout} settings={settings} />;
      case View.INVENTORY:
        return <Inventory products={products} setProducts={setProducts} />;
      case View.DASHBOARD:
        return <Dashboard sales={sales} />;
      case View.SETTINGS:
        return (
            <Settings 
                settings={settings} 
                setSettings={setSettings} 
                sales={sales} 
                products={products}
                setSales={setSales}       
                setProducts={setProducts} 
            />
        );
      default: return null;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#050505] text-slate-100 overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-900/10 blur-[120px] rounded-full"></div>
      </div>

      <Sidebar currentView={currentView} setCurrentView={setCurrentView} onLogout={() => setIsLocked(true)} />
      
      <main className="flex-1 h-full relative z-10 p-2">
        <div className="h-full bg-black/40 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
            {renderContent()}
        </div>
      </main>

      {/* Receipt Modal */}
      {lastSale && (
        <Receipt sale={lastSale} settings={settings} onClose={() => setLastSale(null)} />
      )}
    </div>
  );
}

export default App;