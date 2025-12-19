
import React, { useMemo, useState } from 'react';
import { Bell, CheckCircle2, Clock, Send, Search, Check, History, AlertCircle } from 'lucide-react';
import { Client, Subscription, Account, ServiceDef, Reminder } from '../types';
import { ServiceBadge } from './ServiceBadge';

interface RemindersViewProps {
  clients: Client[];
  subscriptions: Subscription[];
  accounts: Account[];
  services: ServiceDef[];
  reminders: Reminder[];
  onAddReminder: (reminder: Omit<Reminder, 'id'>) => void;
  onSendNow: (sub: Subscription, days: number) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  clients, subscriptions, accounts, services, reminders, onAddReminder, onSendNow
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  // Helper date function
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const [y, m, d] = dateStr.split('T')[0].split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const getDaysLeft = (dateStr: string) => {
    const target = parseLocalDate(dateStr);
    const now = new Date();
    now.setHours(0,0,0,0);
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const isSentToday = (subId: string) => {
     const today = new Date().toDateString();
     return reminders.some(r => r.subscriptionId === subId && new Date(r.sentAt).toDateString() === today);
  };

  // 1. Calculate Pending Reminders (Automated Logic)
  // Logic: Active subscriptions expiring in next 5 days OR expired in last 5 days
  // Filter out if already sent TODAY
  const pendingReminders = useMemo(() => {
     return subscriptions.filter(sub => {
        const days = getDaysLeft(sub.endDate);
        const inRange = days <= 5 && days >= -5; // Expiring soon or recently expired
        if (!inRange) return false;
        
        // Check if sent today
        if (isSentToday(sub.id)) return false;

        // Search Filter
        if (searchTerm) {
           const client = clients.find(c => c.id === sub.clientId);
           const acc = accounts.find(a => a.id === sub.accountId);
           const searchLower = searchTerm.toLowerCase();
           return client?.name.toLowerCase().includes(searchLower) || 
                  client?.phone.includes(searchTerm) ||
                  acc?.service.toLowerCase().includes(searchLower);
        }

        return true;
     }).sort((a, b) => getDaysLeft(a.endDate) - getDaysLeft(b.endDate));
  }, [subscriptions, reminders, clients, accounts, searchTerm]);

  // 2. Format History
  const historyList = useMemo(() => {
     return [...reminders].sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
       .filter(r => {
          if (!searchTerm) return true;
          const client = clients.find(c => c.id === r.clientId);
          return client?.name.toLowerCase().includes(searchTerm.toLowerCase());
       });
  }, [reminders, clients, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
       
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
             <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Bell className="text-indigo-600" />
                Centro de Recordatorios
             </h2>
             <p className="text-slate-500 text-sm">Gestiona y envía avisos de renovación a tus clientes.</p>
          </div>
          
          <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm w-full sm:w-auto">
             <button 
               onClick={() => setActiveTab('pending')}
               className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${activeTab === 'pending' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
             >
                <Clock size={16} /> Por Enviar ({pendingReminders.length})
             </button>
             <button 
               onClick={() => setActiveTab('history')}
               className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
             >
                <History size={16} /> Historial
             </button>
          </div>
       </div>

       {/* Search Bar */}
       <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={activeTab === 'pending' ? "Buscar por cliente o servicio..." : "Buscar en historial..."}
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white shadow-sm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
       </div>

       {/* PENDING VIEW */}
       {activeTab === 'pending' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
             {pendingReminders.map(sub => {
                const client = clients.find(c => c.id === sub.clientId);
                const account = accounts.find(a => a.id === sub.accountId);
                const days = getDaysLeft(sub.endDate);
                const isLate = days < 0;

                return (
                   <div key={sub.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-all flex justify-between items-center group">
                      <div className="flex items-start gap-4">
                         <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold bg-slate-100 text-slate-600`}>
                            {client?.name.charAt(0).toUpperCase()}
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-800">{client?.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                               <ServiceBadge service={account?.service || 'Netflix'} size="sm" />
                               <span className="text-xs text-slate-500">{sub.profileName}</span>
                            </div>
                            <div className={`text-xs font-bold mt-2 flex items-center gap-1 ${isLate ? 'text-red-600' : days <= 3 ? 'text-orange-600' : 'text-slate-500'}`}>
                               {isLate ? <AlertCircle size={12} /> : <Clock size={12} />}
                               {isLate ? `Venció hace ${Math.abs(days)} días` : `Vence en ${days} días`}
                            </div>
                         </div>
                      </div>

                      <button 
                        onClick={() => onSendNow(sub, days)}
                        className="flex flex-col items-center gap-1 bg-green-50 text-green-700 px-4 py-2 rounded-lg hover:bg-green-600 hover:text-white transition-all border border-green-200 hover:shadow-md"
                      >
                         <Send size={20} />
                         <span className="text-xs font-bold">Enviar</span>
                      </button>
                   </div>
                );
             })}
             
             {pendingReminders.length === 0 && (
                <div className="col-span-full py-16 text-center">
                   <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4 text-slate-400">
                      <CheckCircle2 size={32} />
                   </div>
                   <h3 className="text-slate-600 font-medium">¡Todo al día!</h3>
                   <p className="text-slate-400 text-sm mt-1">No hay recordatorios pendientes para hoy.</p>
                </div>
             )}
          </div>
       )}

       {/* HISTORY VIEW */}
       {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                   <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                      <tr>
                         <th className="p-4">Fecha Envío</th>
                         <th className="p-4">Cliente</th>
                         <th className="p-4">Servicio</th>
                         <th className="p-4">Estado Renovación</th>
                         <th className="p-4">Canal</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {historyList.map(reminder => {
                         const client = clients.find(c => c.id === reminder.clientId);
                         const sub = subscriptions.find(s => s.id === reminder.subscriptionId);
                         const account = accounts.find(a => a.id === sub?.accountId);
                         const date = new Date(reminder.sentAt);

                         return (
                            <tr key={reminder.id} className="hover:bg-slate-50">
                               <td className="p-4 text-slate-600">
                                  <div className="font-medium">{date.toLocaleDateString()}</div>
                                  <div className="text-xs text-slate-400">{date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                               </td>
                               <td className="p-4 font-medium text-slate-800">{client?.name || 'Cliente Eliminado'}</td>
                               <td className="p-4">
                                  {sub ? (
                                     <div className="flex flex-col">
                                        <span className="text-slate-700 text-xs font-bold">{account?.service}</span>
                                        <span className="text-xs text-slate-400">{sub.profileName}</span>
                                     </div>
                                  ) : <span className="text-xs text-slate-400 italic">Sub. Eliminada</span>}
                               </td>
                               <td className="p-4">
                                  <span className={`text-xs px-2 py-1 rounded-full ${reminder.daysToRenewal < 0 ? 'bg-red-100 text-red-700' : 'bg-blue-50 text-blue-700'}`}>
                                     {reminder.daysToRenewal < 0 ? `Vencido (${Math.abs(reminder.daysToRenewal)}d)` : `${reminder.daysToRenewal} días para vencer`}
                                  </span>
                               </td>
                               <td className="p-4">
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 px-2 py-1 rounded border border-green-100">
                                     <Send size={10} /> WhatsApp
                                  </span>
                               </td>
                            </tr>
                         );
                      })}
                      {historyList.length === 0 && (
                         <tr>
                            <td colSpan={5} className="p-8 text-center text-slate-400">
                               No hay historial de recordatorios.
                            </td>
                         </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
       )}

    </div>
  );
};
