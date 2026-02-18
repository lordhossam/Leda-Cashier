import React from 'react';
import { Sale, StoreSettings } from '../types';

interface ReceiptProps {
  sale: Sale | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const Receipt: React.FC<ReceiptProps> = ({ sale, settings, onClose }) => {
  if (!sale) return null;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=INVOICE:${sale.id}-TOTAL:${sale.total}`;

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 backdrop-blur-xl animate-fade-in p-4">
      <div className="flex flex-col h-[95vh] max-h-[800px]">
        
        {/* Receipt Container - Thermal Printer Width Style */}
        <div className="bg-white text-black w-[350px] md:w-[400px] shadow-[0_0_50px_rgba(255,255,255,0.1)] overflow-hidden flex flex-col relative rounded-sm">
          
          {/* Printable Area - Explicit Black Text for Print Safety */}
          <div id="printable-receipt" className="flex-1 overflow-y-auto p-4 font-sans text-black" dir="rtl">
            
            {/* Header */}
            <div className="text-center mb-6 border-b-2 border-black pb-4 border-dashed">
               <h1 className="text-3xl font-bold mb-2 text-black">{settings.storeName}</h1>
               <div className="text-sm font-medium space-y-1 text-black">
                 <p>{settings.address}</p>
                 <p>تليفون: {settings.phone}</p>
                 <p className="text-xs mt-2">رقم ضريبي: 334920001</p>
               </div>
            </div>

            {/* Invoice Meta */}
            <div className="mb-4 text-sm font-bold border-b-2 border-black pb-4 border-dashed text-black">
                <div className="flex justify-between mb-1">
                    <span>التاريخ:</span>
                    <span>{new Date(sale.date).toLocaleDateString('ar-EG')}</span>
                </div>
                <div className="flex justify-between mb-1">
                    <span>الوقت:</span>
                    <span>{new Date(sale.date).toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div className="flex justify-between">
                    <span>رقم الفاتورة:</span>
                    <span className="font-mono">#{sale.id.slice(-6)}</span>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full mb-6 text-black">
              <thead>
                <tr className="text-sm font-bold border-b border-black">
                  <th className="pb-2 text-right w-[50%]">الصنف</th>
                  <th className="pb-2 text-center">الكمية</th>
                  <th className="pb-2 text-left">السعر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {sale.items.map((item, idx) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-2">
                      <div className="font-bold text-black">{item.name}</div>
                      <div className="text-xs text-gray-800">
                        {item.selectedSize} / {item.selectedColor}
                      </div>
                    </td>
                    <td className="py-2 text-center font-bold text-black">{item.quantity}</td>
                    <td className="py-2 text-left font-bold font-mono text-black">{(item.price * item.quantity).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="space-y-1 mb-6 border-t-2 border-black border-dashed pt-4 text-black">
              <div className="flex justify-between text-base font-bold">
                <span>المجموع الفرعي</span>
                <span className="font-mono">{sale.subtotal.toLocaleString()}</span>
              </div>
              
              {settings.taxRate > 0 && (
                <div className="flex justify-between text-base">
                    <span>الضريبة ({settings.taxRate}%)</span>
                    <span className="font-mono">{sale.tax?.toLocaleString()}</span>
                </div>
              )}

               {sale.discount > 0 && (
                  <div className="flex justify-between text-base">
                  <span>الخصم</span>
                  <span className="font-mono">-{sale.discount.toLocaleString()}</span>
                  </div>
              )}

              <div className="flex justify-between text-2xl font-black mt-4 pt-2 border-t border-black items-center bg-gray-100 p-2 rounded print:bg-transparent">
                <span>الإجمالي</span>
                <span className="font-mono">{settings.currency} {sale.total.toLocaleString()}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center space-y-4 pt-2">
              <div className="flex justify-center mb-2">
                <img src={qrUrl} alt="QR Code" className="w-24 h-24 mix-blend-multiply" />
              </div>
              
              <div className="text-xs font-bold text-gray-900 space-y-1">
                 <p>{settings.footerMessage}</p>
                 <p>*** شكراً لزيارتكم ***</p>
              </div>

              <div className="pt-4 text-[10px] text-black font-mono">
                 LEDA.SYSTEMS
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3 print:hidden w-[350px] md:w-[400px]">
          <button 
            onClick={() => window.print()}
            className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-500 transition-colors text-lg shadow-lg"
          >
            طباعة الفاتورة
          </button>
          <button 
            onClick={onClose}
            className="flex-1 bg-gray-700 text-white py-4 rounded-xl font-bold hover:bg-gray-600 transition-colors text-lg border border-white/20"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};