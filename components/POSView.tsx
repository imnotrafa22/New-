
import React, { useState } from 'react';
import { Search, ShoppingCart, AlertCircle, Zap } from 'lucide-react';
import { ServiceDef, Account, Subscription } from '../types';

interface POSViewProps {
  services: ServiceDef[];
  accounts: Account[];
  subscriptions: Subscription[];
  onSelectService: (serviceId: string) => void;
}

export const POSView: React.FC<POSViewProps> = ({ services, accounts, subscriptions, onSelectService }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate stock availability per service
  const getServiceStock = (serviceId: string) => {
    const serviceAccounts = accounts.filter(a => a.service === serviceId && a.active);
    const totalSlots = serviceAccounts.reduce((acc, curr) => acc + curr.maxProfiles, 0);
    
    // Count active subscriptions for accounts of this service
    const activeSubs = subscriptions.filter(s => {
      const account = accounts.find(a => a.id === s.accountId);
      return account && account.service === serviceId && s.isActive;
    });

    const usedSlots = activeSubs.length;
    return {
      total: totalSlots,
      used: usedSlots,
      available: Math.max(0, totalSlots - usedSlots)
    };
  };

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* POS Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
           <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
             <Zap className="text-yellow-500 fill-yellow-500" />
             Punto de Venta
           </h2>
           <p className="text-sm text-slate-500">Selecciona un servicio para iniciar una venta rápida.</p>
        </div>
        <div className="relative w-full sm:w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
           <input 
             type="text" 
             placeholder="Buscar servicio..." 
             className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             autoFocus
           />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredServices.map(service => {
          const stock = getServiceStock(service.id);
          const hasStock = stock.available > 0;
          
          return (
            <button
              key={service.id}
              onClick={() => hasStock && onSelectService(service.id)}
              disabled={!hasStock}
              className={`relative flex flex-col items-center p-6 rounded-2xl transition-all duration-200 border-2 text-left group
                ${hasStock 
                  ? 'bg-white border-slate-100 hover:border-indigo-500 hover:shadow-lg hover:-translate-y-1 cursor-pointer' 
                  : 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed grayscale'
                }
              `}
            >
              {/* Badge Stock */}
              <div className={`absolute top-3 right-3 text-xs font-bold px-2 py-1 rounded-full border
                 ${!hasStock 
                    ? 'bg-slate-200 text-slate-500 border-slate-300' 
                    : stock.available <= 2 
                      ? 'bg-red-50 text-red-600 border-red-100 animate-pulse' 
                      : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                 }
              `}>
                 {hasStock ? `${stock.available} Disp.` : 'Agotado'}
              </div>

              {/* Logo */}
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold mb-4 shadow-sm ${service.bgColor} ${service.color}`}>
                {service.logo}
              </div>

              {/* Info */}
              <div className="text-center w-full">
                <h3 className="font-bold text-slate-800 text-lg truncate w-full">{service.name}</h3>
                <div className="mt-2 text-indigo-600 font-bold bg-indigo-50 inline-block px-3 py-1 rounded-lg">
                   ${service.defaultPrice}
                </div>
              </div>

              {/* Hover Overlay */}
              {hasStock && (
                <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/5 rounded-2xl transition-colors" />
              )}
            </button>
          );
        })}
      </div>
      
      {filteredServices.length === 0 && (
         <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
               <AlertCircle className="text-slate-400" size={32} />
            </div>
            <h3 className="text-slate-600 font-medium">No se encontraron servicios</h3>
         </div>
      )}

    </div>
  );
};
