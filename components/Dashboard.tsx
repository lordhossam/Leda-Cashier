import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Sale } from '../types';
import { TrendingUp, DollarSign, Package, CreditCard, Activity, ArrowUpRight, ShoppingBag } from 'lucide-react';

interface DashboardProps {
  sales: Sale[];
}

export const Dashboard: React.FC<DashboardProps> = ({ sales }) => {
  
  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalProfit = sales.reduce((acc, sale) => acc + (sale.profit || 0), 0);
    const totalOrders = sales.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    return { totalRevenue, totalProfit, totalOrders, avgOrderValue };
  }, [sales]);

  const chartData = useMemo(() => {
    const last7Days = new Map();
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = d.toLocaleDateString('ar-EG', { weekday: 'long' });
        last7Days.set(dayName, 0);
    }
    sales.forEach(sale => {
        const date = new Date(sale.date);
        const dayName = date.toLocaleDateString('ar-EG', { weekday: 'long' });
        if (last7Days.has(dayName)) {
            last7Days.set(dayName, last7Days.get(dayName) + sale.total);
        }
    });
    return Array.from(last7Days).map(([name, sales]) => ({ name, sales }));
  }, [sales]);

  const StatCard = ({ title, value, subtext, icon: Icon, color, bgGradient }: any) => (
    <div className={`glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-white/10 transition-all duration-500`}>
      <div className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${bgGradient} opacity-20 blur-2xl rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-6">
            <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${bgGradient} bg-opacity-10 border border-white/5 shadow-lg`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/10">
                +2.5% <ArrowUpRight size={12} className="mr-1" />
            </span>
        </div>
        <div>
            <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-black text-white tracking-tight">{value}</h3>
            <p className="text-xs text-slate-500 mt-2 font-medium">{subtext}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full animate-fade-in custom-scrollbar">
      <div className="flex justify-between items-end">
        <div>
            <h2 className="text-4xl font-black text-white mb-2 tracking-tight">LEDA <span className="text-indigo-500">Dashboard</span></h2>
            <p className="text-slate-400 font-medium">نظرة عامة على أداء المتجر والعمليات</p>
        </div>
        <div className="text-left bg-indigo-500/10 px-4 py-2 rounded-xl border border-indigo-500/20">
            <p className="text-xs text-indigo-300 font-bold mb-1">تاريخ اليوم</p>
            <p className="font-mono text-white font-bold">{new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title="إجمالي الإيرادات" 
            value={`${stats.totalRevenue.toLocaleString()} ج.م`} 
            subtext="مجموع المبيعات الكلي"
            icon={DollarSign} 
            bgGradient="from-emerald-400 to-teal-600"
        />
        <StatCard 
            title="صافي الأرباح" 
            value={`${stats.totalProfit.toLocaleString()} ج.م`} 
            subtext="الأرباح بعد التكلفة"
            icon={Activity} 
            bgGradient="from-blue-400 to-indigo-600"
        />
        <StatCard 
            title="إجمالي الطلبات" 
            value={stats.totalOrders} 
            subtext="عملية بيع ناجحة"
            icon={Package} 
            bgGradient="from-violet-400 to-purple-600"
        />
        <StatCard 
            title="متوسط السلة" 
            value={`${Math.round(stats.avgOrderValue).toLocaleString()} ج.م`} 
            subtext="قيمة الفاتورة المتوسطة"
            icon={ShoppingBag} 
            bgGradient="from-orange-400 to-pink-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-400" />
                تحليل المبيعات
            </h3>
            <select className="bg-black/30 text-xs text-slate-300 border border-white/10 rounded-lg px-3 py-1 outline-none">
                <option>آخر 7 أيام</option>
                <option>آخر شهر</option>
            </select>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl flex flex-col overflow-hidden">
          <h3 className="text-lg font-bold mb-4 text-white">آخر العمليات</h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
            {sales.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-600">
                    <Package size={40} className="mb-2 opacity-50" />
                    <p className="text-sm">لا توجد مبيعات</p>
                </div>
            ) : (
                [...sales].reverse().slice(0, 10).map((sale) => (
                    <div key={sale.id} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${sale.paymentMethod === 'cash' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                {sale.paymentMethod === 'cash' ? <DollarSign size={18} /> : <CreditCard size={18} />}
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm">فاتورة #{sale.id.slice(-4)}</p>
                                <p className="text-[10px] text-slate-400">{new Date(sale.date).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}</p>
                            </div>
                        </div>
                        <div className="text-left">
                            <p className="font-bold text-white text-sm">{sale.total.toLocaleString()}</p>
                            <p className="text-[10px] text-slate-500 font-mono">EGP</p>
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};