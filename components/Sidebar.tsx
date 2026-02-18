import React from 'react';
import { View } from '../types';
import { LayoutDashboard, ShoppingBag, Package, Settings, Lock, Hexagon } from 'lucide-react';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, onLogout }) => {
  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: any; label: string }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`w-full p-4 rounded-2xl flex flex-col items-center gap-2 transition-all group duration-300 relative overflow-hidden ${
        currentView === view 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 translate-y-[-2px]' 
          : 'text-slate-500 hover:bg-slate-800/50 hover:text-indigo-400'
      }`}
    >
      <Icon size={24} className={`z-10 transition-transform ${currentView === view ? 'scale-110' : 'group-hover:scale-110'}`} />
      <span className="text-[10px] font-bold tracking-wide z-10">{label}</span>
      {currentView === view && (
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600 to-purple-600 opacity-100 z-0"></div>
      )}
    </button>
  );

  return (
    <div className="w-24 bg-black/40 backdrop-blur-xl border-l border-white/5 flex flex-col items-center py-6 gap-6 z-20 h-full shadow-2xl">
      <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-2 transform hover:rotate-180 transition-all duration-700 cursor-pointer">
        <Hexagon className="text-white fill-white/20" size={32} strokeWidth={2.5} />
      </div>
      <div className="text-center mb-2">
        <h1 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 text-sm tracking-wider">LEDA</h1>
        <span className="text-[9px] text-slate-500 font-bold tracking-[0.2em] uppercase">Cashier</span>
      </div>

      <nav className="flex-1 flex flex-col gap-4 w-full px-3">
        <NavItem view={View.DASHBOARD} icon={LayoutDashboard} label="الرئيسية" />
        <NavItem view={View.POS} icon={ShoppingBag} label="الكاشير" />
        <NavItem view={View.INVENTORY} icon={Package} label="المخزون" />
        <NavItem view={View.SETTINGS} icon={Settings} label="الإعدادات" />
      </nav>

      <div className="w-full px-3 pb-4">
        <button 
          onClick={onLogout}
          className="w-full p-4 rounded-2xl flex flex-col items-center gap-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-colors group"
        >
          <Lock size={24} className="group-hover:mb-1 transition-all" />
          <span className="text-[10px] font-bold">إغلاق</span>
        </button>
      </div>
    </div>
  );
};