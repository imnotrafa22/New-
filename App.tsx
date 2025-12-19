
import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  MonitorPlay,
  CalendarClock,
  Menu,
  X,
  Plus,
  Search,
  LogOut,
  AlertTriangle,
  ExternalLink,
  Filter,
  Layers,
  Edit2,
  Trash,
  Eye,
  CreditCard,
  Briefcase,
  Zap,
  Calendar,
  LayoutGrid,
  List,
  CheckCircle,
  Clock,
  TrendingUp,
  Settings,
  Download,
  Bell
} from 'lucide-react';
import { useStore } from './hooks/useStore';
import { AccountCard } from './components/AccountCard';
import { SubscriptionModal } from './components/SubscriptionModal';
import { AccountModal } from './components/AccountModal';
import { ServiceModal } from './components/ServiceModal';
import { ClientModal } from './components/ClientModal';
import { ClientDetailsModal } from './components/ClientDetailsModal';
import { StatCard } from './components/StatCard';
import { ServiceBadge } from './components/ServiceBadge';
import { AssistantModal } from './components/AssistantModal';
import { RenewalModal } from './components/RenewalModal';
import { POSView } from './components/POSView';
import { CalendarView } from './components/CalendarView';
import { ConfirmationDialog } from './components/ConfirmationDialog';
import { DashboardView } from './components/DashboardView';
import { LoginPage } from './components/LoginPage';
import { AdminSettingsView } from './components/AdminSettingsView'; 
import { RemindersView } from './components/RemindersView';
import { Subscription, Account, ServiceDef, Client } from './types';

