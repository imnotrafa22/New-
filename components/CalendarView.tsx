
import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, DollarSign, AlertCircle } from 'lucide-react';
import { Account, ServiceDef } from '../types';
import { ServiceBadge } from './ServiceBadge';

interface CalendarViewProps {
  accounts: Account[];
  services: ServiceDef[];
  onRenewAccount: (accountId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ accounts, services, onRenewAccount }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Domingo

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Filter accounts expiring in this month
  const monthlyAccounts = useMemo(() => {
    return accounts.filter(acc => {
       if (!acc.active) return false;
       const d = new Date(acc.providerRenewalDate);
       // Check if renewal is in the displayed month/year OR if it's already expired (past date)
       // We show expired accounts regardless of month so they aren't missed, or strictly current month?
       // Let's show strictly current month for the calendar visual, but maybe highlight expired separately.
       // For this view, let's stick to what falls in this specific month view.
       return d.getMonth() === month && d.getFullYear() === year;
    }).sort((a, b) => new Date(a.providerRenewalDate).getTime() - new Date(b.providerRenewalDate).getTime());
  }, [accounts, month, year]);

  const totalCost = monthlyAccounts.reduce((sum, acc) => sum + acc.cost, 0);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
  };

  // Helper to get accounts for a specific day
  const getAccountsForDay = (day: number) => {
    return monthlyAccounts.filter(acc => {
      const d = new Date(acc.providerRenewalDate);
      // Correction for timezone offset if necessary, but assuming standard string YYYY-MM-DD
      // Parsing string directly avoids timezone shifts often
      const parts = acc.providerRenewalDate.split('-');
      return parseInt(parts[2]) === day;
    });
  };

  const filteredList = selectedDay 
    ? getAccountsForDay(selectedDay) 
    : monthlyAccounts;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      
      {/* Left Column: Calendar Grid */}
      <div className="flex-1 flex flex-col gap-6">
         
         {/* Month Header */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-4">
               <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                  <CalendarIcon size={24} />
               </div>
               <div>
                  <h2 className="text-2xl font-bold text-slate-800 capitalize">{monthNames[month]} {year}</h2>
                  <p className="text-slate-500 text-sm">Calendario de Pagos a Proveedores</p>
               </div>
            </div>
            <div className="flex items-center gap-2">
               <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
                  <ChevronLeft size={24} />
               </button>
               <button onClick={() => setCurrentDate(new Date())} className="text-sm font-medium text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-md">
                  Hoy
               </button>
               <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
                  <ChevronRight size={24} />
               </button>
            </div>
         </div>

         {/* Calendar Grid */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1">
            <div className="grid grid-cols-7 mb-4">
               {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                  <div key={day} className="text-center text-sm font-semibold text-slate-400 uppercase tracking-wider py-2">
                     {day}
                  </div>
               ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
               {/* Empty slots for start of month */}
               {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square"></div>
               ))}
               
               {/* Days */}
               {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dayAccounts = getAccountsForDay(day);
                  const hasPayments = dayAccounts.length > 0;
                  const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                  const isSelected = selectedDay === day;

                  return (
                     <button
                        key={day}
                        onClick={() => setSelectedDay(isSelected ? null : day)}
                        className={`
                           aspect-square rounded-xl border flex flex-col items-center justify-start pt-2 relative transition-all
                           ${isSelected ? 'ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-indigo-300 hover:bg-slate-50'}
                           ${isToday ? 'bg-indigo-50 font-bold text-indigo-700' : ''}
                        `}
                     >
                        <span className={`text-sm ${isToday ? 'bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center -mt-1' : 'text-slate-700'}`}>
                           {day}
                        </span>
                        
                        {hasPayments && (
                           <div className="mt-1 flex flex-col items-center gap-0.5 w-full px-1">
                              {dayAccounts.slice(0, 3).map(acc => {
                                 const srv = services.find(s => s.id === acc.service);
                                 return (
                                    <div key={acc.id} className={`w-full h-1.5 rounded-full ${srv?.bgColor.replace('bg-', 'bg-') || 'bg-slate-300'}`} title={srv?.name}></div>
                                 );
                              })}
                              {dayAccounts.length > 3 && (
                                 <span className="text-[10px] text-slate-400 leading-none">+</span>
                              )}
                              <span className="text-[10px] font-bold text-slate-500 mt-1">${dayAccounts.reduce((s, a) => s + a.cost, 0)}</span>
                           </div>
                        )}
                     </button>
                  );
               })}
            </div>
         </div>
      </div>

      {/* Right Column: Summary List */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
         
         {/* Summary Card */}
         <div className="bg-indigo-900 rounded-xl p-6 text-white shadow-lg">
            <h3 className="text-indigo-200 text-sm font-medium mb-1">Total a Pagar ({monthNames[month]})</h3>
            <div className="flex items-center gap-2">
               <DollarSign size={28} className="text-indigo-400" />
               <span className="text-4xl font-bold">{totalCost}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-indigo-800 flex justify-between text-sm">
               <span className="text-indigo-300">Cuentas por vencer:</span>
               <span className="font-bold">{monthlyAccounts.length}</span>
            </div>
         </div>

         {/* Detailed List */}
         <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden max-h-[600px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
               <h3 className="font-bold text-slate-800">
                  {selectedDay ? `Vencimientos del ${selectedDay}` : `Todos los vencimientos (${monthNames[month]})`}
               </h3>
            </div>
            <div className="overflow-y-auto p-4 space-y-3 flex-1">
               {filteredList.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                     <CalendarIcon size={32} className="mx-auto mb-2 opacity-50" />
                     <p>No hay pagos pendientes para este periodo.</p>
                  </div>
               ) : (
                  filteredList.map(acc => {
                     const service = services.find(s => s.id === acc.service);
                     const today = new Date();
                     const renewal = new Date(acc.providerRenewalDate);
                     const diffDays = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                     const isLate = diffDays < 0;

                     return (
                        <div key={acc.id} className="flex gap-3 p-3 rounded-lg border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 transition-all group">
                           <div className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-sm ${service?.bgColor} ${service?.color}`}>
                              {service?.logo}
                           </div>
                           <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start">
                                 <h4 className="font-medium text-slate-800 text-sm truncate">{acc.email}</h4>
                                 <span className="font-bold text-slate-700 text-sm">${acc.cost}</span>
                              </div>
                              <div className="flex justify-between items-center mt-1">
                                 <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${isLate ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                                    {new Date(acc.providerRenewalDate).toLocaleDateString()}
                                 </span>
                                 <button 
                                    onClick={() => onRenewAccount(acc.id)}
                                    className="text-xs text-indigo-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                 >
                                    Pagar
                                 </button>
                              </div>
                           </div>
                        </div>
                     );
                  })
               )}
            </div>
         </div>

      </div>
    </div>
  );
};
