
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, Users, AlertCircle, Wallet, 
  Activity, ArrowUpRight, ArrowDownRight, Percent, Calendar
} from 'lucide-react';
import { Account, Subscription, Client, ServiceDef } from '../types';
import { ServiceBadge } from './ServiceBadge';

interface DashboardViewProps {
  accounts: Account[];
  subscriptions: Subscription[];
  clients: Client[];
  services: ServiceDef[];
  onViewRenewals: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
  accounts, subscriptions, clients, services, onViewRenewals 
}) => {
  
  // --- CALCULATIONS ---

  const stats = useMemo(() => {
    const activeSubs = subscriptions.filter(s => s.isActive);
    const activeAccounts = accounts.filter(a => a.active);

    // Financials (Monthly)
    const monthlyRevenue = activeSubs.reduce((sum, s) => sum + (s.price / s.durationMonths), 0);
    const monthlyCost = activeAccounts.reduce((sum, a) => sum + a.cost, 0);
    const netProfit = monthlyRevenue - monthlyCost;
    const margin = monthlyRevenue > 0 ? (netProfit / monthlyRevenue) * 100 : 0;

    // Inventory / Utilization
    const totalSlots = activeAccounts.reduce((sum, a) => sum + a.maxProfiles, 0);
    const occupiedSlots = activeSubs.length;
    const utilizationRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

    // Expiring Soon (Next 7 days)
    const today = new Date();
    const expiringCount = activeSubs.filter(s => {
       const end = new Date(s.endDate);
       const diffTime = end.getTime() - today.getTime();
       const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
       return diffDays >= 0 && diffDays <= 7;
    }).length;

    return {
      monthlyRevenue,
      monthlyCost,
      netProfit,
      margin,
      totalSlots,
      occupiedSlots,
      utilizationRate,
      expiringCount,
      activeClients: new Set(activeSubs.map(s => s.clientId)).size
    };
  }, [accounts, subscriptions]);

  // Chart Data: Sales Trend (Last 6 Months)
  const salesTrendData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = d.toLocaleString('es-ES', { month: 'short' });
      
      // Calculate sales initiated in this month
      const monthlySales = subscriptions.filter(s => {
        const startDate = new Date(s.startDate);
        return startDate.getMonth() === d.getMonth() && startDate.getFullYear() === d.getFullYear();
      }).reduce((sum, s) => sum + s.price, 0);

      data.push({ name: monthName, ventas: monthlySales });
    }
    return data;
  }, [subscriptions]);

  // Chart Data: Service Distribution
  const serviceDistributionData = useMemo(() => {
    const activeSubs = subscriptions.filter(s => s.isActive);
    const counts: Record<string, number> = {};
    
    activeSubs.forEach(sub => {
       const acc = accounts.find(a => a.id === sub.accountId);
       if (acc) {
         counts[acc.service] = (counts[acc.service] || 0) + 1;
       }
    });

    return Object.entries(counts).map(([key, value]) => {
      const srv = services.find(s => s.id === key);
      // Map Tailwind classes to Hex for Recharts
      let color = '#2563eb'; // Default Blue 600 for Neostream
      if (srv?.color.includes('red')) color = '#ef4444';
      if (srv?.color.includes('green')) color = '#22c55e';
      if (srv?.color.includes('blue')) color = '#3b82f6';
      if (srv?.color.includes('purple')) color = '#a855f7';
      if (srv?.color.includes('cyan')) color = '#06b6d4';
      if (srv?.color.includes('orange')) color = '#f97316';
      
      return { name: srv?.name || key, value, color };
    }).sort((a, b) => b.value - a.value);
  }, [subscriptions, accounts, services]);

  // Recent Sales List
  const recentSales = useMemo(() => {
    return [...subscriptions]
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      .slice(0, 5);
  }, [subscriptions]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* --- Top KPI Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Revenue Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <Wallet size={48} className="text-emerald-600" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Ingreso Mensual (Est.)</p>
          <div className="flex items-end gap-2 mt-1">
             <h3 className="text-2xl font-bold text-slate-800">${stats.monthlyRevenue.toFixed(0)}</h3>
             <span className="text-xs text-emerald-600 font-bold mb-1 flex items-center">
                <ArrowUpRight size={14} /> +{stats.activeClients} cltes
             </span>
          </div>
          <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* Profit Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <TrendingUp size={48} className="text-blue-600" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Ganancia Neta</p>
          <div className="flex items-end gap-2 mt-1">
             <h3 className="text-2xl font-bold text-slate-800">${stats.netProfit.toFixed(0)}</h3>
             <span className="text-xs text-blue-600 font-bold mb-1 flex items-center">
                {stats.margin.toFixed(0)}% margen
             </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Costos: ${stats.monthlyCost.toFixed(0)}</p>
        </div>

        {/* Utilization Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <Activity size={48} className="text-sky-500" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Ocupación de Stock</p>
          <div className="flex items-end gap-2 mt-1">
             <h3 className="text-2xl font-bold text-slate-800">{stats.utilizationRate.toFixed(0)}%</h3>
             <span className="text-xs text-slate-500 mb-1">
                {stats.occupiedSlots}/{stats.totalSlots} perfiles
             </span>
          </div>
          <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
             <div 
               className={`h-full rounded-full ${stats.utilizationRate > 90 ? 'bg-red-500' : 'bg-sky-500'}`} 
               style={{ width: `${stats.utilizationRate}%` }}
             ></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">{stats.totalSlots - stats.occupiedSlots} perfiles disponibles</p>
        </div>

         {/* Expiring Card */}
         <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group cursor-pointer hover:border-orange-200 transition-colors" onClick={onViewRenewals}>
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <AlertCircle size={48} className="text-orange-600" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Vencen en 7 días</p>
          <div className="flex items-end gap-2 mt-1">
             <h3 className="text-2xl font-bold text-orange-600">{stats.expiringCount}</h3>
             <span className="text-xs text-orange-600 font-medium mb-1 flex items-center">
                Atención req.
             </span>
          </div>
          <button className="mt-3 text-xs font-semibold text-orange-600 hover:text-orange-800 flex items-center gap-1">
             Ver renovaciones <ArrowUpRight size={12} />
          </button>
        </div>
      </div>

      {/* --- Charts Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-80 lg:h-96">
        
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
           <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-600" />
              Tendencia de Ventas (Últimos 6 meses)
           </h3>
           <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrendData}>
                   <defs>
                      <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                         <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(val) => `$${val}`} />
                   <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => [`$${value}`, 'Ventas']}
                   />
                   <Area type="monotone" dataKey="ventas" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorVentas)" />
                </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Service Distribution Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
           <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
              <Percent size={18} className="text-slate-600" />
              Distribución por Servicio
           </h3>
           <div className="flex-1 w-full min-h-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                       data={serviceDistributionData}
                       innerRadius={60}
                       outerRadius={80}
                       paddingAngle={5}
                       dataKey="value"
                    >
                       {serviceDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                       ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                       formatter={(value: number) => [`${value} cuentas`, '']}
                    />
                 </PieChart>
              </ResponsiveContainer>
              {/* Center Text Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-3xl font-bold text-slate-800">{stats.occupiedSlots}</span>
                 <span className="text-xs text-slate-400">Activos</span>
              </div>
           </div>
           <div className="mt-4 space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
              {serviceDistributionData.map((item) => (
                 <div key={item.name} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                       <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                       <span className="text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{((item.value / stats.occupiedSlots) * 100).toFixed(0)}%</span>
                 </div>
              ))}
           </div>
        </div>
      </div>

      {/* --- Bottom Lists --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         
         {/* Recent Sales */}
         <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Calendar size={18} className="text-emerald-600" />
                  Últimas Ventas
               </h3>
            </div>
            <div className="divide-y divide-slate-50">
               {recentSales.map(sub => {
                  const client = clients.find(c => c.id === sub.clientId);
                  const account = accounts.find(a => a.id === sub.accountId);
                  const srv = services.find(s => s.id === account?.service);
                  
                  return (
                     <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${srv?.bgColor || 'bg-slate-100'} ${srv?.color || 'text-slate-500'}`}>
                              {srv?.logo || '?'}
                           </div>
                           <div>
                              <p className="text-sm font-semibold text-slate-800">{client?.name || 'Cliente'}</p>
                              <p className="text-xs text-slate-500">{new Date(sub.startDate).toLocaleDateString()} • {sub.durationMonths} mes(es)</p>
                           </div>
                        </div>
                        <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                           +${sub.price}
                        </span>
                     </div>
                  );
               })}
               {recentSales.length === 0 && (
                  <div className="p-8 text-center text-slate-400 text-sm">No hay ventas registradas aún.</div>
               )}
            </div>
         </div>

         {/* Quick Actions / Tips */}
         <div className="bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl shadow-lg p-6 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
               <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                  <Activity size={24} className="text-blue-200" />
               </div>
               <h3 className="text-xl font-bold mb-2">Consejo para crecer 🚀</h3>
               <p className="text-blue-100 text-sm mb-6 leading-relaxed">
                  Tu tasa de ocupación es del <span className="text-white font-bold">{stats.utilizationRate.toFixed(0)}%</span>. 
                  {stats.utilizationRate < 70 
                     ? " Tienes muchos perfiles vacíos. ¡Lanza una promoción en WhatsApp para llenar esos espacios y aumentar tu margen!" 
                     : " ¡Excelente ocupación! Considera adquirir más cuentas mayoristas para no quedarte sin stock."}
               </p>
               <button onClick={onViewRenewals} className="bg-white text-blue-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-50 transition-colors w-fit">
                  Ver Renovaciones Pendientes
               </button>
            </div>
            
            {/* Background Decorations */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-600 rounded-full opacity-30 blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-sky-500 rounded-full opacity-30 blur-3xl"></div>
         </div>

      </div>

    </div>
  );
};
