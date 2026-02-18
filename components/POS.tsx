import React, { useState } from 'react';
import { Product, CartItem, Sale, CATEGORIES, StoreSettings } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, X, ChevronRight, Check } from 'lucide-react';
import { playBeep, playError } from '../utils/sound';

interface POSProps {
  products: Product[];
  onCheckout: (sale: Sale) => void;
  settings: StoreSettings;
}

export const POS: React.FC<POSProps> = ({ products, onCheckout, settings }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [discount, setDiscount] = useState<number>(0);
  
  // Variant Selection State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [tempSize, setTempSize] = useState<string>('');
  const [tempColor, setTempColor] = useState<string>('');

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.barcode?.includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const openVariantSelector = (product: Product) => {
    if (product.stock <= 0) {
        playError();
        return;
    }
    
    // If only 1 option or no options, add directly
    if (product.availableSizes.length <= 1 && product.availableColors.length <= 1) {
        addToCart(product, product.availableSizes[0] || 'Free', product.availableColors[0] || 'Standard');
    } else {
        setSelectedProduct(product);
        setTempSize(product.availableSizes[0] || '');
        setTempColor(product.availableColors[0] || '');
    }
  };

  const confirmVariantSelection = () => {
    if (selectedProduct && tempSize && tempColor) {
        addToCart(selectedProduct, tempSize, tempColor);
        setSelectedProduct(null);
    }
  };

  const addToCart = (product: Product, size: string, color: string) => {
    const cartId = `${product.id}-${size}-${color}`; 

    playBeep(); // Beep effect

    setCart(prev => {
      const existing = prev.find(item => item.cartId === cartId);
      
      if (existing) {
         if (existing.quantity >= product.stock) {
            playError();
            alert('Stock limit reached for this product');
            return prev;
         }
         return prev.map(item => item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item);
      }

      return [...prev, { 
        ...product, 
        cartId,
        quantity: 1,
        selectedSize: size,
        selectedColor: color
      }];
    });
  };

  const updateQuantity = (cartId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.cartId === cartId) {
         if (delta > 0 && item.quantity >= item.stock) {
            playError();
            return item;
         }
         return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const removeFromCart = (cartId: string) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  // TAX CALCULATION: Now uses settings.taxRate (which defaults to 0)
  const tax = subtotal * (settings.taxRate / 100); 
  const total = Math.max(0, subtotal + tax - discount);
  const saleProfit = cart.reduce((acc, item) => acc + ((item.price - (item.costPrice || 0)) * item.quantity), 0) - discount;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const sale: Sale = {
      id: Date.now().toString(),
      items: [...cart],
      subtotal,
      discount,
      tax,
      total,
      profit: saleProfit,
      date: new Date().toISOString(),
      paymentMethod
    };
    onCheckout(sale);
    setCart([]);
    setDiscount(0);
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Product Grid Area - 70% */}
      <div className="w-2/3 lg:w-3/4 flex flex-col p-6 border-l border-white/5 bg-black/20 backdrop-blur-sm relative">
        {/* Search & Categories */}
        <div className="mb-6 space-y-4 z-10">
          <div className="relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search products or barcode..." 
              className="w-full bg-slate-900/80 border border-slate-700/50 rounded-2xl py-4 pr-12 pl-4 text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 outline-none shadow-xl transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            <button 
              onClick={() => setActiveCategory('All')}
              className={`px-6 py-2.5 rounded-xl whitespace-nowrap transition-all font-bold text-sm border ${activeCategory === 'All' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20' : 'bg-slate-900/50 text-slate-400 border-slate-700 hover:bg-slate-800'}`}
            >
              All Items
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2.5 rounded-xl whitespace-nowrap transition-all font-bold text-sm border ${activeCategory === cat ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20' : 'bg-slate-900/50 text-slate-400 border-slate-700 hover:bg-slate-800'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar z-0">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-20">
            {filteredProducts.map(product => {
                const isOutOfStock = product.stock <= 0;
                return (
                <div 
                    key={product.id} 
                    onClick={() => !isOutOfStock && openVariantSelector(product)}
                    className={`bg-slate-900/40 rounded-2xl cursor-pointer transition-all group border border-white/5 overflow-hidden relative ${isOutOfStock ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:scale-[1.02] hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-900/20 hover:bg-slate-800/60'}`}
                >
                    <div className="relative aspect-[4/5] bg-slate-900 overflow-hidden">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        
                        {/* Tags */}
                        <div className="absolute top-2 left-2 flex gap-1">
                             <div className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md border border-white/10 uppercase tracking-wide">
                                {product.category}
                             </div>
                        </div>

                        {isOutOfStock && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                                <span className="text-red-500 text-sm font-black border-2 border-red-500 px-4 py-1 rounded-lg uppercase -rotate-12">Sold Out</span>
                            </div>
                        )}
                        
                        {/* Color Dots */}
                         {!isOutOfStock && (
                            <div className="absolute bottom-2 right-2 flex gap-1">
                                {product.availableColors.slice(0, 3).map(c => (
                                    <div key={c} className="w-3 h-3 rounded-full border border-white/40 shadow-sm" style={{backgroundColor: c}}></div>
                                ))}
                            </div>
                         )}
                    </div>
                    
                    <div className="p-4">
                        <h3 className="font-bold text-slate-100 truncate text-sm mb-1">{product.name}</h3>
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-emerald-400 font-bold text-lg font-mono">{product.price.toLocaleString()}</span>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-all ${isOutOfStock ? 'hidden' : 'bg-indigo-600 group-hover:bg-indigo-500 shadow-lg'}`}>
                                <Plus size={16} />
                            </div>
                        </div>
                    </div>
                </div>
            )})}
          </div>
        </div>
      </div>

      {/* Cart Area - 30% */}
      <div className="w-1/3 lg:w-1/4 bg-[#050505] flex flex-col h-full border-r border-white/5 shadow-2xl z-10 relative">
        <div className="p-6 border-b border-white/5 bg-[#050505]/95 backdrop-blur">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-xl font-black flex items-center gap-2 text-white">
                <span className="text-indigo-500">Cart</span> List
            </h2>
            <button onClick={() => setCart([])} className="text-slate-600 hover:text-red-400 transition-colors">
                <Trash2 size={18} />
            </button>
          </div>
          <p className="text-slate-600 text-[10px] font-mono uppercase tracking-widest">Order ID: {Date.now().toString().slice(-6)}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-60">
              <ShoppingCart size={48} className="mb-4 stroke-[1.5]" />
              <p className="text-sm font-medium">Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.cartId} className="bg-[#0f172a] p-3 rounded-xl flex items-center gap-3 border border-white/5 group hover:border-indigo-500/30 transition-all animate-slide-in">
                <div className="relative">
                    <img src={item.image} className="w-14 h-14 rounded-lg object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border border-white/20 shadow-sm" style={{backgroundColor: item.selectedColor}}></span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-slate-200 truncate">{item.name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                     <span className="bg-white/5 px-1.5 py-0.5 rounded uppercase">{item.selectedSize}</span>
                     <span className="text-indigo-400 font-mono text-xs">{item.price.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1 bg-black/40 rounded-lg p-1 border border-white/5">
                  <button onClick={() => updateQuantity(item.cartId, 1)} className="p-1 hover:bg-emerald-500/20 hover:text-emerald-400 rounded transition-colors"><Plus size={12} /></button>
                  <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                  <button onClick={() => item.quantity > 1 ? updateQuantity(item.cartId, -1) : removeFromCart(item.cartId)} className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-colors">
                    {item.quantity === 1 ? <X size={12} /> : <Minus size={12} />}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-[#0f172a] p-6 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-white/5">
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Subtotal</span>
              <span className="font-mono text-slate-200">{subtotal.toLocaleString()}</span>
            </div>
            
            {/* ONLY Show tax if rate > 0 */}
            {settings.taxRate > 0 && (
                <div className="flex justify-between text-slate-400 text-xs">
                <span>Tax ({settings.taxRate}%)</span>
                <span className="font-mono text-slate-200">{tax.toLocaleString()}</span>
                </div>
            )}

            <div className="flex justify-between items-center text-slate-400 text-xs">
              <span>Discount</span>
              <input 
                type="number" 
                value={discount} 
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-16 bg-black/50 border border-slate-700 rounded px-2 py-0.5 text-right text-white focus:border-indigo-500 outline-none text-xs"
                placeholder="0"
              />
            </div>
            <div className="flex justify-between text-2xl font-black text-white border-t border-dashed border-white/10 pt-4 mt-2">
              <span>Total</span>
              <span className="text-emerald-400">{total.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <button 
              onClick={() => setPaymentMethod('cash')}
              className={`p-3 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all ${paymentMethod === 'cash' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10'}`}
            >
              <Banknote size={20} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Cash</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('card')}
              className={`p-3 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all ${paymentMethod === 'card' ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.1)]' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10'}`}
            >
              <CreditCard size={20} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Card</span>
            </button>
          </div>

          <button 
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-indigo-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            Checkout <span className="opacity-80 font-normal ml-2 text-sm group-hover:translate-x-1 transition-transform inline-block">→</span>
          </button>
        </div>
      </div>

      {/* Variant Selector Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-[#0f172a] border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X size={20} /></button>
                
                <div className="flex gap-4 items-center mb-6">
                    <img src={selectedProduct.image} className="w-16 h-16 rounded-xl object-cover" />
                    <div>
                        <h3 className="text-white font-bold">{selectedProduct.name}</h3>
                        <p className="text-emerald-400 font-mono">{selectedProduct.price.toLocaleString()} EGP</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 block">Select Size</label>
                        <div className="flex flex-wrap gap-2">
                            {selectedProduct.availableSizes.map(size => (
                                <button
                                    key={size}
                                    onClick={() => setTempSize(size)}
                                    className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${tempSize === size ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-black/30 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 block">Select Color</label>
                        <div className="flex flex-wrap gap-3">
                            {selectedProduct.availableColors.map(color => (
                                <button
                                    key={color}
                                    onClick={() => setTempColor(color)}
                                    className={`w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center ${tempColor === color ? 'border-indigo-500 scale-110 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'border-slate-700 hover:border-slate-500'}`}
                                    style={{backgroundColor: color}}
                                >
                                    {tempColor === color && <Check size={16} className="text-white mix-blend-difference" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={confirmVariantSelection}
                        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold mt-4 hover:bg-indigo-500 transition-colors"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};