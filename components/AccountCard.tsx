
import React from 'react';
import { Calendar, Edit3, AlertTriangle, Clock, CheckCircle, TrendingUp, User, Plus } from 'lucide-react';
import { Account, Subscription, Client, ServiceDef } from '../types';
import { getServiceDef } from './ServiceBadge';

interface AccountCardProps {
  account: Account;
  subscriptions: Subscription[];
  clients: Client[];
  onAddSubscription: (accountId: string, profileIndex: number) => void;
  onEditAccount: (account: Account) => void;
  onViewSubscription: (subscription: Subscription) => void;
  serviceDef?: ServiceDef; // Added prop for dynamic services
}

export const AccountCard: React.FC<AccountCardProps> = ({ 
  account, subscriptions, clients, onAddSubscription, onEditAccount, onViewSubscription, serviceDef
}) => {
  // Use passed definition or fallback to default lookup
  const def = serviceDef || getServiceDef(account.service);
  const profiles = Array.from({ length: account.maxProfiles });
  
  // Local date parsing helper
  const parseLocalDate = (dateStr: string) => {
     if(!dateStr) return new Date();
     const [y, m, d] = dateStr.split('T')[0].split('-').map(Number);
     return new Date(y, m - 1, d);
  };

  // Calculate days remaining for provider payment
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const providerDate = parseLocalDate(account.providerRenewalDate);
  const daysLeftProvider = Math.ceil((providerDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  // Financials
  const totalRevenue = subscriptions.reduce((sum, s) => sum + s.price, 0);
  const netProfit = totalRevenue - account.cost;

  // Status Badge Logic
  const getStatusBadge = () => {
    if (!account.active) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
          Inactiva
        </span>
      );
    }
    if (daysLeftProvider < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-100">
          <AlertTriangle size={10} /> Expired
        </span>
      );
    }
    if (daysLeftProvider <= 5) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-orange-50 text-orange-700 border border-orange-100">
          <Clock size={10} /> Expiring Soon
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
        <CheckCircle size={10} /> OK
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-start bg-slate-50/30">
        <div className="flex gap-3">
           <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold shadow-sm ${def?.bgColor || 'bg-slate-200'} ${def?.color || 'text-slate-600'}`}>
             {def?.logo || account.service[0]}
           </div>
           <div>
             <div className="flex items-center gap-2 mb-1">
               <h3 className="font-semibold text-slate-800 text-sm truncate max-w-[120px]" title={account.email}>{account.email}</h3>
               {getStatusBadge()}
             </div>
             <p className="text-xs text-slate-500 flex items-center gap-1">
               <Calendar size={10} /> 
               {parseLocalDate(account.providerRenewalDate).toLocaleDateString()} 
               <span className={`ml-1 ${daysLeftProvider < 0 ? 'text-red-600 font-bold' : 'text-slate-400'}`}>
                 ({daysLeftProvider < 0 ? `${Math.abs(daysLeftProvider)}d ago` : `${daysLeftProvider}d`})
               </span>
             </p>
           </div>
        </div>
        <button onClick={() => onEditAccount(account)} className="text-slate-400 hover:text-indigo-600 p-1 hover:bg-slate-100 rounded">
          <Edit3 size={16} />
        </button>
      </div>

      {/* Profiles Slots */}
      <div className="p-4 flex-1">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Perfiles ({subscriptions.length}/{account.maxProfiles})
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {profiles.map((_, index) => {
             const sub = subscriptions[index];
             const client = sub ? clients.find(c => c.id === sub.clientId) : null;
             
             // Renewal Status for Client
             let statusColor = 'bg-slate-50 border-slate-200 text-slate-300';
             let daysLeftClient = 0;
             let isLate = false;
             
             if (sub) {
                const end = parseLocalDate(sub.endDate);
                daysLeftClient = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                isLate = daysLeftClient < 0;
                
                // Solid colors for clearer "Occupied" status vs "Free"
                if (isLate) {
                   statusColor = 'bg-red-500 border-red-600 text-white shadow-red-200';
                } else if (daysLeftClient <= 3) {
                   statusColor = 'bg-orange-500 border-orange-600 text-white shadow-orange-200';
                } else {
                   statusColor = 'bg-indigo-600 border-indigo-700 text-white shadow-indigo-200';
                }
             }

             return (
               <div key={index} className="relative group">
                 {sub ? (
                   <button 
                     onClick={() => onViewSubscription(sub)}
                     className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm transition-all transform hover:scale-105 hover:shadow-md ${statusColor}`}
                     title={`${client?.name || 'Cliente'} - ${isLate ? 'Vencido' : 'Activo'} (${daysLeftClient} días)`}
                   >
                     {client?.name ? (
                        <span className="font-bold text-sm">{client.name.charAt(0).toUpperCase()}</span>
                     ) : (
                        <User size={18} />
                     )}
                   </button>
                 ) : (
                   <button 
                     onClick={() => onAddSubscription(account.id, index)}
                     className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200 bg-slate-50/50 text-slate-300 hover:border-indigo-400 hover:text-indigo-500 hover:bg-white transition-all"
                     title="Disponible - Asignar Perfil"
                   >
                     <Plus size={20} strokeWidth={2.5} />
                   </button>
                 )}
               </div>
             );
          })}
        </div>
      </div>
      
      {/* Financial Stats Footer */}
      <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50">
         <div className="p-3 text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Costo</span>
            <span className="text-sm font-semibold text-slate-700">${account.cost}</span>
         </div>
         <div className="p-3 text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Ingreso</span>
            <span className="text-sm font-semibold text-indigo-600">${totalRevenue}</span>
         </div>
         <div className="p-3 text-center bg-white">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5 flex items-center justify-center gap-1">
               <TrendingUp size={10} /> Profit
            </span>
            <span className={`text-sm font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
               {netProfit > 0 ? '+' : ''}${netProfit}
            </span>
         </div>
      </div>
    </div>
  );
};