function App() {
  const { 
    accounts, clients, subscriptions, services, logoUrl, reminders,
    addAccount, addSubscription, renewSubscription, cancelSubscription, 
    addService, updateService, deleteService, addClient, updateClient,
    renewAccount, updateAccount, resetSystem, addReminder
  } = useStore();

  // Update Favicon dynamically
  useEffect(() => {
    const link: any = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.type = 'image/x-icon';
    link.rel = 'icon';
    link.href = logoUrl;
    document.getElementsByTagName('head')[0].appendChild(link);
  }, [logoUrl]);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [view, setView] = useState<'dashboard' | 'accounts' | 'clients' | 'renewals' | 'services' | 'pos' | 'calendar' | 'settings' | 'reminders'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [renewalTab, setRenewalTab] = useState<'clients' | 'providers'>('clients');
  
  // View Modes
  const [accountsViewMode, setAccountsViewMode] = useState<'grid' | 'list'>('grid');

  // Modals state
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  
  // Selection State
  const [editingService, setEditingService] = useState<ServiceDef | undefined>(undefined);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>(undefined);
  const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);
  
  // Renewal Modal State
  const [renewalTarget, setRenewalTarget] = useState<{subId: string, clientName: string, serviceName: string} | null>(null);
  
  // Confirmation Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDestructive?: boolean;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  const [subModalInit, setSubModalInit] = useState<{accountId?: string, profileName?: string, serviceId?: string}>({});
  const [selectedSubForAI, setSelectedSubForAI] = useState<{sub: Subscription, days: number} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filters
  const [clientFilterService, setClientFilterService] = useState<string>('All');
  const [clientFilterStatus, setClientFilterStatus] = useState<'All' | 'Active' | 'Late' | 'Expiring'>('All');
  const [accountFilterService, setAccountFilterService] = useState<string>('All');
  
  // Renewal Filters
  const [renewalFilterService, setRenewalFilterService] = useState<string>('All');
  const [renewalSearchTerm, setRenewalSearchTerm] = useState('');
  
  // Date Filters for Renewals
  const [renewalDateFilter, setRenewalDateFilter] = useState<'all' | 'expired' | '7days' | '30days' | 'custom'>('all');
  const [renewalCustomDates, setRenewalCustomDates] = useState({ start: '', end: '' });

  // --- AUTH LOGIC ---
  useEffect(() => {
    const storedAuth = localStorage.getItem('neo_auth');
    if (storedAuth === 'true') {
      setIsAuthenticated(true);
    }
    setAuthChecked(true);
  }, []);

  const handleLogin = () => {
    localStorage.setItem('neo_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogoutAction = () => {
    localStorage.removeItem('neo_auth');
    setIsAuthenticated(false);
    setView('dashboard'); // Reset view on logout
  };

  const handleLogoutRequest = () => {
    setMobileMenuOpen(false);
    setConfirmDialog({
      isOpen: true,
      title: 'Cerrar Sesión',
      message: '¿Estás seguro que deseas salir del sistema?',
      isDestructive: false,
      onConfirm: handleLogoutAction
    });
  };

  // Reset filters when view changes
  useEffect(() => {
    setSearchTerm('');
    setClientFilterService('All');
    setClientFilterStatus('All');
    setAccountFilterService('All');
    setRenewalFilterService('All');
    setRenewalSearchTerm('');
    setRenewalDateFilter('all');
  }, [view]);

  // Derived Data & Helpers
  
  // Parse date string (YYYY-MM-DD) as local date to prevent timezone shifts
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDate = (dateStr: string) => {
    return parseLocalDate(dateStr).toLocaleDateString();
  };

  const getDaysLeft = (dateStr: string) => {
    const target = parseLocalDate(dateStr);
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Compare against start of today
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const dashboardStats = useMemo(() => {
    const activeSubs = subscriptions.filter(s => s.isActive);
    const totalRevenue = activeSubs.reduce((sum, s) => sum + s.price, 0);
    const totalCost = accounts.filter(a => a.active).reduce((sum, a) => sum + a.cost, 0);
    const expiringSoon = activeSubs.filter(s => {
       const d = getDaysLeft(s.endDate);
       return d >= 0 && d <= 5;
    }).length;
    
    return {
      revenue: totalRevenue,
      cost: totalCost,
      profit: totalRevenue - totalCost,
      activeSubs: activeSubs.length,
      expiring: expiringSoon
    };
  }, [accounts, subscriptions]);

  const expiringSubscriptions = useMemo(() => {
    return subscriptions
      .filter(s => s.isActive)
      .map(s => ({ ...s, daysLeft: getDaysLeft(s.endDate) }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [subscriptions]);

  const expiringAccounts = useMemo(() => {
     return accounts
       .filter(a => a.active)
       .map(a => ({ ...a, daysLeft: getDaysLeft(a.providerRenewalDate) }))
       .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [accounts]);

  // Helper for Date Filtering
  const checkDateFilter = (targetDateStr: string) => {
    const target = parseLocalDate(targetDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (renewalDateFilter === 'all') return true;
    
    if (renewalDateFilter === 'expired') {
        return target < today;
    }

    if (renewalDateFilter === '7days') {
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        return target >= today && target <= nextWeek;
    }

    if (renewalDateFilter === '30days') {
        const nextMonth = new Date(today);
        nextMonth.setDate(today.getDate() + 30);
        return target >= today && target <= nextMonth;
    }

    if (renewalDateFilter === 'custom') {
        const start = renewalCustomDates.start ? parseLocalDate(renewalCustomDates.start) : null;
        const end = renewalCustomDates.end ? parseLocalDate(renewalCustomDates.end) : null;
        if (end) end.setHours(23,59,59,999);

        if (start && end) return target >= start && target <= end;
        if (start) return target >= start;
        if (end) return target <= end;
        return true; 
    }
    return true;
  };

  const filteredRenewals = useMemo(() => {
     return expiringSubscriptions.filter(sub => {
        const client = clients.find(c => c.id === sub.clientId);
        const account = accounts.find(a => a.id === sub.accountId);
        
        const matchesService = renewalFilterService === 'All' || account?.service === renewalFilterService;
        const matchesSearch = renewalSearchTerm === '' || 
                              client?.name.toLowerCase().includes(renewalSearchTerm.toLowerCase()) ||
                              client?.phone.includes(renewalSearchTerm);
        
        const matchesDate = checkDateFilter(sub.endDate);
        
        return matchesService && matchesSearch && matchesDate;
     });
  }, [expiringSubscriptions, clients, accounts, renewalFilterService, renewalSearchTerm, renewalDateFilter, renewalCustomDates]);

  const filteredProviderRenewals = useMemo(() => {
     return expiringAccounts.filter(acc => {
        const matchesService = renewalFilterService === 'All' || acc.service === renewalFilterService;
        const matchesSearch = renewalSearchTerm === '' || acc.email.toLowerCase().includes(renewalSearchTerm.toLowerCase());
        const matchesDate = checkDateFilter(acc.providerRenewalDate);
        return matchesService && matchesSearch && matchesDate;
     });
  }, [expiringAccounts, renewalFilterService, renewalSearchTerm, renewalDateFilter, renewalCustomDates]);

  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      // Search
      const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            client.phone.includes(searchTerm);
      
      const clientSubs = subscriptions.filter(s => s.clientId === client.id);

      // Service Filter
      const matchesService = clientFilterService === 'All' 
         ? true 
         : clientSubs.some(s => {
             const acc = accounts.find(a => a.id === s.accountId);
             return acc?.service === clientFilterService && s.isActive;
         });

      // Status/Debt Filter
      const matchesStatus = (() => {
         if (clientFilterStatus === 'All') return true;
         if (clientFilterStatus === 'Late') return clientSubs.some(s => s.isActive && getDaysLeft(s.endDate) < 0);
         if (clientFilterStatus === 'Expiring') return clientSubs.some(s => s.isActive && getDaysLeft(s.endDate) >= 0 && getDaysLeft(s.endDate) <= 5);
         if (clientFilterStatus === 'Active') return clientSubs.some(s => s.isActive && getDaysLeft(s.endDate) >= 0);
         return true;
      })();
      
      return matchesSearch && matchesService && matchesStatus;
    });
  }, [clients, subscriptions, accounts, searchTerm, clientFilterService, clientFilterStatus]);

  const filteredAccounts = useMemo(() => {
    return accounts.filter(account => {
       const matchesSearch = account.email.toLowerCase().includes(searchTerm.toLowerCase());
       const matchesService = accountFilterService === 'All' || account.service === accountFilterService;
       return matchesSearch && matchesService;
    });
  }, [accounts, searchTerm, accountFilterService]);

  const handleOpenSubModal = (accountId?: string, profileIndex?: number, serviceId?: string) => {
    setSubModalInit({ 
      accountId, 
      profileName: typeof profileIndex === 'number' ? `Perfil ${profileIndex + 1}` : '',
      serviceId
    });
    setIsSubModalOpen(true);
  };
  
  const handleEditService = (service: ServiceDef) => {
    setEditingService(service);
    setIsServiceModalOpen(true);
  };

  const handleDeleteService = (id: string) => {
    const activeAccounts = accounts.filter(a => a.service === id && a.active).length;
    if (activeAccounts > 0) {
      alert(`No puedes eliminar este servicio porque tiene ${activeAccounts} cuentas activas. Elimina o archiva las cuentas primero.`);
      return;
    }
    
    setConfirmDialog({
      isOpen: true,
      title: 'Eliminar Servicio',
      message: '¿Estás seguro de eliminar este servicio? Esta acción no se puede deshacer.',
      isDestructive: true,
      onConfirm: () => deleteService(id)
    });
  };

  const handleEditClient = (client: Client) => {
     setEditingClient(client);
     setIsClientModalOpen(true);
  }

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setIsAccountModalOpen(true);
  }

  const handleCreateAccount = () => {
    setEditingAccount(undefined);
    setIsAccountModalOpen(true);
  }

  const handleRenewClick = (sub: Subscription) => {
     const client = clients.find(c => c.id === sub.clientId);
     const account = accounts.find(a => a.id === sub.accountId);
     setRenewalTarget({
       subId: sub.id,
       clientName: client?.name || 'Cliente',
       serviceName: account?.service || 'Servicio'
     });
  };

  const confirmRenewal = (months: number) => {
    if (renewalTarget) {
      renewSubscription(renewalTarget.subId, months);
      setRenewalTarget(null);
    }
  };

  const handleCancelFromRenewals = (sub: Subscription) => {
      const client = clients.find(c => c.id === sub.clientId);
      setConfirmDialog({
        isOpen: true,
        title: 'Liberar Perfil',
        message: `¿Liberar perfil de ${client?.name || 'Cliente'}? Pasará a inactivo.`,
        isDestructive: true,
        onConfirm: () => cancelSubscription(sub.id)
      });
  };

  const handleExportClients = () => {
    // Define headers
    const csvRows = [
      ['ID', 'Nombre', 'Teléfono', 'Email', 'Notas', 'Servicios', 'Estado']
    ];

    filteredClients.forEach(client => {
      const clientSubs = subscriptions.filter(s => s.clientId === client.id && s.isActive);
      const hasDebt = clientSubs.some(s => getDaysLeft(s.endDate) < 0);
      
      // Get Service Names
      const serviceNames = clientSubs.map(s => {
         const acc = accounts.find(a => a.id === s.accountId);
         return acc?.service || 'Desconocido';
      }).join('; ');

      // Determine Status Text
      let status = 'Inactivo';
      if (clientSubs.length > 0) {
          status = hasDebt ? 'Con Deuda' : 'Al día';
      }

      // Escape helper
      const clean = (text: string) => `"${(text || '').replace(/"/g, '""')}"`;

      csvRows.push([
        clean(client.id),
        clean(client.name),
        clean(client.phone),
        clean(client.email || ''),
        clean(client.notes || ''),
        clean(serviceNames),
        clean(status)
      ]);
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `clientes_neostream_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportAccounts = () => {
    // Define headers
    const csvRows = [
      ['ID', 'Servicio', 'Email', 'Password', 'Costo', 'Renovación', 'Ocupación', 'Estado', 'Notas']
    ];

    filteredAccounts.forEach(acc => {
      const srvName = services.find(s => s.id === acc.service)?.name || acc.service;
      const used = subscriptions.filter(s => s.accountId === acc.id && s.isActive).length;
      
      const clean = (text: string) => `"${(text || '').replace(/"/g, '""')}"`;

      csvRows.push([
        clean(acc.id),
        clean(srvName),
        clean(acc.email),
        clean(acc.password || ''),
        clean(acc.cost.toString()),
        formatDate(acc.providerRenewalDate),
        clean(`${used}/${acc.maxProfiles}`),
        clean(acc.active ? 'Activa' : 'Inactiva'),
        clean(acc.notes || '')
      ]);
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `cuentas_neostream_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAccountStatusNode = (account: Account) => {
      const days = getDaysLeft(account.providerRenewalDate);
      if (!account.active) {
         return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">Inactiva</span>;
      }
      if (days < 0) {
         return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-100"><AlertTriangle size={12} /> Expired</span>;
      }
      if (days <= 5) {
         return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-orange-50 text-orange-700 border border-orange-100"><Clock size={12} /> Soon</span>;
      }
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100"><CheckCircle size={12} /> OK</span>;
  };

  const handleReminderSent = () => {
    if (selectedSubForAI) {
      addReminder({
        subscriptionId: selectedSubForAI.sub.id,
        clientId: selectedSubForAI.sub.clientId,
        sentAt: new Date().toISOString(),
        channel: 'whatsapp',
        type: 'manual',
        daysToRenewal: selectedSubForAI.days
      });
      setSelectedSubForAI(null); // Close modal
    }
  };

  // --- RENDER ---
  
  if (!authChecked) return null; // Prevent flicker before localstorage check
  if (!isAuthenticated) return <LoginPage onLogin={handleLogin} logoUrl={logoUrl} />;

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-950 text-white transform transition-transform duration-200 lg:translate-x-0 lg:static ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shadow-2xl`}>
        <div className="p-6 border-b border-slate-900 flex items-center justify-between lg:block">
          {/* Logo Neostream */}
          <div className="w-full flex justify-center lg:justify-start">
             <img 
               src={logoUrl} 
               alt="Neostream CRM" 
               className="h-16 w-auto object-contain rounded-lg" 
             />
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400">
            <X />
          </button>
        </div>
        
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'pos', label: 'Punto de Venta', icon: Zap },
            { id: 'reminders', label: 'Recordatorios', icon: Bell },
            { id: 'calendar', label: 'Calendario Pagos', icon: Calendar },
            { id: 'accounts', label: 'Cuentas', icon: MonitorPlay },
            { id: 'clients', label: 'Clientes', icon: Users },
            { id: 'renewals', label: 'Renovaciones', icon: CalendarClock },
            { id: 'services', label: 'Servicios', icon: Layers },
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => { setView(item.id as any); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                view === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-900 space-y-2">
            
            <button 
              onClick={() => { setView('settings'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-xl transition-all text-sm font-medium ${
                view === 'settings' 
                  ? 'bg-slate-800 text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
               <Settings size={18} />
               Configuración
            </button>

            <button 
              onClick={handleLogoutRequest}
              className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-900 transition-colors text-sm font-medium"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>

        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden text-slate-500 p-1">
              <Menu />
            </button>
            <h1 className="text-xl font-bold text-slate-800 capitalize">
               {view === 'dashboard' ? 'Resumen del Negocio' : 
                view === 'settings' ? 'Configuración' :
                view === 'reminders' ? 'Recordatorios' :
                view === 'clients' ? 'Directorio de Clientes' : 
                view === 'pos' ? 'Venta Rápida' : 
                view === 'calendar' ? 'Calendario de Pagos' : view}
            </h1>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => handleOpenSubModal()} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm shadow-blue-200 transition-colors">
                <Plus size={18} />
                <span className="hidden sm:inline">Nueva Venta</span>
             </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          
          {/* DASHBOARD VIEW */}
          {view === 'dashboard' && (
             <DashboardView 
               accounts={accounts}
               subscriptions={subscriptions}
               clients={clients}
               services={services}
               onViewRenewals={() => setView('renewals')}
             />
          )}

          {/* REMINDERS VIEW */}
          {view === 'reminders' && (
             <RemindersView 
               clients={clients}
               subscriptions={subscriptions}
               accounts={accounts}
               services={services}
               reminders={reminders}
               onAddReminder={addReminder}
               onSendNow={(sub, days) => setSelectedSubForAI({ sub, days })}
             />
          )}
          
          {/* ADMIN SETTINGS VIEW */}
          {view === 'settings' && (
             <AdminSettingsView 
                onResetSystem={resetSystem}
                onLogout={handleLogoutRequest}
             />
          )}

          {/* POS VIEW */}
          {view === 'pos' && (
             <POSView 
                services={services}
                accounts={accounts}
                subscriptions={subscriptions}
                onSelectService={(serviceId) => handleOpenSubModal(undefined, undefined, serviceId)}
             />
          )}

          {/* CALENDAR VIEW */}
          {view === 'calendar' && (
             <CalendarView
                accounts={accounts}
                services={services}
                onRenewAccount={renewAccount}
             />
          )}

          {/* ACCOUNTS VIEW */}
          {view === 'accounts' && (
             <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                   <div className="flex gap-2 w-full sm:w-auto">
                      <div className="relative w-full sm:w-64">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <input 
                            type="text" 
                            placeholder="Buscar cuenta por email..." 
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            onChange={e => setSearchTerm(e.target.value)}
                            value={searchTerm}
                          />
                      </div>
                      <div className="relative">
                         <select 
                           className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                           value={accountFilterService}
                           onChange={(e) => setAccountFilterService(e.target.value)}
                         >
                            <option value="All">Todos</option>
                            {services.map(s => (
                               <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                         </select>
                         <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                   </div>

                   <div className="flex gap-2 w-full sm:w-auto">
                     <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                         <button 
                             onClick={() => setAccountsViewMode('grid')}
                             className={`p-1.5 rounded transition-all ${accountsViewMode === 'grid' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                             title="Vista Cuadrícula"
                         >
                             <LayoutGrid size={18} />
                         </button>
                         <button 
                             onClick={() => setAccountsViewMode('list')}
                             className={`p-1.5 rounded transition-all ${accountsViewMode === 'list' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                             title="Vista Lista"
                         >
                             <List size={18} />
                         </button>
                     </div>

                     <button 
                       onClick={handleExportAccounts}
                       className="w-full sm:w-auto bg-white border border-slate-300 text-slate-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors shadow-sm"
                       title="Exportar a CSV"
                     >
                       <Download size={18} />
                     </button>
                     
                     <button onClick={handleCreateAccount} className="w-full sm:w-auto text-sm bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 flex items-center justify-center gap-2 shadow-sm transition-colors">
                        <Plus size={16} />
                        <span>Nueva Cuenta</span>
                     </button>
                   </div>
                </div>
                
                {accountsViewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                     {filteredAccounts.map(account => {
                        const srvDef = services.find(s => s.id === account.service);
                        return (
                          <AccountCard 
                            key={account.id} 
                            account={account} 
                            subscriptions={subscriptions.filter(s => s.accountId === account.id && s.isActive)}
                            clients={clients}
                            onAddSubscription={handleOpenSubModal}
                            onEditAccount={handleEditAccount}
                            onViewSubscription={(sub) => {
                               const client = clients.find(c => c.id === sub.clientId);
                               if (client) setSelectedClientForDetails(client);
                            }}
                            serviceDef={srvDef}
                          />
                        );
                     })}
                     {filteredAccounts.length === 0 && (
                        <div className="col-span-full py-12 text-center">
                           <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                              <Search className="text-slate-400" size={24} />
                           </div>
                           <h3 className="text-slate-600 font-medium">No se encontraron cuentas</h3>
                           <p className="text-slate-400 text-sm mt-1">Intenta con otros filtros o agrega una nueva cuenta.</p>
                        </div>
                     )}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
                                <tr>
                                    <th className="p-4">Cuenta / Estado</th>
                                    <th className="p-4">Servicio</th>
                                    <th className="p-4">Renovación</th>
                                    <th className="p-4">Perfiles</th>
                                    <th className="p-4">Finanzas (Profit)</th>
                                    <th className="p-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                               {filteredAccounts.map(account => {
                                   const srvDef = services.find(s => s.id === account.service);
                                   const accSubs = subscriptions.filter(s => s.accountId === account.id && s.isActive);
                                   const revenue = accSubs.reduce((sum, s) => sum + s.price, 0);
                                   const profit = revenue - account.cost;
                                   
                                   return (
                                       <tr key={account.id} className="hover:bg-slate-50 transition-colors">
                                           <td className="p-4">
                                               <div className="flex flex-col">
                                                   <span className="font-semibold text-slate-800">{account.email}</span>
                                                   <div className="mt-1">
                                                       {getAccountStatusNode(account)}
                                                   </div>
                                               </div>
                                           </td>
                                           <td className="p-4">
                                               <ServiceBadge service={account.service} customDef={srvDef} size="sm" />
                                           </td>
                                           <td className="p-4">
                                               <div className="text-slate-600">{formatDate(account.providerRenewalDate)}</div>
                                               <div className="text-xs text-slate-400">{getDaysLeft(account.providerRenewalDate)} días restantes</div>
                                           </td>
                                           <td className="p-4">
                                               <div className="flex items-center gap-2">
                                                   <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                       <div 
                                                         className="h-full bg-blue-500" 
                                                         style={{ width: `${(accSubs.length / account.maxProfiles) * 100}%` }}
                                                       />
                                                   </div>
                                                   <span className="text-xs text-slate-500 font-medium">{accSubs.length}/{account.maxProfiles}</span>
                                               </div>
                                           </td>
                                           <td className="p-4">
                                               <div className="flex flex-col">
                                                   <span className={`font-bold flex items-center gap-1 ${profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                                       <TrendingUp size={14} /> ${profit}
                                                   </span>
                                                   <span className="text-xs text-slate-400">
                                                       Rev: ${revenue} | Cost: ${account.cost}
                                                   </span>
                                               </div>
                                           </td>
                                           <td className="p-4 text-right">
                                               <button onClick={() => handleEditAccount(account)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-colors">
                                                   <Edit2 size={18} />
                                               </button>
                                           </td>
                                       </tr>
                                   );
                               })}
                               {filteredAccounts.length === 0 && (
                                   <tr>
                                       <td colSpan={6} className="p-8 text-center text-slate-400">
                                           No se encontraron cuentas.
                                       </td>
                                   </tr>
                               )}
                            </tbody>
                        </table>
                    </div>
                  </div>
                )}
             </div>
          )}

          {/* CLIENTS VIEW */}
          {view === 'clients' && (
             <div className="space-y-6">
                {/* Client Filters */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                   <div className="relative w-full md:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="Buscar cliente..." 
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                   </div>
                   
                   <div className="flex gap-2 w-full md:w-auto flex-col sm:flex-row items-center">
                      <div className="relative w-full sm:w-auto">
                         <select 
                           className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                           value={clientFilterService}
                           onChange={(e) => setClientFilterService(e.target.value)}
                         >
                            <option value="All">Todos los Servicios</option>
                            {services.map(s => (
                               <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                         </select>
                         <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>

                      <div className="relative w-full sm:w-auto">
                         <select 
                           className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                           value={clientFilterStatus}
                           onChange={(e) => setClientFilterStatus(e.target.value as any)}
                         >
                            <option value="All">Todos los Estados</option>
                            <option value="Active">Al día</option>
                            <option value="Expiring">Próximos a vencer</option>
                            <option value="Late">Con Deuda (Vencidos)</option>
                         </select>
                         <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>

                      <button 
                         onClick={handleExportClients}
                         className="w-full sm:w-auto bg-white border border-slate-300 text-slate-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors"
                         title="Exportar a CSV"
                      >
                         <Download size={16} />
                      </button>

                      <button 
                         onClick={() => { setEditingClient(undefined); setIsClientModalOpen(true); }}
                         className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
                      >
                         <Plus size={16} /> Cliente
                      </button>
                   </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                   <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                      <h2 className="font-semibold text-slate-800">Directorio de Clientes</h2>
                      <span className="text-xs text-slate-500">{filteredClients.length} encontrados</span>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                         <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                            <tr>
                               <th className="p-4">Nombre</th>
                               <th className="p-4">Contacto</th>
                               <th className="p-4">Suscripciones</th>
                               <th className="p-4">Estado</th>
                               <th className="p-4">Acción</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                            {filteredClients.map(client => {
                               const clientSubs = subscriptions.filter(s => s.clientId === client.id && s.isActive);
                               const hasDebt = clientSubs.some(s => getDaysLeft(s.endDate) < 0);

                               return (
                                  <tr 
                                    key={client.id} 
                                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${hasDebt ? 'bg-red-50/50 border-l-4 border-red-500' : 'border-l-4 border-transparent'}`}
                                    onClick={() => setSelectedClientForDetails(client)}
                                  >
                                     <td className="p-4 font-medium text-slate-800">{client.name}</td>
                                     <td className="p-4 text-slate-500">{client.phone}</td>
                                     <td className="p-4">
                                        <div className="flex gap-1 flex-wrap">
                                           {clientSubs.map(s => {
                                              const acc = accounts.find(a => a.id === s.accountId);
                                              const srvDef = services.find(def => def.id === acc?.service);
                                              return <ServiceBadge key={s.id} service={acc?.service || 'Netflix'} customDef={srvDef} size="sm" />;
                                           })}
                                           {clientSubs.length === 0 && <span className="text-xs text-slate-400">Sin servicios</span>}
                                        </div>
                                     </td>
                                     <td className="p-4">
                                        {hasDebt ? (
                                           <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded">
                                              <AlertTriangle size={12} />
                                              Deuda
                                           </span>
                                        ) : clientSubs.length > 0 ? (
                                           <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">
                                              Al día
                                           </span>
                                        ) : (
                                           <span className="text-xs text-slate-400">Inactivo</span>
                                        )}
                                     </td>
                                     <td className="p-4">
                                        <button className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-full transition-colors" title="Ver Ficha">
                                           <Eye size={18} />
                                        </button>
                                     </td>
                                  </tr>
                               );
                            })}
                            {filteredClients.length === 0 && (
                               <tr>
                                  <td colSpan={5} className="p-8 text-center text-slate-400">
                                     No se encontraron clientes con los filtros seleccionados.
                                  </td>
                               </tr>
                            )}
                         </tbody>
                      </table>
                   </div>
                </div>
             </div>
          )}

          {/* RENEWALS VIEW */}
          {view === 'renewals' && (
             <div className="space-y-6">
                
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                   {/* Tabs for renewals */}
                   <div className="flex gap-2 p-1 bg-slate-200 rounded-xl w-fit shrink-0">
                      <button 
                        onClick={() => setRenewalTab('clients')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${renewalTab === 'clients' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        <Users size={16} />
                        Vencimientos Clientes
                      </button>
                      <button 
                        onClick={() => setRenewalTab('providers')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${renewalTab === 'providers' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        <Briefcase size={16} />
                        Pagos a Proveedores
                      </button>
                   </div>
                   
                   {/* Filters */}
                   <div className="flex flex-col sm:flex-row gap-2 w-full xl:w-auto items-center">
                        <div className="relative w-full sm:w-48">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder={renewalTab === 'clients' ? "Buscar cliente..." : "Buscar cuenta..."}
                                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                value={renewalSearchTerm}
                                onChange={e => setRenewalSearchTerm(e.target.value)}
                            />
                        </div>
                        
                        {/* Service Filter */}
                        <div className="relative w-full sm:w-auto">
                            <select 
                                className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                value={renewalFilterService}
                                onChange={(e) => setRenewalFilterService(e.target.value)}
                            >
                                <option value="All">Todos los Serv.</option>
                                {services.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>

                        {/* Date Filter */}
                        <div className="relative w-full sm:w-auto flex gap-2">
                            <select 
                                className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                value={renewalDateFilter}
                                onChange={(e) => setRenewalDateFilter(e.target.value as any)}
                            >
                                <option value="all">Ver todo</option>
                                <option value="expired">Vencidos</option>
                                <option value="7days">Próx. 7 Días</option>
                                <option value="30days">Próx. 30 Días</option>
                                <option value="custom">Personalizado</option>
                            </select>
                            <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>

                        {/* Custom Date Range Inputs */}
                        {renewalDateFilter === 'custom' && (
                           <div className="flex gap-2 w-full sm:w-auto animate-in fade-in slide-in-from-right duration-300">
                              <input 
                                type="date" 
                                className="px-2 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={renewalCustomDates.start}
                                onChange={(e) => setRenewalCustomDates({...renewalCustomDates, start: e.target.value})}
                              />
                              <span className="self-center text-slate-400">-</span>
                              <input 
                                type="date" 
                                className="px-2 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={renewalCustomDates.end}
                                onChange={(e) => setRenewalCustomDates({...renewalCustomDates, end: e.target.value})}
                              />
                           </div>
                        )}
                   </div>
                </div>

                {renewalTab === 'clients' ? (
                   <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                      <div className="p-4 bg-red-50 border-b border-red-100 flex justify-between items-center">
                         <div className="flex items-center gap-2 text-red-800">
                            <AlertTriangle size={20} />
                            <h2 className="font-bold">Cortes y Vencidos</h2>
                         </div>
                         <span className="text-xs font-semibold bg-red-200 text-red-800 px-2 py-1 rounded-full">
                            {filteredRenewals.filter(s => s.daysLeft < 0).length} Críticos
                         </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                           <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                              <tr>
                                 <th className="p-4">Cliente</th>
                                 <th className="p-4">Servicio</th>
                                 <th className="p-4">Estado</th>
                                 <th className="p-4 text-right">Acciones</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100">
                              {filteredRenewals.map(sub => {
                                 const client = clients.find(c => c.id === sub.clientId);
                                 const account = accounts.find(a => a.id === sub.accountId);
                                 const srvDef = services.find(s => s.id === account?.service);
                                 const isLate = sub.daysLeft < 0;
                                 return (
                                    <tr key={sub.id} className={isLate ? 'bg-red-50/30' : ''}>
                                       <td className="p-4">
                                          <div className="font-medium text-slate-800">{client?.name}</div>
                                          <div className="text-xs text-slate-500">{client?.phone}</div>
                                       </td>
                                       <td className="p-4">
                                          <div className="flex flex-col">
                                             <ServiceBadge service={account?.service || 'Netflix'} customDef={srvDef} size="sm" className="w-fit mb-1" />
                                             <span className="text-xs text-slate-500">{sub.profileName}</span>
                                          </div>
                                       </td>
                                       <td className="p-4">
                                          <div className={`text-xs font-bold ${isLate ? 'text-red-600' : 'text-orange-600'}`}>
                                             {isLate ? `Vencido hace ${Math.abs(sub.daysLeft)} días` : `Vence en ${sub.daysLeft} días`}
                                          </div>
                                          <div className="text-xs text-slate-400">{formatDate(sub.endDate)}</div>
                                       </td>
                                       <td className="p-4 text-right space-x-2">
                                          <button 
                                             onClick={() => handleRenewClick(sub)} 
                                             className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-md font-semibold hover:bg-emerald-200"
                                          >
                                             Renovar
                                          </button>
                                          <button 
                                             onClick={() => setSelectedSubForAI({sub, days: sub.daysLeft})} 
                                             className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-md font-semibold hover:bg-blue-200"
                                          >
                                             Recordar
                                          </button>
                                          <button 
                                             onClick={() => handleCancelFromRenewals(sub)} 
                                             className="text-xs text-slate-400 hover:text-red-600 hover:underline px-2"
                                          >
                                             Liberar
                                          </button>
                                       </td>
                                    </tr>
                                 );
                              })}
                              {filteredRenewals.length === 0 && (
                                 <tr>
                                    <td colSpan={4} className="p-8 text-center text-slate-400">
                                       No se encontraron renovaciones con los filtros actuales.
                                    </td>
                                 </tr>
                              )}
                           </tbody>
                        </table>
                      </div>
                   </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                      <div className="p-4 bg-blue-50 border-b border-blue-100 flex justify-between items-center">
                         <div className="flex items-center gap-2 text-blue-800">
                            <CreditCard size={20} />
                            <h2 className="font-bold">Pagos a Proveedores</h2>
                         </div>
                         <span className="text-xs font-semibold bg-blue-200 text-blue-800 px-2 py-1 rounded-full">
                            {filteredProviderRenewals.filter(a => a.daysLeft <= 3).length} Próximos
                         </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                           <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                              <tr>
                                 <th className="p-4">Servicio / Cuenta</th>
                                 <th className="p-4">Costo</th>
                                 <th className="p-4">Vencimiento</th>
                                 <th className="p-4 text-right">Acciones</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100">
                              {filteredProviderRenewals.map(account => {
                                 const srvDef = services.find(s => s.id === account.service);
                                 const isLate = account.daysLeft < 0;
                                 const isSoon = account.daysLeft <= 3;
                                 
                                 return (
                                    <tr key={account.id} className={isLate ? 'bg-red-50/30' : isSoon ? 'bg-orange-50/20' : ''}>
                                       <td className="p-4">
                                          <div className="flex items-center gap-3">
                                             <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${srvDef?.bgColor} ${srvDef?.color}`}>
                                                {srvDef?.logo}
                                             </div>
                                             <div>
                                                <div className="font-medium text-slate-800">{srvDef?.name}</div>
                                                <div className="text-xs text-slate-500">{account.email}</div>
                                             </div>
                                          </div>
                                       </td>
                                       <td className="p-4 font-medium text-slate-700">
                                          ${account.cost}
                                       </td>
                                       <td className="p-4">
                                          <div className={`text-xs font-bold ${isLate ? 'text-red-600' : isSoon ? 'text-orange-600' : 'text-emerald-600'}`}>
                                             {isLate ? `Venció hace ${Math.abs(account.daysLeft)} días` : `Vence en ${account.daysLeft} días`}
                                          </div>
                                          <div className="text-xs text-slate-400">{formatDate(account.providerRenewalDate)}</div>
                                       </td>
                                       <td className="p-4 text-right">
                                          <button 
                                             onClick={() => renewAccount(account.id)} 
                                             className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-md font-medium hover:bg-slate-700 shadow-sm"
                                          >
                                             Extender 1 Mes
                                          </button>
                                       </td>
                                    </tr>
                                 );
                              })}
                              {filteredProviderRenewals.length === 0 && (
                                 <tr>
                                    <td colSpan={4} className="p-8 text-center text-slate-400">
                                       No tienes pagos pendientes a proveedores.
                                    </td>
                                 </tr>
                              )}
                           </tbody>
                        </table>
                      </div>
                   </div>
                )}
             </div>
          )}

          {/* SERVICES VIEW */}
          {view === 'services' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                   <h2 className="text-lg font-bold text-slate-800">Gestionar Servicios</h2>
                   <button 
                     onClick={() => { setEditingService(undefined); setIsServiceModalOpen(true); }} 
                     className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors"
                   >
                      <Plus size={16} />
                      <span>Nuevo Servicio</span>
                   </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                   {services.map(service => {
                      const activeAccounts = accounts.filter(a => a.service === service.id).length;
                      
                      return (
                        <div key={service.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between group hover:border-blue-300 transition-all hover:shadow-md">
                           <div className="flex justify-between items-start mb-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${service.bgColor} ${service.color}`}>
                                 {service.logo}
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button 
                                   onClick={() => handleEditService(service)}
                                   className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-blue-600"
                                 >
                                    <Edit2 size={16} />
                                 </button>
                                 <button 
                                   onClick={() => handleDeleteService(service.id)}
                                   className="p-1.5 hover:bg-red-50 rounded text-slate-500 hover:text-red-600"
                                 >
                                    <Trash size={16} />
                                 </button>
                              </div>
                           </div>
                           <div>
                              <h3 className="font-bold text-slate-800">{service.name}</h3>
                              <div className="mt-2 text-sm text-slate-500 space-y-1">
                                 <div className="flex justify-between">
                                    <span>Precio Base:</span>
                                    <span className="font-medium text-slate-700">${service.defaultPrice}</span>
                                 </div>
                                 <div className="flex justify-between">
                                    <span>Perfiles Max:</span>
                                    <span className="font-medium text-slate-700">{service.maxProfiles}</span>
                                 </div>
                                 <div className="flex justify-between pt-2 border-t border-slate-100 mt-2">
                                    <span className="text-xs">Cuentas Activas:</span>
                                    <span className="font-bold text-xs text-blue-600">{activeAccounts}</span>
                                 </div>
                              </div>
                           </div>
                        </div>
                      );
                   })}
                </div>
             </div>
          )}

        </div>
      </main>

      {/* Modals */}
      <SubscriptionModal 
        isOpen={isSubModalOpen} 
        onClose={() => setIsSubModalOpen(false)} 
        onSave={addSubscription}
        accounts={accounts}
        clients={clients}
        initialAccountId={subModalInit.accountId}
        initialProfileName={subModalInit.profileName}
        preSelectedServiceId={subModalInit.serviceId}
        services={services}
      />

      <AccountModal 
         isOpen={isAccountModalOpen}
         onClose={() => setIsAccountModalOpen(false)}
         onSave={(data) => {
            if(editingAccount) updateAccount({ ...editingAccount, ...data } as Account);
            else addAccount(data);
         }}
         services={services}
         initialData={editingAccount}
      />

      <ServiceModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        onSave={(srv) => {
           if(editingService) updateService(srv);
           else addService(srv);
        }}
        initialData={editingService}
      />

      <ClientModal 
         isOpen={isClientModalOpen}
         onClose={() => setIsClientModalOpen(false)}
         onSave={(clientData) => {
            if(editingClient) updateClient({ ...editingClient, ...clientData, id: editingClient.id, createdAt: editingClient.createdAt } as Client);
            else addClient(clientData as any);
         }}
         initialData={editingClient}
      />

      <RenewalModal 
         isOpen={!!renewalTarget}
         onClose={() => setRenewalTarget(null)}
         onConfirm={confirmRenewal}
         clientName={renewalTarget?.clientName}
         serviceName={renewalTarget?.serviceName}
      />

      {selectedClientForDetails && (
         <ClientDetailsModal 
            isOpen={true}
            onClose={() => setSelectedClientForDetails(null)}
            client={selectedClientForDetails}
            subscriptions={subscriptions.filter(s => s.clientId === selectedClientForDetails.id)}
            accounts={accounts}
            services={services}
            onEditClient={handleEditClient}
            onRemind={(sub, days) => {
               setSelectedClientForDetails(null);
               setSelectedSubForAI({ sub, days });
            }}
            onCancel={cancelSubscription}
         />
      )}

      {selectedSubForAI && (() => {
         const client = clients.find(c => c.id === selectedSubForAI.sub.clientId);
         const account = accounts.find(a => a.id === selectedSubForAI.sub.accountId);
         // Map to old Sale type for compatibility with AssistantModal
         const saleCompat = {
            id: selectedSubForAI.sub.id,
            customerName: client?.name || 'Cliente',
            customerPhone: client?.phone || '',
            service: account?.service || 'Netflix',
            price: selectedSubForAI.sub.price,
            startDate: selectedSubForAI.sub.startDate,
            durationMonths: selectedSubForAI.sub.durationMonths,
            active: true
         };
         
         return (
            <AssistantModal 
              isOpen={true} 
              onClose={() => setSelectedSubForAI(null)} 
              sale={saleCompat as any} 
              daysRemaining={selectedSubForAI.days} 
              onMessageSent={handleReminderSent}
            />
         );
      })()}

      <ConfirmationDialog 
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDestructive={confirmDialog.isDestructive}
        confirmText="Confirmar"
      />

    </div>
  );
}

export default App;
