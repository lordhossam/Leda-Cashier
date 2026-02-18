import React from 'react';
import { StoreSettings, Sale, Product } from '../types';
import { Save, Store, MapPin, Phone, Percent, Coins, Type, Download, Database, AlertTriangle, Trash2 } from 'lucide-react';

interface SettingsProps {
  settings: StoreSettings;
  setSettings: (settings: StoreSettings) => void;
  sales: Sale[];
  products: Product[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export const Settings: React.FC<SettingsProps> = ({ 
    settings, setSettings, sales, products, setSales, setProducts 
}) => {
  
  const handleChange = (key: keyof StoreSettings, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  const exportData = () => {
    const salesHeader = ['InvoiceID', 'Date', 'Total', 'Profit', 'Items'];
    const salesRows = sales.map(s => [
        s.id,
        new Date(s.date).toLocaleDateString(),
        s.total,
        s.profit,
        s.items.map(i => `${i.name} (${i.quantity})`).join(' | ')
    ].join(','));
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + salesHeader.join(',') + '\n' + salesRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `leda_sales_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFactoryReset = () => {
    if (window.confirm("⚠️ تحذير: هذا سيقوم بمسح كل البيانات (المبيعات، المنتجات، الإعدادات) والعودة لضبط المصنع.\n\nهل أنت متأكد تماماً؟")) {
        if (window.confirm("تأكيد أخير: لن يمكن استرجاع البيانات.")) {
            localStorage.clear();
            // Force reload to ensure all react state is reset to initial values
            window.location.reload(); 
        }
    }
  };

  const handleClearSales = () => {
    if (window.confirm("هل تريد مسح سجل المبيعات والداش بورد فقط؟ ستبقى المنتجات كما هي.")) {
        localStorage.removeItem('leda_sales');
        // Force reload to clear state cleanly
        window.location.reload();
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto animate-fade-in custom-scrollbar pb-20">
      <div className="flex justify-between items-start mb-8">
        <div>
            <h2 className="text-3xl font-black text-white mb-2">الإعدادات</h2>
            <p className="text-slate-400">التحكم في النظام والبيانات</p>
        </div>
        <button 
            onClick={exportData}
            className="bg-indigo-900/50 hover:bg-indigo-900/80 text-indigo-200 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border border-indigo-500/30 transition-all"
        >
            <Download size={16} />
            نسخة احتياطية (Excel)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Store Info */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="text-xl font-bold text-indigo-400 mb-6 flex items-center gap-2">
            <Store size={24} />
            هوية المتجر
          </h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-2">اسم المتجر</label>
              <input type="text" value={settings.storeName} onChange={(e) => handleChange('storeName', e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-white focus:border-indigo-500 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">العنوان</label>
              <input type="text" value={settings.address} onChange={(e) => handleChange('address', e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-white focus:border-indigo-500 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">رقم الهاتف</label>
              <input type="text" value={settings.phone} onChange={(e) => handleChange('phone', e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-white focus:border-indigo-500 outline-none transition-all" />
            </div>
          </div>
        </div>

        {/* Finance */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="text-xl font-bold text-purple-400 mb-6 flex items-center gap-2">
            <Coins size={24} />
            المالية والفواتير
          </h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-2">الضريبة (%)</label>
              <input type="number" value={settings.taxRate} onChange={(e) => handleChange('taxRate', Number(e.target.value))} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-white focus:border-purple-500 outline-none transition-all" />
              <p className="text-[10px] text-slate-500 mt-1">اجعلها 0 لإخفاء الضريبة تماماً من الفاتورة.</p>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">رسالة الفاتورة</label>
              <textarea rows={3} value={settings.footerMessage} onChange={(e) => handleChange('footerMessage', e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-white focus:border-purple-500 outline-none transition-all" />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end mb-12">
        <button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-105 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-2xl shadow-indigo-600/30 transition-all">
            <Save size={20} />
            حفظ الإعدادات
        </button>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-500/20 bg-red-500/5 p-8 rounded-3xl">
         <h3 className="text-xl font-bold text-red-400 mb-6 flex items-center gap-2">
            <AlertTriangle size={24} />
            منطقة الخطر
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between bg-black/40 p-4 rounded-xl border border-red-500/10">
                <div>
                    <h4 className="text-white font-bold mb-1">تصفير المبيعات</h4>
                    <p className="text-xs text-slate-500">حذف جميع الفواتير والإحصائيات فقط.</p>
                </div>
                <button onClick={handleClearSales} className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition-all border border-red-500/20">
                    تنفيذ
                </button>
            </div>
            <div className="flex items-center justify-between bg-black/40 p-4 rounded-xl border border-red-500/10">
                <div>
                    <h4 className="text-white font-bold mb-1">ضبط المصنع</h4>
                    <p className="text-xs text-slate-500">حذف كل شيء والعودة للبداية.</p>
                </div>
                <button onClick={handleFactoryReset} className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-red-600/20">
                    <Trash2 size={16} />
                </button>
            </div>
          </div>
      </div>
    </div>
  );
};