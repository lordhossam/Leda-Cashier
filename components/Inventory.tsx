import React, { useState } from 'react';
import { Product, CATEGORIES } from '../types';
import { Plus, Edit, Trash2, Image as ImageIcon, Barcode, Tag, X, Upload } from 'lucide-react';

interface InventoryProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export const Inventory: React.FC<InventoryProps> = ({ products, setProducts }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Tag Input State helpers
  const [sizeInput, setSizeInput] = useState('');
  const [colorInput, setColorInput] = useState('');

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: CATEGORIES[0],
    price: 0,
    costPrice: 0,
    stock: 0,
    availableSizes: [],
    availableColors: [],
    barcode: '',
    image: '',
    description: ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTag = (type: 'size' | 'color', e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (type === 'size' && sizeInput) {
        setFormData(prev => ({ ...prev, availableSizes: [...(prev.availableSizes || []), sizeInput] }));
        setSizeInput('');
      } else if (type === 'color' && colorInput) {
        setFormData(prev => ({ ...prev, availableColors: [...(prev.availableColors || []), colorInput] }));
        setColorInput('');
      }
    }
  };

  const removeTag = (type: 'size' | 'color', index: number) => {
    if (type === 'size') {
        setFormData(prev => ({ ...prev, availableSizes: prev.availableSizes?.filter((_, i) => i !== index) }));
    } else {
        setFormData(prev => ({ ...prev, availableColors: prev.availableColors?.filter((_, i) => i !== index) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      id: formData.id || Date.now().toString(),
      name: formData.name!,
      category: formData.category!,
      price: Number(formData.price),
      costPrice: Number(formData.costPrice),
      stock: Number(formData.stock),
      availableSizes: formData.availableSizes?.length ? formData.availableSizes : ['Free'],
      availableColors: formData.availableColors?.length ? formData.availableColors : ['Standard'],
      barcode: formData.barcode || Math.floor(Math.random() * 1000000000).toString(),
      image: formData.image || `https://picsum.photos/200/200?random=${Date.now()}`,
      description: formData.description
    };
    
    if (formData.id) {
        setProducts(prev => prev.map(p => p.id === formData.id ? newProduct : p));
    } else {
        setProducts([...products, newProduct]);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ name: '', category: CATEGORIES[0], price: 0, costPrice: 0, stock: 0, availableSizes: [], availableColors: [], barcode: '', image: '', description: '' });
    setSizeInput('');
    setColorInput('');
  };

  const handleEdit = (product: Product) => {
    setFormData(product);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
    }
  };

  return (
    <div className="p-8 h-full overflow-hidden flex flex-col animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h2 className="text-3xl font-black text-white">إدارة المخزون</h2>
            <p className="text-slate-400 mt-1">تعديل وإضافة منتجات Leda Store</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
        >
          <Plus size={20} />
          منتج جديد
        </button>
      </div>

      <div className="flex-1 glass-panel rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <div className="overflow-y-auto custom-scrollbar flex-1">
            <table className="w-full text-right">
            <thead className="bg-black/40 text-slate-400 sticky top-0 z-10 backdrop-blur-md">
                <tr>
                <th className="p-5 font-medium">المنتج</th>
                <th className="p-5 font-medium">الباركود</th>
                <th className="p-5 font-medium">الألوان / المقاسات</th>
                <th className="p-5 font-medium">التكلفة</th>
                <th className="p-5 font-medium">سعر البيع</th>
                <th className="p-5 font-medium">المخزون</th>
                <th className="p-5 text-center font-medium">إجراءات</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {products.map(product => (
                <tr key={product.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-5">
                        <div className="flex items-center gap-4">
                            <img src={product.image} alt={product.name} className="w-12 h-12 rounded-xl object-cover bg-slate-800 border border-white/10" />
                            <div>
                                <p className="font-bold text-slate-100 mb-1">{product.name}</p>
                                <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-slate-400 border border-white/5">{product.category}</span>
                            </div>
                        </div>
                    </td>
                    <td className="p-5 text-slate-500 font-mono text-xs">{product.barcode}</td>
                    <td className="p-5">
                        <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap gap-1">
                                {product.availableColors.slice(0,3).map(c => (
                                    <span key={c} className="w-3 h-3 rounded-full border border-white/20" style={{backgroundColor: c}}></span>
                                ))}
                                {product.availableColors.length > 3 && <span className="text-[10px] text-slate-500">+{product.availableColors.length - 3}</span>}
                            </div>
                            <div className="text-[10px] text-slate-400">
                                {product.availableSizes.join(', ')}
                            </div>
                        </div>
                    </td>
                    <td className="p-5 text-slate-500 text-sm">{product.costPrice?.toLocaleString()}</td>
                    <td className="p-5 text-emerald-400 font-bold">{product.price.toLocaleString()}</td>
                    <td className="p-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${product.stock < 5 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                        {product.stock}
                    </span>
                    </td>
                    <td className="p-5">
                    {/* Fixed Visibility: Removed group-hover:opacity classes so buttons are always visible */}
                    <div className="flex justify-center gap-2">
                        <button onClick={() => handleEdit(product)} className="p-2 hover:bg-indigo-500/20 rounded-lg text-indigo-400 transition-colors"><Edit size={18} /></button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors cursor-pointer"><Trash2 size={18} /></button>
                    </div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-panel bg-[#0f172a] rounded-3xl w-full max-w-4xl border border-white/10 shadow-2xl p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-2xl font-black mb-8 text-white flex items-center gap-3 border-b border-white/10 pb-4">
                <Tag className="text-indigo-500" />
                {formData.id ? 'تعديل المنتج' : 'منتج جديد'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block">اسم المنتج</label>
                  <input 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="مثال: Nike Air Jordan Red"
                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all placeholder:text-slate-600" 
                  />
                </div>
                <div>
                  <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block">الباركود</label>
                  <div className="relative">
                    <Barcode className="absolute left-4 top-4 text-slate-500" size={20} />
                    <input 
                        value={formData.barcode}
                        onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                        placeholder="توليد تلقائي..."
                        className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 pl-12 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all font-mono text-left dir-ltr" 
                    />
                  </div>
                </div>
              </div>

              {/* Simple Image Upload Section */}
              <div className="bg-gradient-to-r from-indigo-900/20 to-purple-900/20 p-4 rounded-2xl border border-indigo-500/20">
                <label className="text-indigo-300 mb-2 text-xs font-bold uppercase tracking-wider block">صورة المنتج</label>
                <div className="flex flex-wrap gap-3">
                    <div className="flex-1 min-w-[200px] relative">
                        <ImageIcon className="absolute right-4 top-4 text-slate-500" size={20} />
                        <input 
                            placeholder="رابط الصورة المباشر..."
                            value={formData.image}
                            onChange={(e) => setFormData({...formData, image: e.target.value})}
                            className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 pr-12 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all" 
                        />
                    </div>
                    
                    {/* Manual Upload Button */}
                    <div className="relative">
                       <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleImageUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                       />
                       <button type="button" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 h-full rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg">
                          <Upload size={18} />
                          رفع صورة
                       </button>
                    </div>
                    
                    {formData.image && (
                        <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/20 shrink-0 bg-black">
                            <img src={formData.image} className="w-full h-full object-cover" />
                        </div>
                    )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-1">
                  <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block">التصنيف</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all appearance-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                
                <div className="col-span-2">
                    <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block flex justify-between">
                        <span>المقاسات</span>
                        <span className="text-[10px] normal-case text-slate-500">Enter للإضافة</span>
                    </label>
                    <div className="w-full bg-black/40 border border-slate-700 rounded-xl p-2 flex flex-wrap gap-2">
                        {formData.availableSizes?.map((size, idx) => (
                            <span key={idx} className="bg-indigo-500/20 text-indigo-300 px-3 py-1.5 rounded-lg text-sm flex items-center gap-2">
                                {size}
                                <button type="button" onClick={() => removeTag('size', idx)} className="hover:text-white"><X size={14} /></button>
                            </span>
                        ))}
                        <input 
                            value={sizeInput}
                            onChange={(e) => setSizeInput(e.target.value)}
                            onKeyDown={(e) => handleAddTag('size', e)}
                            placeholder="40, 41..."
                            className="bg-transparent outline-none text-white p-2 min-w-[80px] flex-1"
                        />
                    </div>
                </div>
              </div>

               <div>
                    <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block flex justify-between">
                        <span>الألوان</span>
                        <span className="text-[10px] normal-case text-slate-500">اسم اللون (Red, Black...)</span>
                    </label>
                    <div className="w-full bg-black/40 border border-slate-700 rounded-xl p-2 flex flex-wrap gap-2">
                        {formData.availableColors?.map((color, idx) => (
                            <span key={idx} className="bg-slate-700/50 text-slate-300 px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 pl-2">
                                <span className="w-3 h-3 rounded-full border border-white/20" style={{backgroundColor: color}}></span>
                                {color}
                                <button type="button" onClick={() => removeTag('color', idx)} className="hover:text-white"><X size={14} /></button>
                            </span>
                        ))}
                        <input 
                            value={colorInput}
                            onChange={(e) => setColorInput(e.target.value)}
                            onKeyDown={(e) => handleAddTag('color', e)}
                            placeholder="Black..."
                            className="bg-transparent outline-none text-white p-2 min-w-[80px] flex-1"
                        />
                    </div>
                </div>

              <div className="grid grid-cols-3 gap-6">
                    <div>
                        <label className="text-indigo-300 mb-2 text-xs font-bold uppercase tracking-wider block">التكلفة</label>
                        <input 
                            type="number"
                            required 
                            value={formData.costPrice}
                            onChange={(e) => setFormData({...formData, costPrice: Number(e.target.value)})}
                            className="w-full bg-black/40 border border-indigo-500/30 rounded-xl p-4 text-white focus:border-indigo-500 outline-none" 
                        />
                    </div>
                    <div>
                        <label className="text-emerald-400 mb-2 text-xs font-bold uppercase tracking-wider block">سعر البيع</label>
                        <input 
                            type="number"
                            required 
                            value={formData.price}
                            onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                            className="w-full bg-black/40 border border-emerald-500/50 rounded-xl p-4 text-white focus:border-emerald-500 outline-none font-bold text-lg" 
                        />
                    </div>
                    <div>
                         <label className="text-slate-400 mb-2 text-xs font-bold uppercase tracking-wider block">المخزون</label>
                         <input 
                            type="number"
                            required 
                            value={formData.stock}
                            onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                            className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:border-indigo-500 outline-none" 
                        />
                    </div>
              </div>

              <div>
                <label className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-2">وصف المنتج</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all" 
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/10">
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all">حفظ</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 py-4 rounded-xl font-bold transition-all border border-slate-700">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};